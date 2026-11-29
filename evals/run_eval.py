"""Build 4 Track A eval runner.

Sends every case in evals/test_set.json through the same pipeline app.py
uses: build_user_content + call_openrouter + strip_code_fence, then the
same post-processing do_POST applies (the "plannable" check, then
filter_over_budget + dedupe_by_name). Calls OpenRouter directly with the
local .env credentials. This does NOT start app.py's HTTP server and does
NOT go through its rate limiter — it's a direct, local-only script, so it
won't trip the live site's rate limit.

Run: python3 evals/run_eval.py [output_filename.json]
Needs OPENROUTER_API_KEY and OPENROUTER_MODEL in .env (same as app.py).
Writes results to evals/<output_filename.json> (default: results_before.json).
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import app as fernweh_app  # noqa: E402

TEST_SET_PATH = os.path.join(os.path.dirname(__file__), "test_set.json")
DEFAULT_OUTPUT = "results_before.json"


def main():
    output_name = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_OUTPUT
    results_path = os.path.join(os.path.dirname(__file__), output_name)

    fernweh_app.load_env(os.path.join(ROOT, ".env"))
    api_key = os.environ.get("OPENROUTER_API_KEY", "")
    model = os.environ.get("OPENROUTER_MODEL", "")
    if not api_key or api_key.startswith("sk-or-v1-replace"):
        raise SystemExit("Set a real OPENROUTER_API_KEY in .env before running this.")
    if not model:
        raise SystemExit("Set OPENROUTER_MODEL in .env before running this.")

    with open(TEST_SET_PATH) as f:
        test_set = json.load(f)

    results = []
    for test in test_set:
        print(f"Running {test['id']}: {test['label']}...", flush=True)
        trip = test["input"]
        entry = {
            "id": test["id"],
            "category": test["category"],
            "label": test["label"],
            "input": trip,
        }

        user_content = fernweh_app.build_user_content(trip)

        try:
            result = fernweh_app.call_openrouter(api_key, model, user_content)
        except Exception as e:
            entry["error"] = f"OpenRouter call failed: {e}"
            results.append(entry)
            continue

        usage = result.get("usage", {})
        entry["tokens_in"] = usage.get("prompt_tokens")
        entry["tokens_out"] = usage.get("completion_tokens")

        content = result["choices"][0]["message"]["content"]
        entry["raw_content"] = content
        try:
            parsed = json.loads(fernweh_app.strip_code_fence(content))
        except json.JSONDecodeError as e:
            entry["parse_error"] = str(e)
            results.append(entry)
            continue

        entry["parsed_raw"] = parsed

        if not parsed.get("plannable", True):
            entry["plannable"] = False
            entry["message"] = parsed.get("message", "")
            entry["assumptions"] = []
            entry["restaurants"] = []
            entry["activities"] = []
        else:
            entry["plannable"] = True
            entry["assumptions"] = parsed.get("assumptions", [])
            entry["restaurants"] = fernweh_app.dedupe_by_name(
                fernweh_app.filter_over_budget(
                    parsed.get("restaurants", []), trip.get("budget", "")
                )
            )
            entry["activities"] = fernweh_app.dedupe_by_name(
                fernweh_app.filter_over_budget(
                    parsed.get("activities", []), trip.get("budget", "")
                )
            )

        results.append(entry)

    with open(results_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nSaved {len(results)} results to {results_path}")


if __name__ == "__main__":
    main()

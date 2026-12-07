// Automated check: each friend has exactly one veto, ever.
//
// Fuzzes a randomized sequence of veto clicks across every friend and
// every suggestion card, and after EVERY single click asserts that no
// friend shows more than one active veto button — both in the vetoState
// data and in what's actually rendered. Also checks the invariant still
// holds after switching "Voting as", after swapping a card mid-sequence,
// and after reopening a trip from My Trips.
//
// One-time setup (not part of the shipped app — a dev-only check):
//   npm install --no-save playwright
//   npx playwright install chromium
//
// Run against a locally running dev server (defaults to port 8001, the
// usual test port — never point this at port 8000, your real app):
//   node tests/check_single_veto.js [port]

const { chromium } = require("playwright");

const port = process.argv[2] || "8001";
const baseUrl = `http://localhost:${port}`;

function makeRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

async function assertAtMostOneVetoPerFriend(page, friendLabels, context) {
  const violations = [];
  const dataState = await page.evaluate(() => vetoState);
  for (const friend in dataState) {
    const val = dataState[friend];
    if (val !== undefined && typeof val !== "string") {
      violations.push(`${context}: vetoState["${friend}"] is not a single string: ${JSON.stringify(val)}`);
    }
  }
  for (const friend of friendLabels) {
    await page.selectOption("#voting-as-select", friend);
    const activeCount = await page.$$eval(".veto-btn.active", (els) => els.length);
    if (activeCount > 1) {
      violations.push(
        `${context}: ${friend} shows ${activeCount} active veto buttons (expected at most 1). vetoState=${JSON.stringify(dataState)}`
      );
    }
  }
  return violations;
}

(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const page = await browser.newContext({ viewport: { width: 1280, height: 900 } }).then((c) => c.newPage());
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  let violations = [];

  await page.goto(baseUrl + "/");
  await page.click("#home-start-btn");
  await page.click("#example-btn");
  await page.click("#trip-next");
  await page.click("#party-next");
  await page.waitForSelector(".card[data-item-key]", { timeout: 150000 });
  await page.waitForTimeout(300);

  const friendLabels = await page.$$eval("#voting-as-select option", (opts) => opts.map((o) => o.value));
  const cardCount = await page.$$eval(".card", (c) => c.length);
  const rand = makeRng(42);

  // 1. Randomized veto clicks across friends and cards, checked after every step.
  for (let step = 0; step < 30; step++) {
    const friend = friendLabels[Math.floor(rand() * friendLabels.length)];
    const cardIdx = Math.floor(rand() * cardCount);
    await page.selectOption("#voting-as-select", friend);
    const vetoBtns = await page.$$(".veto-btn");
    await vetoBtns[cardIdx].click();
    await page.waitForTimeout(20);
    violations.push(...(await assertAtMostOneVetoPerFriend(page, friendLabels, `random step ${step}`)));
  }

  // 2. Swap a card the first friend currently has vetoed, then re-check.
  const vetoedIdx = await page.evaluate((friend) => {
    const cards = Array.from(document.querySelectorAll(".card"));
    return cards.findIndex((c) => vetoState[friend] === c.dataset.itemKey);
  }, friendLabels[0]);
  if (vetoedIdx !== -1) {
    await page.selectOption("#voting-as-select", friendLabels[0]);
    const swapBtns = await page.$$(".swap-btn");
    await swapBtns[vetoedIdx].click();
    await page
      .waitForFunction(
        (idx) => {
          const btns = document.querySelectorAll(".swap-btn");
          return btns[idx] && btns[idx].textContent === "⇄ Swap this card" && !btns[idx].disabled;
        },
        vetoedIdx,
        { timeout: 30000 }
      )
      .catch(() => {});
    violations.push(...(await assertAtMostOneVetoPerFriend(page, friendLabels, "after swapping a vetoed card")));
  }

  // 3. Reopen the trip from My Trips (full navigation + localStorage round trip).
  await page.evaluate(() => persistCurrentTrip());
  await page.goto(baseUrl + "/#trips");
  await page.waitForSelector("#page-trips.active");
  await page.waitForTimeout(200);
  await page.click(".trip-row-info");
  await page.waitForSelector(".card[data-item-key]", { timeout: 10000 });
  await page.waitForTimeout(200);
  violations.push(...(await assertAtMostOneVetoPerFriend(page, friendLabels, "after reopening from My Trips")));

  // 4. One more veto after reopening, to confirm it still moves rather than adding.
  await page.selectOption("#voting-as-select", friendLabels[0]);
  const vetoBtnsAfterRestore = await page.$$(".veto-btn");
  await vetoBtnsAfterRestore[(vetoedIdx + 1) % cardCount].click();
  await page.waitForTimeout(100);
  violations.push(...(await assertAtMostOneVetoPerFriend(page, friendLabels, "after a veto post-restore")));

  await browser.close();

  if (pageErrors.length > 0) {
    console.log("PAGE ERRORS:");
    pageErrors.forEach((e) => console.log(" -", e));
  }

  if (violations.length > 0) {
    console.log("FAILED — single-veto-per-friend invariant was violated:");
    violations.forEach((v) => console.log(" -", v));
    process.exit(1);
  }
  console.log("PASSED — every friend had at most one active veto at every checked step.");
  process.exit(0);
})().catch((err) => {
  console.error("CHECK ERRORED:", err);
  process.exit(1);
});

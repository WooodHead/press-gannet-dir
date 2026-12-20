import assert from "node:assert/strict";
import { test } from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { commercialPricedItems, estimateCmsCost, items, itemsBySlug, ossItems } from "../src/lib/catalog";

test("catalog has 150+ verified platforms with 25+ commercial USD and 14+ OSS", () => {
  assert.ok(items.length >= 150, `Expected >= 150 items, got ${items.length}`);
  assert.ok(commercialPricedItems.length >= 25, `Expected >= 25 commercial USD, got ${commercialPricedItems.length}`);
  assert.ok(ossItems.length >= 14, `Expected >= 14 OSS, got ${ossItems.length}`);
});

test("all collection slug references exist in catalog and have zero HTML entities", () => {
  for (const p of COMPARE_PAIRS) {
    assert.ok(itemsBySlug[p.a], `Missing compare slug a: ${p.a}`);
    assert.ok(itemsBySlug[p.b], `Missing compare slug b: ${p.b}`);
  }
  for (const s of BUDGET_SCENARIOS) {
    assert.ok(itemsBySlug[s.a], `Missing scenario slug a: ${s.a}`);
    assert.ok(itemsBySlug[s.b], `Missing scenario slug b: ${s.b}`);
  }
  assert.equal(GUIDES.length, 4);
  for (const it of items) {
    assert.ok(!/&(?:amp|lt|gt|quot|#39);/i.test(it.summary), `Unescaped HTML entity in ${it.slug}: ${it.summary}`);
  }
});

test("deterministic estimator computes exact tier jumps and Caisy overages", () => {
  const caisy = itemsBySlug.caisy;
  const within = estimateCmsCost(caisy, { seats: 12, records: 20000, apiCallsK: 5000, bandwidthGb: 500, locales: 4, cycle: "annual" });
  assert.equal(within.monthlyUsd, 49);

  const over = estimateCmsCost(caisy, { seats: 14, records: 30000, apiCallsK: 5000, bandwidthGb: 1500, locales: 6, cycle: "annual" });
  // Base 49 + 2 seats * 10 + 1 block * 20 + 2 locales * 15 + 1000 GB * 0.06 = 49 + 20 + 20 + 30 + 60 = 179
  assert.equal(over.monthlyUsd, 179);

  const nocodb = itemsBySlug.nocodb;
  const capped = estimateCmsCost(nocodb, { seats: 20, records: 40000, apiCallsK: 500, bandwidthGb: 100, locales: 2, cycle: "annual" });
  assert.equal(capped.monthlyUsd, 108);
});

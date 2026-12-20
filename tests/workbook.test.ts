import assert from "node:assert/strict";
import { test } from "node:test";
import { unzipSync } from "fflate";
import { buildCmsWorkbook } from "../src/lib/workbook";

test("workbook builds valid 5-sheet sample and pro xlsx archives", () => {
  for (const sampleOnly of [true, false]) {
    const bytes = buildCmsWorkbook({
      sampleOnly,
      seats: 5,
      records: 5000,
      apiCallsK: 500,
      bandwidthGb: 100,
      locales: 2,
      cycle: "annual",
    });
    assert.ok(bytes.byteLength > 3000);
    const files = unzipSync(bytes);
    assert.ok(files["xl/workbook.xml"]);
    assert.ok(files["xl/worksheets/sheet1.xml"]);
    assert.ok(files["xl/worksheets/sheet5.xml"]);
  }
});

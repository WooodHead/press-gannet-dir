import { commercialPricedItems, ossItems, type CmsInput, type CmsItem, type CmsTier } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

const s = (v: string | number | null | undefined): Cell => ({ v: v === null || v === undefined ? "" : v });
const f = (formula: string): Cell => ({ f: formula });

function col(idx: number): string {
  let n = idx + 1;
  let out = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function tierFormulaSnippet(rowIdx: number, tier: CmsTier, baseCol: number): { cond: string; cost: string } {
  // Calculator inputs live on Calculator!B4 (seats), B5 (records), B6 (apiCallsK), B7 (bandwidthGb), B8 (locales), B9 (cycle: "annual" | "monthly")
  const cName = col(baseCol);
  const cAnn = col(baseCol + 1);
  const cMo = col(baseCol + 2);
  const cPerSeat = col(baseCol + 3);
  const cIncSeats = col(baseCol + 4);
  const cExtraSeat = col(baseCol + 5);
  const cMaxSeats = col(baseCol + 6);
  const cMaxRec = col(baseCol + 7);
  const cMaxApi = col(baseCol + 8);
  const cMaxBw = col(baseCol + 9);
  const cMaxLoc = col(baseCol + 10);
  const cCap = col(baseCol + 11);
  const cOvRec = col(baseCol + 12);
  const cOvLoc = col(baseCol + 13);
  const cOvBw = col(baseCol + 14);
  void cName;

  const r = rowIdx;
  const seats = "Calculator!$B$4";
  const recs = "Calculator!$B$5";
  const api = "Calculator!$B$6";
  const bw = "Calculator!$B$7";
  const loc = "Calculator!$B$8";
  const cyc = "Calculator!$B$9";

  const conds: string[] = [];
  conds.push(`(${cAnn}${r}<>"")`);
  conds.push(`OR(${cMaxSeats}${r}=0,${seats}<=${cMaxSeats}${r})`);
  conds.push(`OR(${cMaxRec}${r}=0,${cOvRec}${r}>0,${recs}<=${cMaxRec}${r})`);
  conds.push(`OR(${cMaxApi}${r}=0,${api}<=${cMaxApi}${r})`);
  conds.push(`OR(${cMaxBw}${r}=0,${cOvBw}${r}>0,${bw}<=${cMaxBw}${r})`);
  conds.push(`OR(${cMaxLoc}${r}=0,${cOvLoc}${r}>0,${loc}<=${cMaxLoc}${r})`);

  const baseExpr = `IF(${cyc}="annual",${cAnn}${r},${cMo}${r})`;
  const seatExpr = `IF(${cPerSeat}${r}=1,${baseExpr}*MAX(1,${seats}),${baseExpr}+IF(AND(${cExtraSeat}${r}>0,${cIncSeats}${r}>0,${seats}>${cIncSeats}${r}),(${seats}-${cIncSeats}${r})*${cExtraSeat}${r},0))`;
  const recOvExpr = `IF(AND(${cOvRec}${r}>0,${cMaxRec}${r}>0,${recs}>${cMaxRec}${r}),CEILING((${recs}-${cMaxRec}${r})/10000,1)*${cOvRec}${r},0)`;
  const locOvExpr = `IF(AND(${cOvLoc}${r}>0,${cMaxLoc}${r}>0,${loc}>${cMaxLoc}${r}),(${loc}-${cMaxLoc}${r})*${cOvLoc}${r},0)`;
  const bwOvExpr = `IF(AND(${cOvBw}${r}>0,${cMaxBw}${r}>0,${bw}>${cMaxBw}${r}),(${bw}-${cMaxBw}${r})*${cOvBw}${r},0)`;
  const rawCost = `(${seatExpr}+${recOvExpr}+${locOvExpr}+${bwOvExpr})`;
  const capped = `ROUND(IF(AND(${cCap}${r}>0,${rawCost}>${cCap}${r}),${cCap}${r},${rawCost}),2)`;
  void tier;
  return { cond: `AND(${conds.join(",")})`, cost: capped };
}

function encodeTierCells(t?: CmsTier): Cell[] {
  if (!t) return [s(""), s(""), s(""), s(0), s(0), s(0), s(0), s(0), s(0), s(0), s(0), s(0), s(0), s(0), s(0)];
  return [
    s(t.name),
    s(t.annualMonthly),
    s(t.monthly),
    s(t.perSeat ? 1 : 0),
    s(t.includedSeats ?? 0),
    s(t.extraSeatMonthly ?? 0),
    s(t.maxSeats ?? 0),
    s(t.maxRecords ?? 0),
    s(t.maxApiK ?? 0),
    s(t.maxBwGb ?? 0),
    s(t.maxLocales ?? 0),
    s(t.monthlyCapUsd ?? 0),
    s(t.overage?.per10kRecords ?? 0),
    s(t.overage?.perLocale ?? 0),
    s(t.overage?.perGbBw ?? 0),
  ];
}

export interface WorkbookOptions extends CmsInput {
  sampleOnly: boolean;
}

export function buildCmsWorkbook(opts: WorkbookOptions): Uint8Array {
  const commRows: CmsItem[] = opts.sampleOnly ? commercialPricedItems.slice(0, 10) : commercialPricedItems;
  const ossRows: CmsItem[] = opts.sampleOnly ? ossItems.slice(0, 6) : ossItems;

  const maxTiers = 5;
  const tierHeaders: string[] = [];
  for (let i = 1; i <= maxTiers; i++) {
    tierHeaders.push(
      `T${i} Name`, `T${i} Ann$/mo`, `T${i} Mo$/mo`, `T${i} PerSeat`, `T${i} IncSeats`,
      `T${i} ExtraSeat`, `T${i} MaxSeats`, `T${i} MaxRec`, `T${i} MaxApiK`, `T${i} MaxBwGB`,
      `T${i} MaxLoc`, `T${i} CapUSD`, `T${i} Ov10kRec`, `T${i} OvLoc`, `T${i} OvGbBw`,
    );
  }

  // Commercial Tiers sheet
  // Col A: Slug, B: Platform, C: Category, D: Model, E: Est Monthly USD (formula), F: Est Annual USD (formula), G: Active Tier (formula), H+: Tier specs
  const commHeader: Cell[] = [
    s("Slug"), s("Platform"), s("Category"), s("Billing Model"),
    s("Est Monthly USD"), s("Est Annual USD"), s("Active Tier"),
    s("Pricing URL"), ...tierHeaders.map(s),
  ];
  const commData: Cell[][] = [commHeader];
  for (let i = 0; i < commRows.length; i++) {
    const it = commRows[i];
    const r = i + 2;
    const tiers = it.pricing.tiers ?? [];
    let costExpr = '"Custom"';
    let nameExpr = '"Custom"';
    for (let ti = Math.min(tiers.length, maxTiers) - 1; ti >= 0; ti--) {
      const baseCol = 8 + ti * 15;
      const snip = tierFormulaSnippet(r, tiers[ti], baseCol);
      costExpr = `IF(${snip.cond},${snip.cost},${costExpr})`;
      nameExpr = `IF(${snip.cond},${col(baseCol)}${r},${nameExpr})`;
    }
    const tierCells: Cell[] = [];
    for (let ti = 0; ti < maxTiers; ti++) {
      tierCells.push(...encodeTierCells(tiers[ti]));
    }
    commData.push([
      s(it.slug),
      s(it.name),
      s(it.categoryKey),
      s(it.pricing.billingModel),
      f(costExpr),
      f(`IF(ISNUMBER(E${r}),ROUND(E${r}*12,2),"Custom")`),
      f(nameExpr),
      s(it.pricing.pricingUrl),
      ...tierCells,
    ]);
  }

  const lastCommRow = commRows.length + 1;

  const calcRows: Cell[][] = [
    [s("PressGannet — Headless CMS Cost Calculator (2026)"), s("")],
    [s("Adjust the input parameters in Column B; all sheets recalculate automatically."), s("")],
    [s("Parameter"), s("Value")],
    [s("Editor Seats"), s(opts.seats)],
    [s("Content Records / Entries"), s(opts.records)],
    [s("Monthly API Calls (thousands)"), s(opts.apiCallsK)],
    [s("Monthly CDN Bandwidth (GB)"), s(opts.bandwidthGb)],
    [s("Locales / Languages"), s(opts.locales)],
    [s("Billing Cycle (annual or monthly)"), s(opts.cycle)],
    [s(""), s("")],
    [s("Snapshot Metric"), s("Calculated")],
    [s("Commercial Platforms Evaluated"), f(`COUNTA('Commercial Tiers'!B2:B${lastCommRow})`)],
    [s("Self-Serve Priced Matches"), f(`COUNT('Commercial Tiers'!E2:E${lastCommRow})`)],
    [s("Free Tier Matches ($0)"), f(`COUNTIF('Commercial Tiers'!E2:E${lastCommRow},0)`)],
    [s("Over-Cap / Custom Quote"), f(`COUNTIF('Commercial Tiers'!E2:E${lastCommRow},"Custom")`)],
    [s("Lowest Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastCommRow})>0,MIN('Commercial Tiers'!E2:E${lastCommRow}),0)`)],
    [s("Average Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastCommRow})>0,ROUND(AVERAGE('Commercial Tiers'!E2:E${lastCommRow}),2),0)`)],
    [s("Open-Source Self-Hosted Options"), f(`COUNTA('Open-Source Self-Hosted'!B2:B${ossRows.length + 1})`)],
    [s("Disclaimer"), s("Public-list estimates only; verify enterprise quotes directly with vendors.")],
  ];

  const ossHeader: Cell[] = ["Slug", "Platform", "Category", "License", "GitHub Stars", "Website", "Pricing / Repo URL", "Note"].map(s);
  const ossData: Cell[][] = [ossHeader];
  for (const it of ossRows) {
    ossData.push([
      s(it.slug),
      s(it.name),
      s(it.categoryKey),
      s(it.pricing.ossLicense || "OSS"),
      s(it.pricing.githubStars ?? 0),
      s(it.website),
      s(it.pricing.pricingUrl),
      s(it.pricing.note),
    ]);
  }

  const summaryRows: Cell[][] = [
    [s("PressGannet — Headless CMS Procurement Workbook"), s(opts.sampleOnly ? "Free 10-Platform Sample" : "Pro Full Edition ($12)")],
    [s("Verified Date"), s("2026-12-20")],
    [s("Website"), s("https://pressgannet.windseed.app")],
    [s(""), s("")],
    [s("Metric"), s("Value")],
    [s("Edition Commercial Rows"), f(`COUNTA('Commercial Tiers'!B2:B${lastCommRow})`)],
    [s("Edition Open-Source Rows"), f(`COUNTA('Open-Source Self-Hosted'!B2:B${ossRows.length + 1})`)],
    [s("Active Billing Cycle"), f("Calculator!B9")],
    [s("Seats Input"), f("Calculator!B4")],
    [s("Records Input"), f("Calculator!B5")],
    [s("API Calls (k/mo)"), f("Calculator!B6")],
    [s("Bandwidth (GB/mo)"), f("Calculator!B7")],
    [s("Locales Input"), f("Calculator!B8")],
    [s("Self-Serve Priced Matches"), f("Calculator!B13")],
    [s("Custom / Enterprise Matches"), f("Calculator!B15")],
    [s("Highest Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastCommRow})>0,MAX('Commercial Tiers'!E2:E${lastCommRow}),0)`)],
    [s("Note"), s(opts.sampleOnly ? "Upgrade to Pro ($12 one-time) at https://pressgannet.windseed.app/pricing for all commercial & OSS rows." : "Full dataset included. Re-run inputs on Calculator tab to test renewal & growth scenarios.")],
  ];

  const rubricRows: Cell[][] = [
    ["Evaluation Criterion", "Weight", "Vendor A (1-5)", "Vendor B (1-5)", "Vendor A Score", "Vendor B Score", "Procurement Question"].map(s),
    [s("Structured modeling flexibility"), s(20), s(4), s(4), f("B2*C2/5"), f("B2*D2/5"), s("Supports nested references, validation, and reusable blocks?")],
    [s("API & CDN overage predictability"), s(20), s(4), s(3), f("B3*C3/5"), f("B3*D3/5"), s("Clear rate card for API calls, bandwidth, and locales past cap?")],
    [s("Editorial & live preview UX"), s(15), s(4), s(4), f("B4*C4/5"), f("B4*D4/5"), s("Visual editing, draft scheduling, and role-based approvals?")],
    [s("Localization & multi-site governance"), s(15), s(3), s(4), f("B5*C5/5"), f("B5*D5/5"), s("Field-level fallback locales without steep per-locale fees?")],
    [s("Migration & data portability"), s(15), s(4), s(5), f("B6*C6/5"), f("B6*D6/5"), s("Full JSON/Markdown export without lock-in or proprietary assets?")],
    [s("Security, SSO & hosting model"), s(15), s(4), s(4), f("B7*C7/5"), f("B7*D7/5"), s("SOC 2, SAML SSO, backup SLA, or viable self-hosted option?")],
    [s("Total Weighted Score"), f("SUM(B2:B7)"), s(""), s(""), f("SUM(E2:E7)"), f("SUM(F2:F7)"), s("Compare total score against annual TCO from Commercial Tiers tab.")],
  ];

  const sheets: Sheet[] = [
    { name: "Summary", rows: summaryRows, widths: [34, 44] },
    { name: "Calculator", rows: calcRows, widths: [34, 24] },
    { name: "Commercial Tiers", rows: commData, widths: [16, 22, 18, 16, 16, 16, 18, 36, ...tierHeaders.map(() => 13)] },
    { name: "Open-Source Self-Hosted", rows: ossData, widths: [18, 22, 18, 16, 14, 34, 40, 46] },
    { name: "Procurement Rubric", rows: rubricRows, widths: [34, 10, 14, 14, 14, 14, 48] },
  ];

  return buildXlsxBytes(sheets);
}

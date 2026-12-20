import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  DEFAULT_INPUT,
  commercialPricedItems,
  computeSpreadSnapshot,
  estimateCmsCost,
  formatUsd,
  items,
  logoPath,
  previewPath,
  type BillingModel,
  type CmsInput,
} from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { categoryLabel, modelLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface DiscoveredRepo {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

const PRESETS: Record<"marketing" | "saas" | "commerce", CmsInput> = {
  marketing: { seats: 4, records: 2000, apiCallsK: 200, bandwidthGb: 80, locales: 2, cycle: "annual" },
  saas: { seats: 10, records: 15000, apiCallsK: 1000, bandwidthGb: 400, locales: 4, cycle: "annual" },
  commerce: { seats: 18, records: 40000, apiCallsK: 4000, bandwidthGb: 900, locales: 6, cycle: "annual" },
};

function fmtApi(k: number): string {
  if (k >= 1000) return `${(k / 1000).toFixed(k % 1000 === 0 ? 0 : 1)}M`;
  return `${k}k`;
}

export function DirectoryHome({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [input, setInput] = useState<CmsInput>(DEFAULT_INPUT);
  const [model, setModel] = useState<BillingModel | "all">("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"both" | "matrix" | "deck">("both");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);
  const [showAllCards, setShowAllCards] = useState(false);

  useEffect(() => {
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepo[] }>) : null))
      .then((d) => {
        if (d?.items?.length) setDiscovered(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const spread = useMemo(() => computeSpreadSnapshot(input), [input]);

  const q = query.trim().toLowerCase();

  const matrixRows = useMemo(() => {
    return commercialPricedItems
      .filter((it) => (model === "all" || it.pricing.billingModel === model))
      .filter((it) => !q || it.name.toLowerCase().includes(q) || it.summary.toLowerCase().includes(q) || it.categoryKey.includes(q))
      .map((it) => ({ item: it, est: estimateCmsCost(it, input) }))
      .sort((a, b) => {
        const av = a.est.monthlyUsd ?? 999999;
        const bv = b.est.monthlyUsd ?? 999999;
        return av - bv;
      });
  }, [input, model, q]);

  const deckItems = useMemo(() => {
    return items
      .filter((it) => model === "all" || it.pricing.billingModel === model)
      .filter((it) => {
        if (!q) return true;
        return (
          it.name.toLowerCase().includes(q) ||
          it.summary.toLowerCase().includes(q) ||
          it.pricing.ossLicense?.toLowerCase().includes(q) ||
          it.categoryKey.toLowerCase().includes(q)
        );
      });
  }, [model, q]);

  const visibleDeck = q || showAllCards ? deckItems : deckItems.slice(0, 24);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      trackEvent("compare_added", slug);
      return prev.length >= 2 ? [prev[1], slug] : [...prev, slug];
    });
  }

  function applyPreset(key: "marketing" | "saas" | "commerce") {
    setInput(PRESETS[key]);
    trackEvent("budget_changed", key);
  }

  function setField<K extends keyof CmsInput>(k: K, v: CmsInput[K]) {
    setInput((prev) => ({ ...prev, [k]: v }));
  }

  const sampleHref = `/api/export/sample?seats=${input.seats}&records=${input.records}&api=${input.apiCallsK}&bw=${input.bandwidthGb}&locales=${input.locales}&cycle=${input.cycle}`;

  return (
    <main>
      <section className="pg-hero">
        <div className="pg-wrap pg-hero-grid">
          <div>
            <p className="pg-eyebrow">{t.heroEyebrow}</p>
            <h1 className="pg-h1">{t.heroTitle}</h1>
            <p className="pg-lead">{t.heroSubtitle}</p>
            <div className="pg-presets" role="group" aria-label="Workload presets">
              <button type="button" className="pg-btn pg-btn-outline pg-btn-sm" onClick={() => applyPreset("marketing")}>
                {t.presetMarketing}
              </button>
              <button type="button" className="pg-btn pg-btn-outline pg-btn-sm" onClick={() => applyPreset("saas")}>
                {t.presetSaas}
              </button>
              <button type="button" className="pg-btn pg-btn-outline pg-btn-sm" onClick={() => applyPreset("commerce")}>
                {t.presetCommerce}
              </button>
            </div>
            <div className="pg-hero-cta">
              <a className="pg-btn pg-btn-primary" href={sampleHref} onClick={() => trackEvent("sample_download")}>
                {t.btnDownloadSample}
              </a>
              <Link className="pg-btn pg-btn-accent" to={localizePath("/pricing", locale) as never}>
                {t.btnUnlockPro}
              </Link>
            </div>
          </div>

          <aside className="pg-snapshot" aria-label={t.snapshotTitle}>
            <h2>{t.snapshotTitle}</h2>
            <p className="pg-snapshot-note">{t.snapshotNote}</p>
            <dl className="pg-spread-list">
              <div className="pg-spread-item">
                <dt>{t.snapLowest}</dt>
                <dd className="pg-spread-pine">{formatUsd(spread.minPaid)}/mo</dd>
              </div>
              <div className="pg-spread-item">
                <dt>{t.snapMedian}</dt>
                <dd>{formatUsd(spread.medianPaid)}/mo</dd>
              </div>
              <div className="pg-spread-item">
                <dt>{t.snapHighest}</dt>
                <dd className="pg-spread-vermilion">{formatUsd(spread.maxPaid)}/mo</dd>
              </div>
              <div className="pg-spread-item">
                <dt>{t.snapFree}</dt>
                <dd>{spread.freeCount}</dd>
              </div>
              <div className="pg-spread-item">
                <dt>{t.snapOss}</dt>
                <dd>{spread.ossCount}</dd>
              </div>
              <div className="pg-spread-item">
                <dt>{t.snapCustom}</dt>
                <dd>{spread.customCount}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="pg-bench" aria-labelledby="pg-bench-title">
        <div className="pg-wrap">
          <div className="pg-bench-head">
            <div>
              <h2 id="pg-bench-title">{t.benchHeading}</h2>
              <p>{t.benchHint}</p>
            </div>
            <div className="pg-cycle-switch" role="group" aria-label="Billing cycle">
              <button
                type="button"
                className={input.cycle === "annual" ? "is-active" : ""}
                onClick={() => setField("cycle", "annual")}
              >
                {t.cycleAnnual}
              </button>
              <button
                type="button"
                className={input.cycle === "monthly" ? "is-active" : ""}
                onClick={() => setField("cycle", "monthly")}
              >
                {t.cycleMonthly}
              </button>
            </div>
          </div>

          <div className="pg-meters">
            <div className="pg-meter">
              <label htmlFor="m-seats">
                <span>{t.labelSeats}</span>
                <span className="pg-meter-val">{input.seats}</span>
              </label>
              <input id="m-seats" type="range" min={1} max={50} value={input.seats} onChange={(e) => setField("seats", Number(e.target.value))} />
            </div>
            <div className="pg-meter">
              <label htmlFor="m-records">
                <span>{t.labelRecords}</span>
                <span className="pg-meter-val">{input.records.toLocaleString("en-US")}</span>
              </label>
              <input id="m-records" type="range" min={500} max={100000} step={500} value={input.records} onChange={(e) => setField("records", Number(e.target.value))} />
            </div>
            <div className="pg-meter">
              <label htmlFor="m-api">
                <span>{t.labelApi}</span>
                <span className="pg-meter-val">{fmtApi(input.apiCallsK)}</span>
              </label>
              <input id="m-api" type="range" min={50} max={10000} step={50} value={input.apiCallsK} onChange={(e) => setField("apiCallsK", Number(e.target.value))} />
            </div>
            <div className="pg-meter">
              <label htmlFor="m-bw">
                <span>{t.labelBandwidth}</span>
                <span className="pg-meter-val">{input.bandwidthGb} GB</span>
              </label>
              <input id="m-bw" type="range" min={50} max={2000} step={50} value={input.bandwidthGb} onChange={(e) => setField("bandwidthGb", Number(e.target.value))} />
            </div>
            <div className="pg-meter">
              <label htmlFor="m-loc">
                <span>{t.labelLocales}</span>
                <span className="pg-meter-val">{input.locales}</span>
              </label>
              <input id="m-loc" type="range" min={1} max={20} value={input.locales} onChange={(e) => setField("locales", Number(e.target.value))} />
            </div>
          </div>

          <div className="pg-toolbar">
            <div className="pg-tabs" role="tablist" aria-label="Billing model filter">
              {(
                [
                  ["all", t.filterAll],
                  ["seat-usage", t.filterSeatUsage],
                  ["flat-tiered", t.filterFlatTiered],
                  ["enterprise-quote", t.filterQuote],
                  ["self-hosted-oss", t.filterOss],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={model === key}
                  className={`pg-tab${model === key ? " is-active" : ""}`}
                  onClick={() => setModel(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="pg-toolbar-right">
              <input
                className="pg-search"
                type="search"
                value={query}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (e.target.value.length === 3) trackEvent("search_used");
                }}
              />
              <button
                type="button"
                className={`pg-btn pg-btn-outline pg-btn-sm${view === "matrix" ? " pg-btn-active" : ""}`}
                onClick={() => setView(view === "matrix" ? "both" : "matrix")}
              >
                {t.viewMatrix}
              </button>
              <button
                type="button"
                className={`pg-btn pg-btn-outline pg-btn-sm${view === "deck" ? " pg-btn-active" : ""}`}
                onClick={() => setView(view === "deck" ? "both" : "deck")}
              >
                {t.viewDeck}
              </button>
            </div>
          </div>
        </div>
      </section>

      {view !== "deck" && matrixRows.length > 0 && (
        <section className="pg-section" aria-labelledby="pg-matrix-title">
          <div className="pg-wrap">
            <div className="pg-section-head">
              <div>
                <h2 id="pg-matrix-title">{t.matrixHeading}</h2>
                <p>{t.matrixSub}</p>
              </div>
              <span className="pg-badge">{matrixRows.length} USD verified</span>
            </div>
            <div className="pg-table-wrap">
              <table className="pg-table">
                <thead>
                  <tr>
                    <th>{t.colPlatform}</th>
                    <th>{t.colModel}</th>
                    <th>{t.colTier}</th>
                    <th>{t.colMonthly}</th>
                    <th>{t.colAnnual}</th>
                    <th>{t.colAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {matrixRows.map(({ item, est }) => {
                    const picked = compareSlugs.includes(item.slug);
                    return (
                      <tr key={item.slug}>
                        <td>
                          <div className="pg-row-brand">
                            <img className="pg-logo-sm" src={logoPath(item.slug)} alt="" width={28} height={28} loading="lazy" />
                            <Link to={localizePath(`/tools/${item.slug}`, locale) as never}>
                              <strong>{item.name}</strong>
                            </Link>
                          </div>
                        </td>
                        <td><span className="pg-badge pg-badge-neutral">{modelLabel(item.pricing.billingModel, locale)}</span></td>
                        <td>{est.tierName}</td>
                        <td className={`pg-num${est.status === "custom" ? " pg-num-custom" : est.monthlyUsd === 0 ? " pg-num-free" : ""}`}>
                          {est.status === "custom" ? "Custom" : `${formatUsd(est.monthlyUsd)}/mo`}
                        </td>
                        <td className={`pg-num${est.status === "custom" ? " pg-num-custom" : ""}`}>
                          {est.status === "custom" ? "Custom" : formatUsd(est.annualUsd)}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`pg-btn pg-btn-outline pg-btn-sm${picked ? " pg-btn-active" : ""}`}
                            onClick={() => toggleCompare(item.slug)}
                          >
                            {picked ? t.btnCompared : t.btnCompare}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {view !== "matrix" && (
        <section className="pg-section" aria-labelledby="pg-deck-title">
          <div className="pg-wrap">
            <div className="pg-section-head">
              <div>
                <h2 id="pg-deck-title">{t.deckHeading}</h2>
                <p>{t.deckSub}</p>
              </div>
              <span className="pg-badge pg-badge-neutral">{deckItems.length}</span>
            </div>

            {deckItems.length === 0 ? (
              <div className="pg-empty">
                <p>{t.noResults}</p>
                <button type="button" className="pg-btn pg-btn-outline" onClick={() => { setQuery(""); setModel("all"); }}>
                  {t.resetFilters}
                </button>
              </div>
            ) : (
              <>
                <div className="pg-deck">
                  {visibleDeck.map((item) => {
                    const est = estimateCmsCost(item, input);
                    const picked = compareSlugs.includes(item.slug);
                    return (
                      <article className="pg-card" key={item.slug}>
                        <div className="pg-card-media">
                          <img src={previewPath(item.slug)} alt={`${item.name} homepage preview`} width={640} height={360} loading="lazy" />
                        </div>
                        <div className="pg-card-body">
                          <div className="pg-card-top">
                            <div className="pg-card-id">
                              <img className="pg-logo-sm" src={logoPath(item.slug)} alt="" width={28} height={28} loading="lazy" />
                              <h3>{item.name}</h3>
                            </div>
                            <span className={`pg-badge${est.status === "custom" && item.pricing.billingModel !== "enterprise-quote" ? " pg-badge-warn" : item.pricing.billingModel === "self-hosted-oss" ? "" : " pg-badge-neutral"}`}>
                              {item.pricing.ossLicense || categoryLabel(item.categoryKey, locale)}
                            </span>
                          </div>
                          <p className="pg-card-summary">{item.summary}</p>
                          <div className="pg-card-meta">
                            <span className="pg-card-price">
                              {est.status === "oss"
                                ? "$0 OSS"
                                : est.status === "custom"
                                  ? item.pricing.priceLabel
                                  : `${formatUsd(est.monthlyUsd)}/mo`}
                            </span>
                            <div className="pg-card-actions">
                              <button
                                type="button"
                                className={`pg-btn pg-btn-outline pg-btn-sm${picked ? " pg-btn-active" : ""}`}
                                onClick={() => toggleCompare(item.slug)}
                              >
                                {picked ? t.btnCompared : t.btnCompare}
                              </button>
                              <Link className="pg-btn pg-btn-primary pg-btn-sm" to={localizePath(`/tools/${item.slug}`, locale) as never}>
                                {t.btnDetails}
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {!q && !showAllCards && deckItems.length > 24 && (
                  <div style={{ marginTop: "24px", textAlign: "center" }}>
                    <button type="button" className="pg-btn pg-btn-outline" onClick={() => setShowAllCards(true)}>
                      Show all {deckItems.length} platforms
                    </button>
                  </div>
                )}
              </>
            )}

            <p className="pg-disclaimer">{t.disclaimerShort}</p>
          </div>
        </section>
      )}

      {discovered.length > 0 && (
        <section className="pg-section" aria-labelledby="pg-oss-title">
          <div className="pg-wrap">
            <div className="pg-section-head">
              <div>
                <h2 id="pg-oss-title">{t.ossSectionHeading}</h2>
                <p>{t.ossSectionSub}</p>
              </div>
            </div>
            <div className="pg-discovery-list">
              {discovered.map((repo) => (
                <div className="pg-discovery-item" key={repo.slug}>
                  <h3>
                    <a href={repo.website} target="_blank" rel="noopener noreferrer nofollow">{repo.name}</a>
                  </h3>
                  <p>{repo.topic || "Open-source CMS repository"}</p>
                  <span className="pg-badge pg-badge-neutral">★ {repo.stars.toLocaleString("en-US")} · {repo.sourceUpdatedAt}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {compareSlugs.length > 0 && (
        <div className="pg-compare-tray" role="status" aria-live="polite">
          <span>{t.compareBarLabel}</span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="pg-btn pg-btn-accent pg-btn-sm"
              onClick={() => {
                trackEvent("compare_opened", compareSlugs.join("_"));
                window.location.assign(localizePath("/compare", locale));
              }}
            >
              Compare ({compareSlugs.length})
            </button>
            <button type="button" className="pg-btn pg-btn-outline pg-btn-sm" onClick={() => setCompareSlugs([])}>
              {t.compareBarClear}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

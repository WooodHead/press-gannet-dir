import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import {
  DEFAULT_INPUT,
  estimateCmsCost,
  formatUsd,
  itemsBySlug,
  logoPath,
  previewPath,
} from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { categoryLabel, modelLabel } from "../lib/labels";

interface GuideDoc {
  slug: string;
  title: string;
  summary: string;
  updatedAt: string;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
}

const guideLoaders = import.meta.glob<{ default: GuideDoc }>("../data/guides/*.json");

export function ToolDetailView({ slug, locale, t }: { slug: string; locale: SiteLocale; t: Messages }) {
  const item = itemsBySlug[slug];
  if (!item) return null;
  const est = estimateCmsCost(item, DEFAULT_INPUT);
  const related = COMPARE_PAIRS.filter((p) => p.a === slug || p.b === slug);

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <p className="pg-eyebrow"><Link to={localizePath("/", locale) as never}>{t.backDirectory}</Link></p>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
          <img className="pg-logo-sm" src={logoPath(item.slug)} alt="" width={36} height={36} style={{ width: "36px", height: "36px" }} />
          <h1>{item.name}</h1>
        </div>
        <p className="pg-lead">{item.summary}</p>
      </div>

      <div className="pg-grid-2">
        <div className="pg-detail-preview">
          <img src={previewPath(item.slug)} alt={`${item.name} homepage preview`} width={640} height={360} />
        </div>
        <section className="pg-panel">
          <h2>{modelLabel(item.pricing.billingModel, locale)}</h2>
          <p className="pg-price-big">
            {est.status === "oss" ? "$0 OSS" : est.status === "custom" ? item.pricing.priceLabel : `${formatUsd(est.monthlyUsd)}/mo`}
          </p>
          <dl className="pg-kv">
            <dt>{t.toolCategory}</dt>
            <dd>{categoryLabel(item.categoryKey, locale)}</dd>
            <dt>{t.toolFreeTier}</dt>
            <dd>{item.pricing.freeTierSummary}</dd>
            {item.pricing.ossLicense && (
              <>
                <dt>{t.toolLicense}</dt>
                <dd>{item.pricing.ossLicense}</dd>
              </>
            )}
            {item.pricing.githubStars && (
              <>
                <dt>{t.toolStars}</dt>
                <dd>{item.pricing.githubStars.toLocaleString("en-US")}</dd>
              </>
            )}
            <dt>{t.toolNotes}</dt>
            <dd>{item.pricing.note}</dd>
          </dl>
          <div className="pg-card-actions">
            <a className="pg-btn pg-btn-primary" href={item.pricing.pricingUrl} target="_blank" rel="noopener noreferrer">
              {t.toolOfficialPricing}
            </a>
            <a className="pg-btn pg-btn-outline" href={item.website} target="_blank" rel="noopener noreferrer">
              {t.btnOfficial}
            </a>
          </div>
        </section>
      </div>

      {item.pricing.tiers && item.pricing.tiers.length > 0 && (
        <section className="pg-section">
          <h2 style={{ fontSize: "24px", marginBottom: "16px" }}>Published tier brackets</h2>
          <div className="pg-table-wrap">
            <table className="pg-table">
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>Annual $/mo</th>
                  <th>Monthly $/mo</th>
                  <th>Max seats</th>
                  <th>Max records</th>
                  <th>Max API/mo</th>
                  <th>Max BW</th>
                </tr>
              </thead>
              <tbody>
                {item.pricing.tiers.map((tier) => (
                  <tr key={tier.name}>
                    <td><strong>{tier.name}</strong></td>
                    <td className="pg-num">{formatUsd(tier.annualMonthly, true)}{tier.perSeat ? "/seat" : ""}</td>
                    <td className="pg-num">{formatUsd(tier.monthly, true)}{tier.perSeat ? "/seat" : ""}</td>
                    <td>{tier.maxSeats ?? "—"}</td>
                    <td>{tier.maxRecords ? tier.maxRecords.toLocaleString("en-US") : "—"}</td>
                    <td>{tier.maxApiK ? `${tier.maxApiK.toLocaleString("en-US")}k` : "—"}</td>
                    <td>{tier.maxBwGb ? `${tier.maxBwGb} GB` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="pg-section">
          <h2 style={{ fontSize: "24px", marginBottom: "16px" }}>{t.toolCompareWith}</h2>
          <div className="pg-grid-3">
            {related.map((p) => (
              <Link className="pg-panel" key={p.slug} to={localizePath(`/compare/${p.slug}`, locale) as never}>
                <h3>{itemsBySlug[p.a]?.name ?? p.a} vs {itemsBySlug[p.b]?.name ?? p.b}</h3>
                <p style={{ color: "var(--pg-muted)", fontSize: "14px" }}>
                  {locale === "zh" || locale === "zh-tw" ? p.angleZh : p.angle}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function CompareView({ pairSlug, locale, t }: { pairSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  if (pairSlug) {
    const pair = COMPARE_PAIRS.find((p) => p.slug === pairSlug);
    if (!pair) return null;
    const a = itemsBySlug[pair.a];
    const b = itemsBySlug[pair.b];
    if (!a || !b) return null;
    const estA = estimateCmsCost(a, DEFAULT_INPUT);
    const estB = estimateCmsCost(b, DEFAULT_INPUT);
    return (
      <main className="pg-wrap pg-page">
        <div className="pg-page-head">
          <p className="pg-eyebrow"><Link to={localizePath("/compare", locale) as never}>{t.compareTitle}</Link></p>
          <h1>{a.name} vs {b.name}</h1>
          <p className="pg-lead">{isZh ? pair.angleZh : pair.angle}</p>
        </div>
        <div className="pg-grid-2">
          {[
            { item: a, est: estA },
            { item: b, est: estB },
          ].map(({ item, est }) => (
            <section className="pg-panel" key={item.slug}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                <img className="pg-logo-sm" src={logoPath(item.slug)} alt="" width={28} height={28} />
                <h2>{item.name}</h2>
              </div>
              <p className="pg-price-big">
                {est.status === "oss" ? "$0 OSS" : est.status === "custom" ? "Custom" : `${formatUsd(est.monthlyUsd)}/mo`}
              </p>
              <p style={{ color: "var(--pg-muted)", marginBottom: "12px" }}>{item.pricing.priceLabel}</p>
              <p style={{ fontSize: "14px", marginBottom: "16px" }}>{item.pricing.note}</p>
              <div className="pg-card-actions">
                <Link className="pg-btn pg-btn-primary pg-btn-sm" to={localizePath(`/tools/${item.slug}`, locale) as never}>{t.btnDetails}</Link>
                <a className="pg-btn pg-btn-outline pg-btn-sm" href={item.pricing.pricingUrl} target="_blank" rel="noopener noreferrer">{t.toolOfficialPricing}</a>
              </div>
            </section>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.compareTitle}</h1>
        <p className="pg-lead">{t.compareSub}</p>
      </div>
      <div className="pg-grid-2">
        {COMPARE_PAIRS.map((p) => (
          <Link className="pg-panel" key={p.slug} to={localizePath(`/compare/${p.slug}`, locale) as never}>
            <h2>{itemsBySlug[p.a]?.name ?? p.a} vs {itemsBySlug[p.b]?.name ?? p.b}</h2>
            <p style={{ color: "var(--pg-muted)", fontSize: "14px" }}>{isZh ? p.angleZh : p.angle}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function BudgetView({ scenarioSlug, locale, t }: { scenarioSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  if (scenarioSlug) {
    const sc = BUDGET_SCENARIOS.find((s) => s.slug === scenarioSlug);
    if (!sc) return null;
    const inp = { seats: sc.seats, records: sc.records, apiCallsK: sc.apiCallsK, bandwidthGb: sc.bandwidthGb, locales: sc.locales, cycle: sc.cycle };
    const a = itemsBySlug[sc.a];
    const b = itemsBySlug[sc.b];
    const estA = a ? estimateCmsCost(a, inp) : null;
    const estB = b ? estimateCmsCost(b, inp) : null;
    return (
      <main className="pg-wrap pg-page">
        <div className="pg-page-head">
          <p className="pg-eyebrow"><Link to={localizePath("/budget", locale) as never}>{t.budgetTitle}</Link></p>
          <h1>{isZh ? sc.titleZh : sc.title}</h1>
          <p className="pg-lead">
            {sc.seats} seats · {sc.records.toLocaleString("en-US")} records · {sc.apiCallsK.toLocaleString("en-US")}k API/mo · {sc.bandwidthGb} GB BW · {sc.locales} locales ({sc.cycle})
          </p>
        </div>
        <div className="pg-grid-2">
          {[
            { item: a, est: estA },
            { item: b, est: estB },
          ].map(
            ({ item, est }) =>
              item &&
              est && (
                <section className="pg-panel" key={item.slug}>
                  <h2>{item.name}</h2>
                  <p className="pg-price-big">
                    {est.status === "custom" ? "Custom" : `${formatUsd(est.monthlyUsd)}/mo`}
                  </p>
                  <p style={{ color: "var(--pg-muted)", fontSize: "14px", marginBottom: "14px" }}>{est.tierName} · {est.reason}</p>
                  <Link className="pg-btn pg-btn-outline pg-btn-sm" to={localizePath(`/tools/${item.slug}`, locale) as never}>{t.btnDetails}</Link>
                </section>
              ),
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.budgetTitle}</h1>
        <p className="pg-lead">{t.budgetSub}</p>
      </div>
      <div className="pg-grid-2">
        {BUDGET_SCENARIOS.map((sc) => (
          <Link className="pg-panel" key={sc.slug} to={localizePath(`/budget/${sc.slug}`, locale) as never}>
            <h2>{isZh ? sc.titleZh : sc.title}</h2>
            <p style={{ color: "var(--pg-muted)", fontSize: "14px" }}>
              {itemsBySlug[sc.a]?.name ?? sc.a} vs {itemsBySlug[sc.b]?.name ?? sc.b} · {sc.cycle}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function GuidesView({ guideSlug, locale, t }: { guideSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const [doc, setDoc] = useState<GuideDoc | null>(null);

  useEffect(() => {
    if (!guideSlug) {
      setDoc(null);
      return;
    }
    const lang = isZh ? "zh" : "en";
    const key = `../data/guides/${guideSlug}.${lang}.json`;
    const fallback = `../data/guides/${guideSlug}.en.json`;
    const loader = guideLoaders[key] ?? guideLoaders[fallback];
    if (!loader) return;
    loader()
      .then((m) => setDoc(m.default ?? (m as unknown as GuideDoc)))
      .catch(() => setDoc(null));
  }, [guideSlug, isZh]);

  if (guideSlug) {
    const meta = GUIDES.find((g) => g.slug === guideSlug);
    if (!meta) return null;
    return (
      <main className="pg-wrap pg-page">
        <article className="pg-prose">
          <div className="pg-page-head">
            <p className="pg-eyebrow"><Link to={localizePath("/guides", locale) as never}>{t.guidesTitle}</Link></p>
            <h1>{doc?.title ?? (isZh ? meta.titleZh : meta.title)}</h1>
            <p className="pg-lead">{doc?.summary ?? (isZh ? meta.summaryZh : meta.summary)}</p>
          </div>
          {doc?.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul>
                  {sec.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </main>
    );
  }

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.guidesTitle}</h1>
        <p className="pg-lead">{t.guidesSub}</p>
      </div>
      <div className="pg-grid-2">
        {GUIDES.map((g) => (
          <Link className="pg-panel" key={g.slug} to={localizePath(`/guides/${g.slug}`, locale) as never}>
            <h2>{isZh ? g.titleZh : g.title}</h2>
            <p style={{ color: "var(--pg-muted)", fontSize: "14px" }}>{isZh ? g.summaryZh : g.summary}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

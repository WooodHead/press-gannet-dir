import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import mediaCredits from "../data/media-credits.json";
import { commercialPricedItems, ossItems } from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";
import { FeedbackForm } from "./feedback";

const usePgAccount = createWindseedAccountHook("press-gannet-dir", "https://pressgannet.windseed.app");

export function PricingView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startCheckout, startGoogleSignIn } = usePgAccount();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState<"" | "pro" | "featured">("");

  useEffect(() => {
    trackEvent("pricing_view");
  }, []);

  async function buy(plan: "pro" | "featured") {
    setMsg("");
    setBusy(plan);
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    if (!res.ok) setMsg(res.error || "Checkout unavailable right now.");
    setBusy("");
  }

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.pricingTitle}</h1>
        <p className="pg-lead">{t.pricingSub}</p>
      </div>
      {msg && <p className="pg-alert" style={{ marginBottom: "20px" }}>{msg}</p>}
      <div className="pg-grid-2">
        <section className="pg-panel">
          <span className="pg-badge">Excel · 5 sheets</span>
          <h2 style={{ marginTop: "10px" }}>{t.proCardTitle}</h2>
          <p className="pg-price-big">{t.proCardPrice}</p>
          <p style={{ color: "var(--pg-muted)", fontSize: "13px", marginBottom: "14px" }}>{t.proCardCadence}</p>
          <p style={{ fontSize: "14px", marginBottom: "18px" }}>{t.proCardDesc}</p>
          <div className="pg-card-actions">
            {account.active ? (
              <Link className="pg-btn pg-btn-primary" to={localizePath("/export", locale) as never}>{t.navExport}</Link>
            ) : (
              <button type="button" className="pg-btn pg-btn-primary" disabled={busy !== ""} onClick={() => buy("pro")}>
                {busy === "pro" ? "Opening checkout..." : t.proCardCta}
              </button>
            )}
            <a className="pg-btn pg-btn-outline" href="/api/export/sample" onClick={() => trackEvent("sample_download")}>
              {t.btnDownloadSample}
            </a>
          </div>
          <p className="pg-restore">
            <button type="button" style={{ background: "none", border: 0, padding: 0, color: "var(--pg-pine)", cursor: "pointer", textDecoration: "underline" }} onClick={() => startGoogleSignIn("/export")}>
              {t.restoreLink}
            </button>
          </p>
        </section>

        <section className="pg-panel">
          <span className="pg-badge pg-badge-neutral">Vendors</span>
          <h2 style={{ marginTop: "10px" }}>{t.featuredCardTitle}</h2>
          <p className="pg-price-big">{t.featuredCardPrice}</p>
          <p style={{ color: "var(--pg-muted)", fontSize: "13px", marginBottom: "14px" }}>{t.featuredCardCadence}</p>
          <p style={{ fontSize: "14px", marginBottom: "18px" }}>{t.featuredCardDesc}</p>
          <div className="pg-card-actions">
            <button type="button" className="pg-btn pg-btn-accent" disabled={busy !== ""} onClick={() => buy("featured")}>
              {busy === "featured" ? "Opening checkout..." : t.featuredCardCta}
            </button>
            <Link className="pg-btn pg-btn-outline" to={localizePath("/submit", locale) as never}>{t.navSubmit}</Link>
          </div>
        </section>
      </div>
      <p className="pg-disclaimer">{t.disclaimerShort}</p>
    </main>
  );
}

export function ExportView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startCheckout, startGoogleSignIn } = usePgAccount();
  const [seats, setSeats] = useState(5);
  const [records, setRecords] = useState(5000);
  const [api, setApi] = useState(500);
  const [bw, setBw] = useState(100);
  const [locales, setLocales] = useState(2);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [msg, setMsg] = useState("");

  const qs = `seats=${seats}&records=${records}&api=${api}&bw=${bw}&locales=${locales}&cycle=${cycle}`;

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.exportTitle}</h1>
        <p className="pg-lead">{t.exportSub}</p>
      </div>
      <div className="pg-grid-2">
        <section className="pg-panel">
          <h2>{t.sampleTitle}</h2>
          <p style={{ color: "var(--pg-muted)", fontSize: "14px", marginBottom: "14px" }}>{t.sampleDesc}</p>
          <div className="pg-grid-2" style={{ gap: "12px", marginBottom: "18px" }}>
            <div className="pg-field"><label htmlFor="ex-s">{t.labelSeats}</label><input id="ex-s" type="number" min={1} max={200} value={seats} onChange={(e) => setSeats(Number(e.target.value) || 1)} /></div>
            <div className="pg-field"><label htmlFor="ex-r">{t.labelRecords}</label><input id="ex-r" type="number" min={100} max={500000} value={records} onChange={(e) => setRecords(Number(e.target.value) || 1000)} /></div>
            <div className="pg-field"><label htmlFor="ex-a">{t.labelApi} (k)</label><input id="ex-a" type="number" min={50} max={50000} value={api} onChange={(e) => setApi(Number(e.target.value) || 100)} /></div>
            <div className="pg-field"><label htmlFor="ex-b">{t.labelBandwidth}</label><input id="ex-b" type="number" min={10} max={5000} value={bw} onChange={(e) => setBw(Number(e.target.value) || 100)} /></div>
            <div className="pg-field"><label htmlFor="ex-l">{t.labelLocales}</label><input id="ex-l" type="number" min={1} max={50} value={locales} onChange={(e) => setLocales(Number(e.target.value) || 2)} /></div>
            <div className="pg-field">
              <label htmlFor="ex-c">{t.cycleAnnual}</label>
              <select id="ex-c" value={cycle} onChange={(e) => setCycle(e.target.value === "monthly" ? "monthly" : "annual")}>
                <option value="annual">{t.cycleAnnual}</option>
                <option value="monthly">{t.cycleMonthly}</option>
              </select>
            </div>
          </div>
          <a className="pg-btn pg-btn-outline" href={`/api/export/sample?${qs}`} onClick={() => trackEvent("sample_download")}>
            {t.btnDownloadSample}
          </a>
        </section>

        <section className="pg-panel">
          <h2>{t.proCardTitle} — {t.proCardPrice}</h2>
          <p style={{ color: "var(--pg-muted)", fontSize: "14px", marginBottom: "14px" }}>
            {commercialPricedItems.length} commercial USD models · {ossItems.length} verified open-source repositories · 5 formula sheets.
          </p>
          {msg && <p className="pg-alert" style={{ marginBottom: "12px" }}>{msg}</p>}
          {account.active ? (
            <a className="pg-btn pg-btn-primary" href={`/api/export/workbook?${qs}`} onClick={() => trackEvent("export_download")}>
              Download full workbook (.xlsx)
            </a>
          ) : (
            <div className="pg-card-actions">
              <button
                type="button"
                className="pg-btn pg-btn-accent"
                onClick={async () => {
                  const res = await startCheckout("pro");
                  if (!res.ok) setMsg(res.error || "Unable to open checkout.");
                }}
              >
                {t.proCardCta}
              </button>
              <button type="button" className="pg-btn pg-btn-outline" onClick={() => startGoogleSignIn(localizePath("/export", locale))}>
                {t.signInGoogle}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export function SubmitView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = usePgAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("api-headless");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "featured">("standard");
  const [status, setStatus] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("");
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, website, topic, summary, offer, tier }),
    });
    const d = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !d.ok) {
      setStatus(d.error || "Submission failed.");
      return;
    }
    trackEvent("vendor_submitted", tier);
    if (tier === "featured" && d.id) {
      const ck = await startCheckout("featured", d.id);
      if (!ck.ok) setStatus(ck.error || "Submitted; checkout unavailable right now.");
      return;
    }
    setStatus("Submitted for review.");
    setName(""); setWebsite(""); setSummary(""); setOffer("");
  }

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.submitTitle}</h1>
        <p className="pg-lead">{t.submitSub}</p>
      </div>
      {!account.loggedIn ? (
        <div className="pg-panel" style={{ maxWidth: "560px" }}>
          <p style={{ marginBottom: "16px", color: "var(--pg-muted)" }}>{t.submitSignInHint}</p>
          <button type="button" className="pg-btn pg-btn-primary" onClick={() => startGoogleSignIn(localizePath("/submit", locale))}>
            {t.signInGoogle}
          </button>
        </div>
      ) : (
        <form className="pg-form pg-panel" onSubmit={onSubmit}>
          <div className="pg-field"><label htmlFor="sub-name">{t.submitName}</label><input id="sub-name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="pg-field"><label htmlFor="sub-url">{t.submitUrl}</label><input id="sub-url" type="url" placeholder="https://" required value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
          <div className="pg-field">
            <label htmlFor="sub-topic">{t.submitTopic}</label>
            <select id="sub-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="api-headless">API-First Headless</option>
              <option value="oss-self-hosted">Open-Source Self-Hosted</option>
              <option value="git-cms">Git-Based CMS</option>
              <option value="visual-cms">Visual CMS</option>
              <option value="enterprise-dxp">Enterprise DXP</option>
              <option value="ecommerce-content">Commerce Content</option>
            </select>
          </div>
          <div className="pg-field"><label htmlFor="sub-sum">{t.submitSummary}</label><textarea id="sub-sum" rows={3} required minLength={10} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
          <div className="pg-field"><label htmlFor="sub-offer">{t.submitOffer}</label><input id="sub-offer" value={offer} onChange={(e) => setOffer(e.target.value)} /></div>
          <div className="pg-field">
            <label htmlFor="sub-tier">Review tier</label>
            <select id="sub-tier" value={tier} onChange={(e) => setTier(e.target.value === "featured" ? "featured" : "standard")}>
              <option value="standard">Standard review (Free)</option>
              <option value="featured">Priority review ($29 one-time)</option>
            </select>
          </div>
          <button className="pg-btn pg-btn-primary" type="submit">{t.submitBtn}</button>
          {status && <p className={status.includes("Submitted") ? "pg-ok" : "pg-alert"}>{status}</p>}
        </form>
      )}
    </main>
  );
}

export function AccountView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, signOut } = usePgAccount();
  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.accountTitle}</h1>
        <p className="pg-lead">{t.accountSub}</p>
      </div>
      <section className="pg-panel" style={{ maxWidth: "560px" }}>
        {account.loading ? (
          <p>Loading...</p>
        ) : !account.loggedIn ? (
          <button type="button" className="pg-btn pg-btn-primary" onClick={() => startGoogleSignIn(localizePath("/account", locale))}>
            {t.signInGoogle}
          </button>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <p><strong>{account.email}</strong></p>
            <p><span className={`pg-badge${account.active ? "" : " pg-badge-neutral"}`}>{account.active ? t.statusUnlocked : t.statusFree}</span></p>
            <div className="pg-card-actions">
              <Link className="pg-btn pg-btn-primary pg-btn-sm" to={localizePath("/export", locale) as never}>{t.navExport}</Link>
              <Link className="pg-btn pg-btn-outline pg-btn-sm" to={localizePath("/submit", locale) as never}>{t.navSubmit}</Link>
              <button type="button" className="pg-btn pg-btn-outline pg-btn-sm" onClick={() => signOut()}>{t.signOut}</button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export function MediaCreditsView({ t }: { t: Messages }) {
  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.footerCredits}</h1>
        <p className="pg-lead">{t.creditsBody}</p>
      </div>
      <div className="pg-table-wrap">
        <table className="pg-table">
          <thead><tr><th>Platform</th><th>Source</th><th>Preview</th></tr></thead>
          <tbody>
            {mediaCredits.slice(0, 60).map((m) => (
              <tr key={m.slug}>
                <td><strong>{m.name}</strong></td>
                <td><a href={m.source} target="_blank" rel="noopener noreferrer">{m.source}</a></td>
                <td>{m.preview}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function LegalView({ kind, t }: { kind: "privacy" | "terms" | "refund"; t: Messages }) {
  const title = kind === "privacy" ? t.footerPrivacy : kind === "terms" ? t.footerTerms : t.footerRefund;
  const body = kind === "privacy" ? t.privacyBody : kind === "terms" ? t.termsBody : t.refundBody;
  return (
    <main className="pg-wrap pg-page">
      <article className="pg-prose">
        <div className="pg-page-head">
          <p className="pg-eyebrow">{t.legalUpdated}</p>
          <h1>{title}</h1>
        </div>
        <p>{body}</p>
      </article>
    </main>
  );
}

export function FeedbackView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.feedbackTitle}</h1>
      </div>
      <div className="pg-panel" style={{ maxWidth: "600px" }}>
        <FeedbackForm locale={locale} t={t} />
      </div>
    </main>
  );
}

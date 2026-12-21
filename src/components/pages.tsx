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
// 与主站目录配置保持一致的线上原价与默认优惠价（Pro $12 -> $9.00 WELCOME25，Featured $29 -> $20.30 FOUNDER30）
const PRO_REGULAR_USD = 12;
const PRO_SALE_USD = (PRO_REGULAR_USD * 0.75).toFixed(2);
const FEATURED_REGULAR_USD = 29;
const FEATURED_SALE_USD = (FEATURED_REGULAR_USD * 0.7).toFixed(2);
const ALL_ACCESS_URL = "https://windseed.app/pricing?from=press-gannet-dir";

export function PricingView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startCheckout, startGoogleSignIn } = usePgAccount();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState<"" | "pro" | "featured">("");
  const isZh = locale === "zh" || locale === "zh-tw";

  useEffect(() => {
    trackEvent("pricing_view");
  }, []);

  async function buy(plan: "pro" | "featured") {
    // 免前置登录直连收银台结账，自动套用 WELCOME25 / FOUNDER30
    setMsg("");
    setBusy(plan);
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    setBusy("");
    if (!res.ok) {
      setMsg(res.error || "Checkout unavailable right now.");
      return;
    }
    if (res.alreadyOwned) {
      setMsg(
        plan === "featured"
          ? (isZh ? "您的账号已拥有优先认证权益，可前往提交页关联厂商。" : "Your account already owns the Featured review pass. Open Submit to link your listing.")
          : (isZh ? "您的账号已开通 Pro 采购工作簿，无需重复购买。" : "Your account already owns the Pro Procurement Workbook.")
      );
    }
  }

  return (
    <main className="pg-wrap pg-page">
      <div className="pg-page-head">
        <h1>{t.pricingTitle}</h1>
        <p className="pg-lead">{t.pricingSub}</p>
      </div>

      {!account.loggedIn && (
        <div className="pg-signin-bar">
          <div>
            <strong style={{ fontSize: "14px" }}>
              {isZh ? "已有 Pro 或优先认证权益？使用 Google 登录恢复" : "Already own Pro? Sign in with Google to restore access"}
            </strong>
            <div style={{ fontSize: "12.5px", color: "var(--pg-muted)", marginTop: "2px" }}>
              {isZh ? "新用户免提前登录，可直接点击下方按钮结账。" : "New buyers can check out directly below — no sign-in needed before checkout."}
            </div>
          </div>
          <button
            type="button"
            className="pg-btn pg-btn-outline"
            data-testid="pricing-google-signin"
            onClick={() => startGoogleSignIn()}
          >
            <i className="ri-google-fill" aria-hidden="true" />
            <span>{t.signInGoogle}</span>
          </button>
        </div>
      )}

      {msg && <p className="pg-alert" style={{ marginBottom: "20px" }}>{msg}</p>}

      <div className="pg-grid-2">
        {/* Pro $12 -> $9.00 (WELCOME25 · 25% OFF) */}
        <section className="pg-panel" style={{ borderColor: "var(--pg-pine)", borderWidth: "2px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
            <span className="pg-badge">Excel · 5 sheets</span>
            <span className="pg-promo-pill">WELCOME25 · 25% OFF</span>
          </div>
          <h2 style={{ marginTop: "10px" }}>{t.proCardTitle}</h2>
          <div className="pg-price-row">
            <span className="pg-price-old">${PRO_REGULAR_USD}</span>
            <span className="pg-price-big" style={{ margin: 0 }}>${PRO_SALE_USD}</span>
            <span style={{ color: "var(--pg-muted)", fontSize: "13.5px", fontWeight: 500 }}>
              {isZh ? "一次买断 · 终身有效" : "one-time · lifetime"}
            </span>
          </div>
          <p style={{ color: "var(--pg-muted)", fontSize: "12.5px", marginBottom: "14px" }}>
            {isZh
              ? `结账自动套用 WELCOME25 立减 25%（原价 $${PRO_REGULAR_USD}）`
              : `Code WELCOME25 auto-applied (25% OFF $${PRO_REGULAR_USD} regular)`}
          </p>
          <p style={{ fontSize: "14px", marginBottom: "14px" }}>{t.proCardDesc}</p>
          <ul className="pg-check-list">
            <li>
              <i className="ri-check-line" style={{ color: "var(--pg-pine)", marginTop: "2px" }} aria-hidden="true" />
              <span>{isZh ? `覆盖 ${commercialPricedItems.length} 款商业定价模型与 ${ossItems.length} 款开源 CMS 仓库` : `${commercialPricedItems.length} commercial USD models + ${ossItems.length} verified open-source CMS repositories`}</span>
            </li>
            <li>
              <i className="ri-check-line" style={{ color: "var(--pg-pine)", marginTop: "2px" }} aria-hidden="true" />
              <span>{isZh ? "5 页动态公式工作簿（含 API、流量、席位与多语种超额测算）" : "5 live-formula Excel sheets covering API, bandwidth, seats & locale overage math"}</span>
            </li>
            <li>
              <i className="ri-check-line" style={{ color: "var(--pg-pine)", marginTop: "2px" }} aria-hidden="true" />
              <span>{isZh ? "含加权 RFP 选型评分表与官方定价页核验直链" : "Weighted RFP procurement rubric + verified official vendor pricing URLs"}</span>
            </li>
          </ul>
          <div className="pg-card-actions" style={{ marginTop: "auto" }}>
            {account.active ? (
              <Link className="pg-btn pg-btn-primary" to={localizePath("/export", locale) as never}>{t.navExport}</Link>
            ) : (
              <button
                type="button"
                className="pg-btn pg-btn-primary"
                data-testid="pricing-checkout-btn"
                disabled={busy !== ""}
                onClick={() => buy("pro")}
              >
                {busy === "pro"
                  ? (isZh ? "正在前往结账..." : "Opening checkout...")
                  : (isZh ? `免登录买断 Pro — $${PRO_SALE_USD}` : `Unlock Pro — $${PRO_SALE_USD} (25% OFF)`)}
              </button>
            )}
            <a className="pg-btn pg-btn-outline" href="/api/export/sample" onClick={() => trackEvent("sample_download")}>
              {t.btnDownloadSample}
            </a>
          </div>
          <p style={{ color: "var(--pg-muted)", fontSize: "12px", marginTop: "10px" }}>
            {isZh
              ? "免提前登录直接结账 · 自动套用 WELCOME25 立减 25% · 14 天无理由退款保障。"
              : "No sign-in needed before checkout · Code WELCOME25 auto-applied · 14-day refund guarantee."}
          </p>
        </section>

        {/* Featured $29 -> $20.30 (FOUNDER30 · 30% OFF) */}
        <section className="pg-panel" style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
            <span className="pg-badge pg-badge-neutral">Vendors</span>
            <span className="pg-promo-pill">FOUNDER30 · 30% OFF</span>
          </div>
          <h2 style={{ marginTop: "10px" }}>{t.featuredCardTitle}</h2>
          <div className="pg-price-row">
            <span className="pg-price-old">${FEATURED_REGULAR_USD}</span>
            <span className="pg-price-big" style={{ margin: 0 }}>${FEATURED_SALE_USD}</span>
            <span style={{ color: "var(--pg-muted)", fontSize: "13.5px", fontWeight: 500 }}>
              {isZh ? "一次付费 · 优先审核" : "one-time · priority review"}
            </span>
          </div>
          <p style={{ color: "var(--pg-muted)", fontSize: "12.5px", marginBottom: "14px" }}>
            {isZh
              ? `结账自动套用 FOUNDER30 立减 30%（原价 $${FEATURED_REGULAR_USD}）`
              : `Code FOUNDER30 auto-applied (30% OFF $${FEATURED_REGULAR_USD} regular)`}
          </p>
          <p style={{ fontSize: "14px", marginBottom: "14px" }}>{t.featuredCardDesc}</p>
          <ul className="pg-check-list">
            <li>
              <i className="ri-check-line" style={{ color: "var(--pg-vermilion)", marginTop: "2px" }} aria-hidden="true" />
              <span>{isZh ? "48 小时加急审核无头 CMS 列表与官方定价页核验" : "Priority 48-hour verification and official pricing page link audit"}</span>
            </li>
            <li>
              <i className="ri-check-line" style={{ color: "var(--pg-vermilion)", marginTop: "2px" }} aria-hidden="true" />
              <span>{isZh ? "审核通过后获精选置顶展示资格与认证标识" : "Verified badge and featured directory placement eligibility once approved"}</span>
            </li>
            <li>
              <i className="ri-check-line" style={{ color: "var(--pg-vermilion)", marginTop: "2px" }} aria-hidden="true" />
              <span>{isZh ? "不符合收录条件全额退款，无任何按年续费" : "14-day full refund guarantee if ineligible · Zero recurring renewal"}</span>
            </li>
          </ul>
          <div className="pg-card-actions" style={{ marginTop: "auto" }}>
            <button
              type="button"
              className="pg-btn pg-btn-accent"
              data-testid="pricing-featured-btn"
              disabled={busy !== ""}
              onClick={() => buy("featured")}
            >
              {busy === "featured"
                ? (isZh ? "正在前往结账..." : "Opening checkout...")
                : (isZh ? `开通优先认证 — $${FEATURED_SALE_USD}` : `Get Featured — $${FEATURED_SALE_USD} (30% OFF)`)}
            </button>
            <Link className="pg-btn pg-btn-outline" to={localizePath("/submit", locale) as never}>{t.navSubmit}</Link>
          </div>
          <p style={{ color: "var(--pg-muted)", fontSize: "12px", marginTop: "10px" }}>
            {isZh
              ? "免提前登录直接结账 · 自动套用 FOUNDER30 立减 30% · 14 天退款保障。"
              : "No sign-in needed before checkout · Code FOUNDER30 auto-applied · 14-day refund guarantee."}
          </p>
        </section>
      </div>

      {/* WindSeed 全站会员无边框浅底色备选横幅 */}
      <section className="pg-all-access">
        <div style={{ maxWidth: "700px" }}>
          <div className="pg-all-access-eyebrow">
            {isZh
              ? "WINDSEED 全站会员 · 用 WELCOME25 折合 $6.19/月按年付"
              : "WINDSEED ALL-ACCESS MEMBERSHIP · $6.19/MO BILLED YEARLY WITH WELCOME25"}
          </div>
          <h2 style={{ fontSize: "20px", marginTop: "6px" }}>
            {isZh
              ? "一份全站会员解锁 PressGannet Pro 及 128 款价值 $2,548 的 Pro 工具"
              : "Unlock PressGannet Pro + 128 Pro tools worth $2,548"}
          </h2>
          <p style={{ fontSize: "13.5px", color: "var(--pg-muted)", marginTop: "6px" }}>
            {isZh
              ? "原价 $99/年 · 省 57% · 使用 WELCOME25 首年折合 $6.19/月（按年付 $74.25），随时取消。"
              : "$99/yr regular · Save 57% · Use code WELCOME25 for $6.19/mo billed yearly ($74.25 first year). Cancel anytime."}
          </p>
        </div>
        <a
          className="pg-btn pg-btn-primary"
          href={ALL_ACCESS_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="pricing-all-access-link"
        >
          <span>{isZh ? "查看全站会员 ($6.19/月)" : "Explore All-Access ($6.19/mo)"}</span>
          <i className="ri-arrow-right-up-line" aria-hidden="true" />
        </a>
      </section>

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
          <h2>{t.proCardTitle} — ${PRO_SALE_USD}</h2>
          <p style={{ color: "var(--pg-muted)", fontSize: "14px", marginBottom: "14px" }}>
            {commercialPricedItems.length} commercial USD models · {ossItems.length} verified open-source repositories · 5 formula sheets (25% OFF ${PRO_REGULAR_USD} with WELCOME25).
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
                {`Unlock Pro — $${PRO_SALE_USD} (25% OFF)`}
              </button>
              {!account.loggedIn && (
                <button
                  type="button"
                  className="pg-btn pg-btn-outline"
                  onClick={() => startGoogleSignIn(new URL(localizePath("/export", locale), window.location.origin).toString())}
                >
                  <i className="ri-google-fill" aria-hidden="true" />
                  <span>{t.signInGoogle}</span>
                </button>
              )}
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

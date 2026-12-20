import { useEffect } from "react";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";
import { getMessagesSync, loadMessages } from "../lib/i18n";
import {
  LOCALE_DESCRIPTORS,
  SUPPORTED_LOCALES,
  buildLocaleSwitchHref,
  buildMultilingualHeadLinks,
  buildMultilingualOgMeta,
  localizePath,
  saveLocalePreference,
  stripLocalePrefix,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import { initTelemetry, trackEvent } from "../lib/telemetry";
import "../styles/site.css";

export const SITE_ORIGIN = "https://pressgannet.windseed.app";
export const LOCALE_KEY = "pg_locale";

export interface RouterContext {
  getLocale: () => SiteLocale;
}

export function buildCleanHead(input: {
  locale: SiteLocale;
  pathname: string;
  title: string;
  description: string;
  ogType?: "website" | "article";
  enabledLocales?: readonly SiteLocale[];
}) {
  const enabled = input.enabledLocales ?? SUPPORTED_LOCALES;
  const eff = enabled.includes(input.locale) ? input.locale : "en";
  return {
    meta: [
      { title: input.title },
      { name: "description", content: input.description },
      { property: "og:type", content: input.ogType ?? "website" },
      { property: "og:title", content: input.title },
      { property: "og:description", content: input.description },
      ...buildMultilingualOgMeta(SITE_ORIGIN, input.pathname, eff, enabled),
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: input.title },
      { name: "twitter:description", content: input.description },
    ],
    links: buildMultilingualHeadLinks(SITE_ORIGIN, input.pathname, eff, enabled),
  };
}

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#14532d" },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  const { locale, messages } = Route.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const bare = stripLocalePrefix(pathname);
  const t = messages ?? getMessagesSync(locale);
  const desc = LOCALE_DESCRIPTORS[locale] ?? LOCALE_DESCRIPTORS.en;

  useEffect(() => {
    initTelemetry();
    trackEvent("directory_visit", bare.replace(/\//g, "_") || "home");
  }, [bare]);

  useEffect(() => {
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }, [pathname]);

  function onLocaleChange(next: SiteLocale) {
    saveLocalePreference(LOCALE_KEY, next);
    window.location.assign(buildLocaleSwitchHref(pathname, window.location.search, next));
  }

  return (
    <html lang={desc.htmlLang}>
      <head>
        <HeadContent />
      </head>
      <body>
        <a className="pg-skip" href="#pg-main">{t.skipToContent}</a>
        <header className="pg-header">
          <div className="pg-header-inner">
            <Link className="pg-brand" to={localizePath("/", locale) as never}>
              <span className="pg-mark" aria-hidden="true">PG</span>
              <span className="pg-brand-name">{t.brand}</span>
            </Link>
            <nav className="pg-nav" aria-label="Primary">
              <Link to={localizePath("/", locale) as never} aria-current={bare === "/" ? "page" : undefined}>{t.navDirectory}</Link>
              <Link to={localizePath("/compare", locale) as never} aria-current={bare.startsWith("/compare") ? "page" : undefined}>{t.navCompare}</Link>
              <Link to={localizePath("/budget", locale) as never} aria-current={bare.startsWith("/budget") ? "page" : undefined}>{t.navBudget}</Link>
              <Link to={localizePath("/guides", locale) as never} aria-current={bare.startsWith("/guides") ? "page" : undefined}>{t.navGuides}</Link>
              <Link to={localizePath("/pricing", locale) as never} aria-current={bare === "/pricing" ? "page" : undefined}>{t.navPricing}</Link>
              <Link to={localizePath("/submit", locale) as never} aria-current={bare === "/submit" ? "page" : undefined}>{t.navSubmit}</Link>
            </nav>
            <div className="pg-header-actions">
              <select
                className="pg-lang"
                aria-label="Language"
                value={locale}
                onChange={(e) => onLocaleChange(e.target.value as SiteLocale)}
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>{LOCALE_DESCRIPTORS[loc].nativeLabel}</option>
                ))}
              </select>
              <Link className="pg-btn pg-btn-outline pg-btn-sm" to={localizePath("/account", locale) as never}>
                {t.navAccount}
              </Link>
            </div>
          </div>
        </header>

        <div id="pg-main">
          <Outlet />
        </div>

        <footer className="pg-footer">
          <div className="pg-wrap pg-footer-inner">
            <p className="pg-footer-copy">{t.footerNote}</p>
            <div className="pg-footer-links">
              <Link to={localizePath("/export", locale) as never}>{t.navExport}</Link>
              <Link to={localizePath("/privacy", locale) as never}>{t.footerPrivacy}</Link>
              <Link to={localizePath("/terms", locale) as never}>{t.footerTerms}</Link>
              <Link to={localizePath("/refund", locale) as never}>{t.footerRefund}</Link>
              <Link to={localizePath("/media-credits", locale) as never}>{t.footerCredits}</Link>
              <Link to={localizePath("/feedback", locale) as never}>{t.footerFeedback}</Link>
            </div>
          </div>
        </footer>
        <Scripts />
      </body>
    </html>
  );
}

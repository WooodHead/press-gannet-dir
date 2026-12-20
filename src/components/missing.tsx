import { Link } from "@tanstack/react-router";
import { getMessagesSync } from "../lib/i18n";
import { extractLocaleFromPathname, localizePath } from "../lib/i18n-prefix-seo";

export function MissingPage() {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const locale = extractLocaleFromPathname(pathname);
  const t = getMessagesSync(locale);
  return (
    <main className="pg-wrap pg-page">
      <div className="pg-empty">
        <span className="pg-mark" aria-hidden="true">PG</span>
        <h1>{t.notFoundTitle}</h1>
        <p className="pg-lead">{t.notFoundBody}</p>
        <Link className="pg-btn pg-btn-primary" to={localizePath("/", locale) as never}>
          {t.notFoundCta}
        </Link>
      </div>
    </main>
  );
}

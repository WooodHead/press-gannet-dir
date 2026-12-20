import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://pressgannet.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Sanity", "--card-selector", "article.pg-card", "--compare-btn", "Compare", "--compare-bar", "Compare (2)", "--extra-route", "/tools/sanity", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "press-gannet-dir", "--brand", "PressGannet", "--routes", "/,/zh,/ja,/de,/compare,/compare/contentful-vs-sanity,/budget,/budget/5-seats-10k-records-sanity-vs-strapi,/guides,/guides/headless-cms-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/contentful,/tools/sanity,/tools/strapi,/tools/directus"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);

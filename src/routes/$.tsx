import { lazy, Suspense } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { MissingPage } from "../components/missing";
import type { BudgetScenario, ComparePair, GuideMeta } from "../data/collections";
import { itemsBySlug } from "../lib/catalog";
import { getMessagesSync, loadMessages, registerMessages } from "../lib/i18n";
import { BILINGUAL_ONLY_LOCALES, stripLocalePrefix } from "../lib/i18n-prefix-seo";
import { buildCleanHead } from "./__root";

const Subpages = {
  ToolDetailView: lazy(() => import("../components/subpages").then((m) => ({ default: m.ToolDetailView }))),
  CompareView: lazy(() => import("../components/subpages").then((m) => ({ default: m.CompareView }))),
  BudgetView: lazy(() => import("../components/subpages").then((m) => ({ default: m.BudgetView }))),
  GuidesView: lazy(() => import("../components/subpages").then((m) => ({ default: m.GuidesView }))),
};

const Pages = {
  PricingView: lazy(() => import("../components/pages").then((m) => ({ default: m.PricingView }))),
  ExportView: lazy(() => import("../components/pages").then((m) => ({ default: m.ExportView }))),
  SubmitView: lazy(() => import("../components/pages").then((m) => ({ default: m.SubmitView }))),
  AccountView: lazy(() => import("../components/pages").then((m) => ({ default: m.AccountView }))),
  MediaCreditsView: lazy(() => import("../components/pages").then((m) => ({ default: m.MediaCreditsView }))),
  LegalView: lazy(() => import("../components/pages").then((m) => ({ default: m.LegalView }))),
  FeedbackView: lazy(() => import("../components/pages").then((m) => ({ default: m.FeedbackView }))),
};

type ResolvedRoute =
  | { kind: "tool"; slug: string }
  | { kind: "compare"; slug?: string }
  | { kind: "budget"; slug?: string }
  | { kind: "guides"; slug?: string }
  | { kind: "pricing" | "export" | "submit" | "account" | "media-credits" | "privacy" | "terms" | "refund" | "feedback" };

async function resolvePath(raw: string): Promise<{
  resolved: ResolvedRoute | null;
  pair?: ComparePair;
  scenario?: BudgetScenario;
  guide?: GuideMeta;
}> {
  const clean = raw.replace(/\/+$/, "") || "/";
  if (clean === "/compare") return { resolved: { kind: "compare" } };
  if (clean === "/budget") return { resolved: { kind: "budget" } };
  if (clean === "/guides") return { resolved: { kind: "guides" } };
  if (clean === "/pricing") return { resolved: { kind: "pricing" } };
  if (clean === "/export") return { resolved: { kind: "export" } };
  if (clean === "/submit") return { resolved: { kind: "submit" } };
  if (clean === "/account") return { resolved: { kind: "account" } };
  if (clean === "/media-credits") return { resolved: { kind: "media-credits" } };
  if (clean === "/privacy") return { resolved: { kind: "privacy" } };
  if (clean === "/terms") return { resolved: { kind: "terms" } };
  if (clean === "/refund") return { resolved: { kind: "refund" } };
  if (clean === "/feedback") return { resolved: { kind: "feedback" } };

  if (clean.startsWith("/tools/")) {
    const slug = clean.slice("/tools/".length);
    return { resolved: itemsBySlug[slug] ? { kind: "tool", slug } : null };
  }
  const cols = await import("../data/collections");
  if (clean.startsWith("/compare/")) {
    const slug = clean.slice("/compare/".length);
    const pair = cols.COMPARE_PAIRS.find((p) => p.slug === slug);
    return { resolved: pair ? { kind: "compare", slug } : null, pair };
  }
  if (clean.startsWith("/budget/")) {
    const slug = clean.slice("/budget/".length);
    const scenario = cols.BUDGET_SCENARIOS.find((s) => s.slug === slug);
    return { resolved: scenario ? { kind: "budget", slug } : null, scenario };
  }
  if (clean.startsWith("/guides/")) {
    const slug = clean.slice("/guides/".length);
    const guide = cols.GUIDES.find((g) => g.slug === slug);
    return { resolved: guide ? { kind: "guides", slug } : null, guide };
  }
  return { resolved: null };
}

export const Route = createFileRoute("/$")({
  loader: async ({ location, context }) => {
    const raw = stripLocalePrefix(location.pathname);
    const { resolved, pair, scenario, guide } = await resolvePath(raw);
    if (!resolved) throw notFound({ routeId: "/$" });
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages, resolved, raw, pair, scenario, guide };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const t = loaderData?.messages ?? getMessagesSync(locale);
    const r = loaderData?.resolved;
    const raw = loaderData?.raw ?? "/";
    const isZh = locale === "zh" || locale === "zh-tw";

    let title = `${t.navDirectory} | PressGannet`;
    let desc = t.heroSubtitle;
    let enabledLocales = undefined;
    let ogType: "website" | "article" = "website";

    if (r?.kind === "tool") {
      const tool = itemsBySlug[r.slug];
      title = `${tool?.name ?? r.slug} Pricing & Limits | PressGannet`;
      desc = tool?.summary ?? desc;
    } else if (r?.kind === "compare") {
      const p = loaderData?.pair;
      title = `${p ? (isZh ? p.angleZh : `${p.a} vs ${p.b}`) : t.compareTitle} | PressGannet`;
      desc = p ? (isZh ? p.angleZh : p.angle) : t.compareSub;
    } else if (r?.kind === "budget") {
      const s = loaderData?.scenario;
      title = `${s ? (isZh ? s.titleZh : s.title) : t.budgetTitle} | PressGannet`;
      desc = s ? (isZh ? s.titleZh : s.title) : t.budgetSub;
    } else if (r?.kind === "guides") {
      const g = loaderData?.guide;
      title = `${g ? (isZh ? g.titleZh : g.title) : t.guidesTitle} | PressGannet`;
      desc = g ? (isZh ? g.summaryZh : g.summary) : t.guidesSub;
      if (g) {
        enabledLocales = BILINGUAL_ONLY_LOCALES;
        ogType = "article";
      }
    } else if (r?.kind === "pricing") title = `${t.pricingTitle} | PressGannet`;
    else if (r?.kind === "export") title = `${t.exportTitle} | PressGannet`;
    else if (r?.kind === "submit") title = `${t.submitTitle} | PressGannet`;
    else if (r?.kind === "account") title = `${t.accountTitle} | PressGannet`;

    return buildCleanHead({ locale, pathname: raw, title, description: desc, enabledLocales, ogType });
  },
  component: CatchAllRoute,
  notFoundComponent: () => <MissingPage />,
});

function CatchAllRoute() {
  const { locale, messages, resolved: r } = Route.useLoaderData();
  registerMessages(locale, messages);
  return (
    <Suspense fallback={<main className="pg-wrap pg-page"><p className="pg-lead">Loading...</p></main>}>
      {r.kind === "tool" && <Subpages.ToolDetailView slug={r.slug} locale={locale} t={messages} />}
      {r.kind === "compare" && <Subpages.CompareView pairSlug={r.slug} locale={locale} t={messages} />}
      {r.kind === "budget" && <Subpages.BudgetView scenarioSlug={r.slug} locale={locale} t={messages} />}
      {r.kind === "guides" && <Subpages.GuidesView guideSlug={r.slug} locale={locale} t={messages} />}
      {r.kind === "pricing" && <Pages.PricingView locale={locale} t={messages} />}
      {r.kind === "export" && <Pages.ExportView locale={locale} t={messages} />}
      {r.kind === "submit" && <Pages.SubmitView locale={locale} t={messages} />}
      {r.kind === "account" && <Pages.AccountView locale={locale} t={messages} />}
      {r.kind === "media-credits" && <Pages.MediaCreditsView t={messages} />}
      {r.kind === "privacy" && <Pages.LegalView kind="privacy" t={messages} />}
      {r.kind === "terms" && <Pages.LegalView kind="terms" t={messages} />}
      {r.kind === "refund" && <Pages.LegalView kind="refund" t={messages} />}
      {r.kind === "feedback" && <Pages.FeedbackView locale={locale} t={messages} />}
    </Suspense>
  );
}

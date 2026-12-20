import type { SiteLocale } from "../i18n-prefix-seo";
import { en, type Messages } from "./en";

const cache = new Map<SiteLocale, Messages>([["en", en]]);

const loaders: Partial<Record<SiteLocale, () => Promise<{ default?: Messages; [k: string]: unknown }>>> = {
  zh: () => import("./zh").then((m) => ({ default: m.zh })),
  "zh-tw": () => import("./locales/zh-tw").then((m) => ({ default: m.messages })),
  ja: () => import("./locales/ja").then((m) => ({ default: m.messages })),
  ko: () => import("./locales/ko").then((m) => ({ default: m.messages })),
  de: () => import("./locales/de").then((m) => ({ default: m.messages })),
  fr: () => import("./locales/fr").then((m) => ({ default: m.messages })),
  es: () => import("./locales/es").then((m) => ({ default: m.messages })),
  pt: () => import("./locales/pt").then((m) => ({ default: m.messages })),
  it: () => import("./locales/it").then((m) => ({ default: m.messages })),
  nl: () => import("./locales/nl").then((m) => ({ default: m.messages })),
  pl: () => import("./locales/pl").then((m) => ({ default: m.messages })),
  ru: () => import("./locales/ru").then((m) => ({ default: m.messages })),
  tr: () => import("./locales/tr").then((m) => ({ default: m.messages })),
  vi: () => import("./locales/vi").then((m) => ({ default: m.messages })),
  id: () => import("./locales/id").then((m) => ({ default: m.messages })),
};

export function registerMessages(locale: SiteLocale, messages: Messages) {
  cache.set(locale, { ...en, ...messages });
}

export async function loadMessages(locale: SiteLocale): Promise<Messages> {
  const existing = cache.get(locale);
  if (existing) return existing;
  const loader = loaders[locale];
  if (!loader) return en;
  try {
    const mod = await loader();
    const msg = (mod.default as Messages | undefined) ?? en;
    const merged = { ...en, ...msg };
    cache.set(locale, merged);
    return merged;
  } catch {
    return en;
  }
}

export function getMessagesSync(locale: SiteLocale): Messages {
  return cache.get(locale) ?? en;
}

import type { BillingModel, CategoryKey } from "./catalog";

export const CATEGORY_LABELS_EN: Record<CategoryKey, string> = {
  "api-headless": "API-First Headless",
  "oss-self-hosted": "Open-Source Self-Hosted",
  "git-cms": "Git-Based & Static",
  "visual-cms": "Visual Page & CMS",
  "enterprise-dxp": "Enterprise DXP",
  "ecommerce-content": "Commerce Content",
};

export const CATEGORY_LABELS_ZH: Record<CategoryKey, string> = {
  "api-headless": "接口优先无头 CMS",
  "oss-self-hosted": "开源自托管",
  "git-cms": "Git 仓库与静态内容",
  "visual-cms": "可视化页面与内容",
  "enterprise-dxp": "企业数字体验平台",
  "ecommerce-content": "电商内容中台",
};

export const MODEL_LABELS_EN: Record<BillingModel | "all", string> = {
  all: "All platforms",
  "seat-usage": "Seat & usage",
  "flat-tiered": "Flat tiered",
  "enterprise-quote": "Enterprise / quote",
  "self-hosted-oss": "Open-source self-hosted",
};

export const MODEL_LABELS_ZH: Record<BillingModel | "all", string> = {
  all: "全部平台",
  "seat-usage": "按席位与用量",
  "flat-tiered": "固定档位包月",
  "enterprise-quote": "企业询价",
  "self-hosted-oss": "开源自托管",
};

export function categoryLabel(key: CategoryKey, locale: string): string {
  if (locale === "zh" || locale === "zh-tw") return CATEGORY_LABELS_ZH[key] ?? key;
  return CATEGORY_LABELS_EN[key] ?? key;
}

export function modelLabel(key: BillingModel | "all", locale: string): string {
  if (locale === "zh" || locale === "zh-tw") return MODEL_LABELS_ZH[key] ?? key;
  return MODEL_LABELS_EN[key] ?? key;
}

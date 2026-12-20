import rawCatalog from "../data/catalog.json";

export type CategoryKey =
  | "api-headless"
  | "git-cms"
  | "oss-self-hosted"
  | "visual-cms"
  | "enterprise-dxp"
  | "ecommerce-content";

export type BillingModel =
  | "seat-usage"
  | "flat-tiered"
  | "enterprise-quote"
  | "self-hosted-oss";

export interface CmsTier {
  name: string;
  annualMonthly: number;
  monthly: number;
  perSeat?: boolean;
  includedSeats?: number;
  extraSeatMonthly?: number;
  maxSeats?: number;
  maxRecords?: number;
  maxApiK?: number;
  maxBwGb?: number;
  maxLocales?: number;
  monthlyCapUsd?: number;
  overage?: {
    per10kRecords?: number;
    perLocale?: number;
    perGbBw?: number;
  };
}

export interface CmsPricing {
  billingModel: BillingModel;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  note: string;
  freeTierSummary: string;
  ossLicense?: string;
  githubStars?: number;
  annualLicenseUsd?: number;
  renewalUsd?: number;
  tiers?: CmsTier[];
}

export interface CmsItem {
  slug: string;
  name: string;
  categoryKey: CategoryKey;
  website: string;
  summary: string;
  pricing: CmsPricing;
}

export interface CmsInput {
  seats: number;
  records: number;
  apiCallsK: number;
  bandwidthGb: number;
  locales: number;
  cycle: "annual" | "monthly";
}

export interface CmsEstimate {
  status: "priced" | "free" | "oss" | "custom";
  monthlyUsd: number | null;
  annualUsd: number | null;
  tierName: string;
  reason: string;
  overageUsd: number;
}

export const DEFAULT_INPUT: CmsInput = {
  seats: 5,
  records: 5000,
  apiCallsK: 500,
  bandwidthGb: 100,
  locales: 2,
  cycle: "annual",
};

export const items: CmsItem[] = (rawCatalog as Array<Omit<CmsItem, "pricing"> & { pricing: Partial<CmsPricing> & { billingModel: BillingModel } }>).map((it) => {
  const pr = it.pricing;
  const isOss = pr.billingModel === "self-hosted-oss";
  return {
    ...it,
    pricing: {
      billingModel: pr.billingModel,
      priceLabel: pr.priceLabel ?? (isOss ? `Self-hosted ($0 ${pr.ossLicense ?? "OSS"})` : "Custom quote"),
      planName: pr.planName ?? (isOss ? pr.ossLicense ?? "OSS" : "Custom"),
      pricingUrl: pr.pricingUrl ?? it.website,
      annualDiscountPct: pr.annualDiscountPct ?? 0,
      hasPublishedMonthly: pr.hasPublishedMonthly ?? false,
      note: pr.note ?? "Verify current licensing and volume pricing directly with vendor.",
      freeTierSummary: pr.freeTierSummary ?? (isOss ? "Self-hosted license free" : "Check vendor site"),
      ossLicense: pr.ossLicense,
      githubStars: pr.githubStars,
      annualLicenseUsd: pr.annualLicenseUsd,
      renewalUsd: pr.renewalUsd,
      tiers: pr.tiers,
    },
  };
});

export const itemsBySlug: Record<string, CmsItem> = Object.fromEntries(items.map((it) => [it.slug, it]));

export const pricedItems: CmsItem[] = items.filter(
  (it) =>
    it.pricing.billingModel === "self-hosted-oss" ||
    (it.pricing.tiers && it.pricing.tiers.length > 0),
);

export const commercialPricedItems: CmsItem[] = items.filter(
  (it) => it.pricing.tiers && it.pricing.tiers.length > 0,
);

export const ossItems: CmsItem[] = items.filter((it) => it.pricing.billingModel === "self-hosted-oss");

export const CATEGORY_KEYS: CategoryKey[] = [
  "api-headless",
  "oss-self-hosted",
  "git-cms",
  "visual-cms",
  "enterprise-dxp",
  "ecommerce-content",
];

function computeTierMonthly(tier: CmsTier, input: CmsInput): { total: number; overage: number } {
  const base = input.cycle === "annual" ? tier.annualMonthly : tier.monthly;
  let total = tier.perSeat ? base * Math.max(1, input.seats) : base;
  let overage = 0;

  if (!tier.perSeat && tier.extraSeatMonthly && tier.includedSeats && input.seats > tier.includedSeats) {
    const extraSeats = input.seats - tier.includedSeats;
    const seatCost = extraSeats * tier.extraSeatMonthly;
    total += seatCost;
    overage += seatCost;
  }

  if (tier.overage) {
    if (tier.overage.per10kRecords && tier.maxRecords && input.records > tier.maxRecords) {
      const blocks = Math.ceil((input.records - tier.maxRecords) / 10000);
      const c = blocks * tier.overage.per10kRecords;
      total += c;
      overage += c;
    }
    if (tier.overage.perLocale && tier.maxLocales && input.locales > tier.maxLocales) {
      const c = (input.locales - tier.maxLocales) * tier.overage.perLocale;
      total += c;
      overage += c;
    }
    if (tier.overage.perGbBw && tier.maxBwGb && input.bandwidthGb > tier.maxBwGb) {
      const c = (input.bandwidthGb - tier.maxBwGb) * tier.overage.perGbBw;
      total += c;
      overage += c;
    }
  }

  if (tier.monthlyCapUsd && total > tier.monthlyCapUsd) {
    total = tier.monthlyCapUsd;
  }
  return { total: Math.round(total * 100) / 100, overage: Math.round(overage * 100) / 100 };
}

function tierFits(tier: CmsTier, input: CmsInput): boolean {
  if (tier.maxSeats && input.seats > tier.maxSeats) return false;
  if (tier.maxRecords && input.records > tier.maxRecords && !tier.overage?.per10kRecords) return false;
  if (tier.maxApiK && input.apiCallsK > tier.maxApiK) return false;
  if (tier.maxBwGb && input.bandwidthGb > tier.maxBwGb && !tier.overage?.perGbBw) return false;
  if (tier.maxLocales && input.locales > tier.maxLocales && !tier.overage?.perLocale) return false;
  return true;
}

export function estimateCmsCost(item: CmsItem, input: CmsInput): CmsEstimate {
  const p = item.pricing;
  if (p.billingModel === "self-hosted-oss") {
    return {
      status: "oss",
      monthlyUsd: 0,
      annualUsd: 0,
      tierName: p.ossLicense || "OSS",
      reason: "Software license $0; excludes cloud hosting & maintenance.",
      overageUsd: 0,
    };
  }
  if (!p.tiers || p.tiers.length === 0) {
    return {
      status: "custom",
      monthlyUsd: null,
      annualUsd: null,
      tierName: "Custom",
      reason: p.priceLabel,
      overageUsd: 0,
    };
  }

  for (const tier of p.tiers) {
    if (tierFits(tier, input)) {
      const { total, overage } = computeTierMonthly(tier, input);
      return {
        status: total === 0 ? "free" : "priced",
        monthlyUsd: total,
        annualUsd: Math.round(total * 12 * 100) / 100,
        tierName: tier.name,
        reason: overage > 0 ? `Includes $${overage.toFixed(0)}/mo usage/seat add-ons` : `${tier.name} covers workload`,
        overageUsd: overage,
      };
    }
  }

  return {
    status: "custom",
    monthlyUsd: null,
    annualUsd: null,
    tierName: "Custom",
    reason: "Exceeds published self-serve plan limits",
    overageUsd: 0,
  };
}

export function formatUsd(n: number | null | undefined, showDecimals = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "Custom";
  if (n === 0) return "$0";
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
}

export function logoPath(slug: string): string {
  return `/media/items/logos/${slug}.webp`;
}

export function previewPath(slug: string): string {
  return `/media/items/previews/${slug}.webp`;
}

export function safeDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function computeSpreadSnapshot(input: CmsInput): {
  minPaid: number;
  medianPaid: number;
  maxPaid: number;
  freeCount: number;
  ossCount: number;
  customCount: number;
  pricedCount: number;
} {
  const paid: number[] = [];
  let freeCount = 0;
  let customCount = 0;
  for (const it of commercialPricedItems) {
    const est = estimateCmsCost(it, input);
    if (est.status === "priced" && est.monthlyUsd !== null && est.monthlyUsd > 0) {
      paid.push(est.monthlyUsd);
    } else if (est.status === "free") {
      freeCount++;
    } else {
      customCount++;
    }
  }
  paid.sort((a, b) => a - b);
  const mid = paid.length > 0 ? paid[Math.floor(paid.length / 2)] : 0;
  return {
    minPaid: paid[0] ?? 0,
    medianPaid: mid,
    maxPaid: paid[paid.length - 1] ?? 0,
    freeCount,
    ossCount: ossItems.length,
    customCount,
    pricedCount: paid.length,
  };
}

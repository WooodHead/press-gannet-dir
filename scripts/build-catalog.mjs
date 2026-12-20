import fs from "node:fs";
import path from "node:path";

const live = JSON.parse(fs.readFileSync("/tmp/pg-data/live.json", "utf8"));
const ossMeta = JSON.parse(fs.readFileSync("/tmp/pg-data/oss-meta.json", "utf8"));
const logoDir = "/root/projects/press-gannet-dir/public/media/items/logos";
const prevDir = "/root/projects/press-gannet-dir/public/media/items/previews";

function decodeEntities(input) {
  return String(input || "")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&mdash;|&#8212;/gi, "—")
    .replace(/&ndash;|&#8211;/gi, "–")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function cleanSummary(raw, fallbackName) {
  let s = decodeEntities(raw);
  if (!s || s.length < 18 || /just a moment|cloudflare|attention required|verify you are human/i.test(s)) {
    return `${fallbackName} is a web content platform for structured publishing and multi-channel delivery.`;
  }
  s = s.replace(/\s*[|–—-]\s*$/, "").trim();
  if (s.length > 98) {
    s = s.slice(0, 95).replace(/\s+\S*$/, "").replace(/[.,;:]+$/, "") + ".";
  }
  return s;
}

// Verified commercial USD pricing extracted from /tmp/pg-data/pricing-raw.json (2026-12-20)
const COMMERCIAL = {
  contentful: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $300/mo Lite / Custom",
    planName: "Lite",
    pricingUrl: "https://www.contentful.com/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free caps at 100K API calls & 50 GB CDN; Lite jumps to $300/mo; additional Lite space $850/mo.",
    freeTierSummary: "Free: 100K API/mo, 50 GB CDN, 2 locales",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 5, maxApiK: 100, maxBwGb: 50, maxLocales: 2 },
      { name: "Lite", annualMonthly: 300, monthly: 300, maxSeats: 20, maxApiK: 1000, maxBwGb: 100, maxLocales: 3 },
    ],
  },
  sanity: {
    billingModel: "seat-usage",
    priceLabel: "Free / $15/seat/mo Growth / Custom",
    planName: "Growth",
    pricingUrl: "https://www.sanity.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free includes 20 seats & unlimited locales; Growth is $15/seat/mo up to 50 seats plus usage overages.",
    freeTierSummary: "Free: 20 seats, 2 public datasets, unlimited locales",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 20, maxApiK: 100, maxBwGb: 10, maxRecords: 10000 },
      { name: "Growth", annualMonthly: 15, monthly: 15, perSeat: true, maxSeats: 50 },
    ],
  },
  strapi: {
    billingModel: "flat-tiered",
    priceLabel: "OSS MIT / Cloud $35–$450/mo",
    planName: "Pro Cloud",
    pricingUrl: "https://strapi.io/pricing-cloud",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Self-hosted core is MIT; Cloud Starter $35, Pro $90, Business $450/project/mo (yearly saves ~17%).",
    freeTierSummary: "Self-hosted MIT core free; Cloud starts at $35/mo",
    ossLicense: "MIT (core)",
    githubStars: ossMeta.strapi?.stars,
    tiers: [
      { name: "Starter", annualMonthly: 29, monthly: 35, maxApiK: 100, maxBwGb: 50 },
      { name: "Pro", annualMonthly: 75, monthly: 90, maxApiK: 1000, maxBwGb: 500 },
      { name: "Business", annualMonthly: 375, monthly: 450, maxApiK: 10000, maxBwGb: 1000 },
    ],
  },
  directus: {
    billingModel: "flat-tiered",
    priceLabel: "MSCL-1.0-GPL / Cloud $89–$588/mo",
    planName: "Core Cloud",
    pricingUrl: "https://directus.io/pricing",
    annualDiscountPct: 10,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Source license MSCL-1.0-GPL; Cloud Core $89/mo ann ($99 mo), Team $588/mo ann ($698 mo).",
    freeTierSummary: "Free Open Innovation Grant for qualifying teams",
    ossLicense: "MSCL-1.0-GPL",
    githubStars: ossMeta.directus?.stars,
    tiers: [
      { name: "Core", annualMonthly: 89, monthly: 99, maxSeats: 3 },
      { name: "Team", annualMonthly: 588, monthly: 698, maxSeats: 10 },
    ],
  },
  storyblok: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $99 Growth / $349 Growth+",
    planName: "Growth",
    pricingUrl: "https://www.storyblok.com/pricing",
    annualDiscountPct: 8,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Starter Free (1-2 seats, 100k API); Growth $99/mo (5 seats, 1M API, 400GB BW); Growth Plus $349/mo.",
    freeTierSummary: "Starter: 1-2 seats, 100k API, 100 GB traffic, 2 locales",
    tiers: [
      { name: "Starter", annualMonthly: 0, monthly: 0, maxSeats: 2, maxApiK: 100, maxBwGb: 100, maxLocales: 2 },
      { name: "Growth", annualMonthly: 91, monthly: 99, maxSeats: 5, maxApiK: 1000, maxBwGb: 400, maxLocales: 2 },
      { name: "Growth Plus", annualMonthly: 320, monthly: 349, maxSeats: 15, maxApiK: 5000, maxBwGb: 1000 },
    ],
  },
  hygraph: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $199/mo Growth / Custom",
    planName: "Growth",
    pricingUrl: "https://hygraph.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Hobby $0 (3 seats, 2 locales); Growth from $199/mo (10 seats, 3 locales).",
    freeTierSummary: "Hobby: 3 seats, 2 locales, 10 components",
    tiers: [
      { name: "Hobby", annualMonthly: 0, monthly: 0, maxSeats: 3, maxLocales: 2 },
      { name: "Growth", annualMonthly: 199, monthly: 199, maxSeats: 10, maxLocales: 3 },
    ],
  },
  prismic: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $10–$675/mo per repo",
    planName: "Small",
    pricingUrl: "https://prismic.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Annual-billed per repo. Starter $10 (3u), Small $25 (7u), Medium $150 (25u, 5M API, 1TB), Platinum $675 (10M API).",
    freeTierSummary: "Free: 1 user, 4M API/mo, 100 GB CDN, 2 locales",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 1, maxApiK: 4000, maxBwGb: 100, maxLocales: 2 },
      { name: "Starter", annualMonthly: 10, monthly: 10, maxSeats: 3, maxApiK: 4000, maxBwGb: 100, maxLocales: 3, overage: { perGbBw: 0.3 } },
      { name: "Small", annualMonthly: 25, monthly: 25, maxSeats: 7, maxApiK: 4000, maxBwGb: 100, maxLocales: 4, overage: { perGbBw: 0.3 } },
      { name: "Medium", annualMonthly: 150, monthly: 150, maxSeats: 25, maxApiK: 5000, maxBwGb: 1000, maxLocales: 5, overage: { perGbBw: 0.3 } },
      { name: "Platinum", annualMonthly: 675, monthly: 675, maxApiK: 10000, maxBwGb: 1000, overage: { perGbBw: 0.25 } },
    ],
  },
  "builder-io": {
    billingModel: "seat-usage",
    priceLabel: "Free / $24–$40/user/mo",
    planName: "Pro",
    pricingUrl: "https://www.builder.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Pro $24/user/mo (up to 5 seats); Enterprise tier listed $40/user/mo (up to 20 seats).",
    freeTierSummary: "Free: 1 user (up to 5), 60 credits/mo",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 1 },
      { name: "Pro", annualMonthly: 24, monthly: 24, perSeat: true, maxSeats: 5 },
      { name: "Team", annualMonthly: 40, monthly: 40, perSeat: true, maxSeats: 20 },
    ],
  },
  buttercms: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $71–$359/mo",
    planName: "Basic",
    pricingUrl: "https://buttercms.com/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free (50k API, 100GB BW); Basic $71 (100k API, 250GB); Advanced $224; Business $359 (1M API, 1TB, 3 locales).",
    freeTierSummary: "Free: 50K API, 100 GB BW, 50 posts",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxApiK: 50, maxBwGb: 100, maxRecords: 100 },
      { name: "Basic", annualMonthly: 71, monthly: 71, maxApiK: 100, maxBwGb: 250, maxRecords: 200 },
      { name: "Advanced", annualMonthly: 224, monthly: 224, maxApiK: 500, maxBwGb: 500, maxRecords: 1000 },
      { name: "Business", annualMonthly: 359, monthly: 359, maxApiK: 1000, maxBwGb: 1000, maxLocales: 3 },
    ],
  },
  cosmic: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $99–$499/mo",
    planName: "Builder",
    pricingUrl: "https://www.cosmicjs.com/pricing",
    annualDiscountPct: 10,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Builder $99/mo ($1,069/yr, 3u, 5k obj), Team $299 ($3,229/yr, 5u, 20k), Business $499 ($5,389/yr, 10u, 50k).",
    freeTierSummary: "Free: 2 seats, 1 bucket, 1,000 objects",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 2, maxRecords: 1000 },
      { name: "Builder", annualMonthly: 89, monthly: 99, maxSeats: 3, maxRecords: 5000 },
      { name: "Team", annualMonthly: 269, monthly: 299, maxSeats: 5, maxRecords: 20000 },
      { name: "Business", annualMonthly: 449, monthly: 499, maxSeats: 10, maxRecords: 50000 },
    ],
  },
  cloudcannon: {
    billingModel: "flat-tiered",
    priceLabel: "$49 Standard / $300 Team /mo",
    planName: "Standard",
    pricingUrl: "https://cloudcannon.com/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Annual USD pricing: Standard $49/mo (3 users, Git sync); Team $300/mo (15 users, branching).",
    freeTierSummary: "21-day free trial",
    tiers: [
      { name: "Standard", annualMonthly: 49, monthly: 49, maxSeats: 3 },
      { name: "Team", annualMonthly: 300, monthly: 300, maxSeats: 15 },
    ],
  },
  ghost: {
    billingModel: "flat-tiered",
    priceLabel: "OSS MIT / Pro $15–$199/mo",
    planName: "Publisher",
    pricingUrl: "https://ghost.org/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Self-hosted MIT free; Ghost(Pro) billed yearly: Starter $15 (1k members), Publisher $29 (3 staff), Business $199 (15 staff).",
    freeTierSummary: "Self-hosted MIT edition is free",
    ossLicense: "MIT",
    githubStars: ossMeta.ghost?.stars,
    tiers: [
      { name: "Starter", annualMonthly: 15, monthly: 15, maxSeats: 1 },
      { name: "Publisher", annualMonthly: 29, monthly: 29, maxSeats: 3 },
      { name: "Business", annualMonthly: 199, monthly: 199, maxSeats: 15 },
    ],
  },
  "webflow-cms": {
    billingModel: "flat-tiered",
    priceLabel: "$25/mo CMS (annual)",
    planName: "CMS",
    pricingUrl: "https://webflow.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Webflow CMS site plan starts at $25/mo billed yearly with 50 GB bandwidth (higher traffic add-ons scale separately).",
    freeTierSummary: "Starter workspace free without custom domain",
    tiers: [
      { name: "CMS 50GB", annualMonthly: 25, monthly: 25, maxBwGb: 50, maxRecords: 2000 },
    ],
  },
  "framer-cms": {
    billingModel: "flat-tiered",
    priceLabel: "Free / $10 Basic / $30 Pro /mo",
    planName: "Pro",
    pricingUrl: "https://www.framer.com/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Basic $10/mo yearly (2 collections, 50 GB BW); Pro $30/mo yearly. Localization sold as add-on.",
    freeTierSummary: "Free: Framer subdomain, 5 GB bandwidth",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxBwGb: 5 },
      { name: "Basic", annualMonthly: 10, monthly: 10, maxBwGb: 50 },
      { name: "Pro", annualMonthly: 30, monthly: 30, maxBwGb: 200 },
    ],
  },
  plasmic: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $39–$399/mo",
    planName: "Starter",
    pricingUrl: "https://www.plasmic.app/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Annual billing: Free (3 seats), Starter $39/mo (3 seats), Pro $103/mo, Enterprise $399/mo.",
    freeTierSummary: "Free: 3 collaborators, unlimited projects",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 3 },
      { name: "Starter", annualMonthly: 39, monthly: 39, maxSeats: 3 },
      { name: "Pro", annualMonthly: 103, monthly: 103, maxSeats: 10 },
      { name: "Scale", annualMonthly: 399, monthly: 399, maxSeats: 30 },
    ],
  },
  tinacms: {
    billingModel: "flat-tiered",
    priceLabel: "OSS Apache-2.0 / Cloud $24–$249/mo",
    planName: "Team",
    pricingUrl: "https://tina.io/pricing/",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. OSS Apache-2.0 free; Team $24/project/mo ann ($290/yr, 3u + $90/yr/seat up to 10, 500GB BW); Business $249/mo ann ($2,990/yr).",
    freeTierSummary: "Cloud Free: 2 users, 100 GB bandwidth",
    ossLicense: "Apache-2.0",
    githubStars: ossMeta.tinacms?.stars,
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 2, maxBwGb: 100 },
      { name: "Team", annualMonthly: 24, monthly: 29, maxSeats: 10, includedSeats: 3, extraSeatMonthly: 7.5, maxBwGb: 500 },
      { name: "Business", annualMonthly: 249, monthly: 299, maxSeats: 25, maxBwGb: 1000 },
    ],
  },
  siteleaf: {
    billingModel: "flat-tiered",
    priceLabel: "$7–$299/mo",
    planName: "Team",
    pricingUrl: "https://www.siteleaf.com/plans/",
    annualDiscountPct: 19,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Personal $7/mo ann ($9 mo), Team $29 ann ($36 mo), Business $89 ann ($108 mo), Enterprise from $299/mo.",
    freeTierSummary: "Developer sandbox free",
    tiers: [
      { name: "Personal", annualMonthly: 7, monthly: 9, maxSeats: 1 },
      { name: "Team", annualMonthly: 29, monthly: 36, maxSeats: 5 },
      { name: "Business", annualMonthly: 89, monthly: 108, maxSeats: 15 },
      { name: "Enterprise", annualMonthly: 299, monthly: 299 },
    ],
  },
  spinal: {
    billingModel: "flat-tiered",
    priceLabel: "$39/mo Pro",
    planName: "Pro",
    pricingUrl: "https://spinalcms.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Pro $39/mo includes 1,000 entries, 10 collections, and 5 team members.",
    freeTierSummary: "Free trial available",
    tiers: [
      { name: "Pro", annualMonthly: 39, monthly: 39, maxSeats: 5, maxRecords: 1000 },
    ],
  },
  caisy: {
    billingModel: "flat-tiered",
    priceLabel: "$49/mo base + clear overages",
    planName: "Growth",
    pricingUrl: "https://caisy.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. $49/mo incl. 12 seats, 4 locales, 20k entries, 500GB BW, 10M API. Overages: +$10/seat, +$20/10k entries, +$15/locale, +$60/1TB BW.",
    freeTierSummary: "30-day $0 trial",
    tiers: [
      {
        name: "Growth",
        annualMonthly: 49,
        monthly: 49,
        includedSeats: 12,
        extraSeatMonthly: 10,
        maxRecords: 20000,
        maxApiK: 10000,
        maxBwGb: 500,
        maxLocales: 4,
        overage: { per10kRecords: 20, perLocale: 15, perGbBw: 0.06 },
      },
    ],
  },
  "wisp-cms": {
    billingModel: "seat-usage",
    priceLabel: "Free / $16/user/mo Pro",
    planName: "Pro",
    pricingUrl: "https://www.wisp.blog/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free forever with attribution; Pro $16/user/mo removes attribution.",
    freeTierSummary: "Free: unlimited blogs/posts with attribution",
    tiers: [
      { name: "Pro", annualMonthly: 16, monthly: 16, perSeat: true },
    ],
  },
  dropinblog: {
    billingModel: "flat-tiered",
    priceLabel: "$49–$999/mo",
    planName: "Team",
    pricingUrl: "https://dropinblog.com/pricing/",
    annualDiscountPct: 20,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Solo $49/mo ann ($99 mo, 1u), Team $159 ann ($199 mo, 5u), Business $399 ann ($499 mo), top tier $999/mo.",
    freeTierSummary: "7-day free trial",
    tiers: [
      { name: "Solo", annualMonthly: 49, monthly: 99, maxSeats: 1 },
      { name: "Team", annualMonthly: 159, monthly: 199, maxSeats: 5 },
      { name: "Business", annualMonthly: 399, monthly: 499, maxSeats: 20 },
      { name: "Scale", annualMonthly: 999, monthly: 999 },
    ],
  },
  basehub: {
    billingModel: "seat-usage",
    priceLabel: "$15/user/mo Team",
    planName: "Team",
    pricingUrl: "https://basehub.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Team $15/user/mo billed monthly includes unlimited blocks, 500k API requests, 500 GB storage.",
    freeTierSummary: "Personal free tier available",
    tiers: [
      { name: "Team", annualMonthly: 15, monthly: 15, perSeat: true, maxApiK: 500, maxBwGb: 500 },
    ],
  },
  contento: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $40/mo Pro (+$9/seat)",
    planName: "Pro",
    pricingUrl: "https://www.contento.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Community $0 (5 seats, 5k records); Pro $40/mo ($480/yr, 10 seats + $9/mo/seat, 10k records).",
    freeTierSummary: "Community: 5 seats, 5k content records",
    tiers: [
      { name: "Community", annualMonthly: 0, monthly: 0, maxSeats: 5, maxRecords: 5000 },
      { name: "Pro", annualMonthly: 40, monthly: 40, includedSeats: 10, extraSeatMonthly: 9, maxRecords: 10000 },
    ],
  },
  bcms: {
    billingModel: "flat-tiered",
    priceLabel: "Free / $66 Pro / $166 Scale /mo",
    planName: "Pro",
    pricingUrl: "https://thebcms.com/pricing",
    annualDiscountPct: 16,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Unlimited seats & locales: Free (100 entries, 10GB), Pro $66/mo ann ($79 mo, 5k entries, 250GB), Scale $166 ann ($199 mo, 50k entries, 1TB).",
    freeTierSummary: "Free: unlimited seats/locales, 100 entries, 10 GB BW",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxRecords: 100, maxBwGb: 10 },
      { name: "Pro", annualMonthly: 66, monthly: 79, maxRecords: 5000, maxBwGb: 250 },
      { name: "Scale", annualMonthly: 166, monthly: 199, maxRecords: 50000, maxBwGb: 1000 },
    ],
  },
  "write-as": {
    billingModel: "flat-tiered",
    priceLabel: "Free / $6 Pro / $25 Team /mo",
    planName: "Team",
    pricingUrl: "https://write.as/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Pro starts at $6/mo (3 blogs); Team starts at $25/mo for multi-user publishing.",
    freeTierSummary: "Free single-blog tier",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 1 },
      { name: "Pro", annualMonthly: 6, monthly: 6, maxSeats: 1 },
      { name: "Team", annualMonthly: 25, monthly: 25, maxSeats: 10 },
    ],
  },
  webstudio: {
    billingModel: "flat-tiered",
    priceLabel: "OSS AGPL-3.0 / Pro $15/mo",
    planName: "Pro",
    pricingUrl: "https://webstudio.is/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Self-hosted AGPL-3.0; Cloud Pro $15/mo billed yearly (unlimited sites, 100k page views).",
    freeTierSummary: "Self-hosted AGPL-3.0 free",
    ossLicense: "AGPL-3.0",
    githubStars: ossMeta.webstudio?.stars,
    tiers: [
      { name: "Pro", annualMonthly: 15, monthly: 15 },
    ],
  },
  baserow: {
    billingModel: "seat-usage",
    priceLabel: "OSS MIT / Cloud $10/user/mo",
    planName: "Premium",
    pricingUrl: "https://baserow.io/pricing",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free (3k rows); Premium $10/user/mo ann ($12 mo, 50k rows, 20 GB).",
    freeTierSummary: "Free: 3,000 rows, 2 GB storage",
    ossLicense: "MIT (core)",
    githubStars: ossMeta.baserow?.stars,
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxRecords: 3000 },
      { name: "Premium", annualMonthly: 10, monthly: 12, perSeat: true, maxRecords: 50000 },
    ],
  },
  nocodb: {
    billingModel: "seat-usage",
    priceLabel: "Free / $12/seat/mo (cap $108)",
    planName: "Plus",
    pricingUrl: "https://nocodb.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free (3 editors, 1k records); Plus $12/seat/mo yearly capped at $108/mo unlimited seats (50k records).",
    freeTierSummary: "Free: 3 editor seats, 1,000 records",
    ossLicense: "Sustainable Use",
    githubStars: ossMeta.nocodb?.stars,
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 3, maxRecords: 1000 },
      { name: "Plus", annualMonthly: 12, monthly: 15, perSeat: true, monthlyCapUsd: 108, maxRecords: 50000 },
    ],
  },
  teable: {
    billingModel: "seat-usage",
    priceLabel: "Free / $13 Pro / $20 Business /seat",
    planName: "Pro",
    pricingUrl: "https://teable.io/pricing",
    annualDiscountPct: 44,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Pro $13/seat/mo ann ($24 mo, 250k rows); Business $20/seat/mo ann ($36 mo).",
    freeTierSummary: "Free: 1,000 rows, 1 GB attachments",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxRecords: 1000 },
      { name: "Pro", annualMonthly: 13, monthly: 24, perSeat: true, maxRecords: 250000 },
      { name: "Business", annualMonthly: 20, monthly: 36, perSeat: true },
    ],
  },
  "zesty-io": {
    billingModel: "flat-tiered",
    priceLabel: "Free / $475 Start Up / $3,500 Ent",
    planName: "Start Up",
    pricingUrl: "https://www.zesty.io/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free (1u + $9/mo up to 5u, 5GB BW, 3k API); Start Up $475/mo (3-15u, 100GB BW, 10k API); Enterprise $3,500/mo.",
    freeTierSummary: "Free: 1 user, 5 GB BW, 3,000 API calls",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, includedSeats: 1, extraSeatMonthly: 9, maxSeats: 5, maxBwGb: 5, maxApiK: 3 },
      { name: "Start Up", annualMonthly: 475, monthly: 475, maxSeats: 15, maxBwGb: 100, maxApiK: 10 },
      { name: "Enterprise", annualMonthly: 3500, monthly: 3500 },
    ],
  },
  "agility-cms": {
    billingModel: "flat-tiered",
    priceLabel: "$1,425 Starter / $2,850 Pro /mo",
    planName: "Starter",
    pricingUrl: "https://agilitycms.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Annual billing: Starter $1,425/mo (10 users, 50k entries, 1 TB); Pro $2,850/mo (25-50 users, 250k entries, 5 TB).",
    freeTierSummary: "Demo / trial required",
    tiers: [
      { name: "Starter", annualMonthly: 1425, monthly: 1425, maxSeats: 10, maxRecords: 50000 },
      { name: "Pro", annualMonthly: 2850, monthly: 2850, maxSeats: 50, maxRecords: 250000 },
    ],
  },
  "craft-cms": {
    billingModel: "flat-tiered",
    priceLabel: "$279 Team / $399 Pro (+$99/yr)",
    planName: "Pro License",
    pricingUrl: "https://craftcms.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Self-hosted license: Team $279 yr 1 (up to 5 seats) + $99/yr updates; Pro $399 yr 1 + $99/yr updates.",
    freeTierSummary: "Solo license free for single user",
    annualLicenseUsd: 279,
    renewalUsd: 99,
    tiers: [
      { name: "Team License", annualMonthly: 23.25, monthly: 23.25, maxSeats: 5 },
      { name: "Pro License", annualMonthly: 33.25, monthly: 33.25 },
    ],
  },
  statamic: {
    billingModel: "flat-tiered",
    priceLabel: "Free Core / $349 Pro (+$99/yr)",
    planName: "Pro License",
    pricingUrl: "https://statamic.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Single-site Pro $349 USD yr 1 (unlimited users, headless API, multi-site) + $99/yr renewals.",
    freeTierSummary: "Free while in development / Core tier",
    annualLicenseUsd: 349,
    renewalUsd: 99,
    tiers: [
      { name: "Pro License", annualMonthly: 29.08, monthly: 29.08 },
    ],
  },
};

// Verified OSS self-hosted licenses (checked via GitHub API + raw LICENSE headers)
const VERIFIED_OSS = {
  payload: "MIT",
  wagtail: "BSD-3-Clause",
  "decap-cms": "MIT",
  grav: "MIT",
  keystonejs: "MIT",
  "orchard-core": "BSD-3-Clause",
  "umbraco-cms": "MIT",
  puck: "MIT",
  "filament-cms": "MIT",
  "django-cms": "MIT",
  webiny: "MIT (core)",
  zola: "EUPL-1.2",
  joomla: "GPL-2.0",
  sulu: "MIT",
  "pages-cms": "MIT",
  "sveltia-cms": "MIT",
  cockpit: "MIT",
  "bolt-cms": "MIT",
  twill: "Apache-2.0",
};

const EUR_OR_QUOTE_NOTES = {
  datocms: "Published in EUR (€149/mo annual or €199/mo monthly Professional); contact vendor for USD quote.",
  prepr: "Published in EUR (€299/mo base); contact vendor for USD quote.",
  squidex: "Published in EUR (€19–€500/mo); self-hosted edition available.",
};

const selected = [];
const credits = [];
for (const item of live) {
  const logoFile = path.join(logoDir, `${item.slug}.webp`);
  const prevFile = path.join(prevDir, `${item.slug}.webp`);
  const hasLogo = fs.existsSync(logoFile) && fs.statSync(logoFile).size > 120;
  const hasPrev = fs.existsSync(prevFile) && fs.statSync(prevFile).size > 1000;
  if (!hasLogo || !hasPrev) {
    // Clean orphaned preview/logo so public stays tight
    if (fs.existsSync(logoFile)) fs.unlinkSync(logoFile);
    if (fs.existsSync(prevFile)) fs.unlinkSync(prevFile);
    continue;
  }

  let pricing;
  if (COMMERCIAL[item.slug]) {
    pricing = COMMERCIAL[item.slug];
  } else if (VERIFIED_OSS[item.slug] && ossMeta[item.slug]?.stars) {
    const om = ossMeta[item.slug];
    pricing = {
      billingModel: "self-hosted-oss",
      priceLabel: `Self-hosted ($0 ${VERIFIED_OSS[item.slug]})`,
      planName: VERIFIED_OSS[item.slug],
      pricingUrl: `https://github.com/${om.repo}`,
      annualDiscountPct: 0,
      hasPublishedMonthly: false,
      note: `Open-source ${om.repo} (${om.stars.toLocaleString("en-US")} GitHub stars, updated ${om.pushedAt}). Excludes hosting.`,
      freeTierSummary: "Self-hosted license free",
      ossLicense: VERIFIED_OSS[item.slug],
      githubStars: om.stars,
    };
  } else {
    pricing = {
      billingModel: "enterprise-quote",
      priceLabel: EUR_OR_QUOTE_NOTES[item.slug] ? "EUR / Quote" : "Custom quote",
      planName: "Custom",
      pricingUrl: item.pricingUrl || item.website,
      annualDiscountPct: 0,
      hasPublishedMonthly: false,
      note: EUR_OR_QUOTE_NOTES[item.slug] || "Verify current licensing and volume pricing directly with vendor.",
      freeTierSummary: "Check vendor site",
    };
  }

  selected.push({
    slug: item.slug,
    name: item.name,
    categoryKey: item.categoryKey,
    website: item.website,
    summary: cleanSummary(item.desc || item.title, item.name),
    pricing,
  });

  credits.push({
    slug: item.slug,
    name: item.name,
    source: item.website,
    logo: "Official favicon / Google S2 128px PNG converted to WebP",
    preview: "Live homepage screenshot captured 2026-12-20",
  });
}

// Sort: priced commercial first, then OSS by stars, then quote alpha
selected.sort((a, b) => {
  const rank = (x) =>
    x.pricing.tiers?.length ? 0 : x.pricing.billingModel === "self-hosted-oss" ? 1 : 2;
  const dr = rank(a) - rank(b);
  if (dr !== 0) return dr;
  if (a.pricing.billingModel === "self-hosted-oss") {
    return (b.pricing.githubStars || 0) - (a.pricing.githubStars || 0);
  }
  return a.name.localeCompare(b.name);
});

const compacted = selected.map((it) => {
  const pr = { ...it.pricing };
  if (pr.annualDiscountPct === 0) delete pr.annualDiscountPct;
  if (pr.hasPublishedMonthly === false) delete pr.hasPublishedMonthly;
  if (pr.planName === "Custom") delete pr.planName;
  if (pr.freeTierSummary === "Check vendor site") delete pr.freeTierSummary;
  if (pr.priceLabel === "Custom quote") delete pr.priceLabel;
  if (pr.note === "Verify current licensing and volume pricing directly with vendor.") delete pr.note;
  if (pr.billingModel === "enterprise-quote" && pr.pricingUrl === it.website) delete pr.pricingUrl;
  if (pr.billingModel === "self-hosted-oss" && pr.freeTierSummary === "Self-hosted license free") delete pr.freeTierSummary;
  return { ...it, pricing: pr };
});
fs.writeFileSync("/root/projects/press-gannet-dir/src/data/catalog.json", JSON.stringify(compacted));
fs.writeFileSync("/root/projects/press-gannet-dir/src/data/media-credits.json", JSON.stringify(credits, null, 2));

const bytes = fs.statSync("/root/projects/press-gannet-dir/src/data/catalog.json").size;
const comm = selected.filter((x) => x.pricing.tiers?.length).length;
const oss = selected.filter((x) => x.pricing.billingModel === "self-hosted-oss").length;
console.log(`catalog.json: total=${selected.length}, commercial=${comm}, oss=${oss}, priced=${comm + oss}, bytes=${bytes} (${(bytes / 1024).toFixed(1)} KiB)`);

import { items } from "../lib/catalog";

export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  angle: string;
  angleZh: string;
}

export interface BudgetScenario {
  slug: string;
  seats: number;
  records: number;
  apiCallsK: number;
  bandwidthGb: number;
  locales: number;
  cycle: "annual" | "monthly";
  a: string;
  b: string;
  title: string;
  titleZh: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  titleZh: string;
  summary: string;
  summaryZh: string;
  updatedAt: string;
  readMin: number;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "contentful-vs-sanity", a: "contentful", b: "sanity", angle: "Flat Lite jump vs per-seat scaling", angleZh: "固定月费跳档 vs 按席位计费" },
  { slug: "contentful-vs-storyblok", a: "contentful", b: "storyblok", angle: "API-first platform vs visual editor tiers", angleZh: "接口优先平台 vs 可视化编辑档位" },
  { slug: "contentful-vs-hygraph", a: "contentful", b: "hygraph", angle: "Lite $300 cap vs Growth $199 locale limits", angleZh: "Lite 300 美元档 vs Growth 199 美元语种限制" },
  { slug: "contentful-vs-strapi", a: "contentful", b: "strapi", angle: "Managed Lite vs MIT core & Cloud", angleZh: "托管 Lite 方案 vs MIT 开源与云托管" },
  { slug: "sanity-vs-strapi", a: "sanity", b: "strapi", angle: "Per-seat hosted vs flat Cloud & OSS", angleZh: "按席位托管 vs 固定云端与开源自建" },
  { slug: "sanity-vs-storyblok", a: "sanity", b: "storyblok", angle: "Seat-based Growth vs traffic-capped tiers", angleZh: "按席位扩展 vs 流量与语种封顶档位" },
  { slug: "sanity-vs-prismic", a: "sanity", b: "prismic", angle: "Seat billing vs per-repo annual plans", angleZh: "按席位订阅 vs 按仓库年付" },
  { slug: "sanity-vs-payload", a: "sanity", b: "payload", angle: "Managed real-time DB vs MIT self-hosted", angleZh: "托管实时库 vs MIT 开源自建" },
  { slug: "strapi-vs-directus", a: "strapi", b: "directus", angle: "MIT core vs MSCL-1.0-GPL & Cloud tiers", angleZh: "MIT 核心 vs MSCL-1.0-GPL 与云端档位" },
  { slug: "strapi-vs-payload", a: "strapi", b: "payload", angle: "Node Cloud hosting vs code-first MIT", angleZh: "Node 云端托管 vs 代码优先开源方案" },
  { slug: "storyblok-vs-prismic", a: "storyblok", b: "prismic", angle: "Visual marketing tiers vs CDN overage rules", angleZh: "可视化营销档位 vs 带宽超额计费规则" },
  { slug: "storyblok-vs-hygraph", a: "storyblok", b: "hygraph", angle: "400GB traffic Growth vs GraphQL locales", angleZh: "400GB 流量档 vs GraphQL 多语种档" },
  { slug: "storyblok-vs-buttercms", a: "storyblok", b: "buttercms", angle: "Space pricing vs API & post caps", angleZh: "空间订阅制 vs 接口调用与文章限额" },
  { slug: "hygraph-vs-caisy", a: "hygraph", b: "caisy", angle: "$199 Growth vs $49 base with clear overages", angleZh: "199 美元档 vs 49 美元含公开超额单价" },
  { slug: "prismic-vs-buttercms", a: "prismic", b: "buttercms", angle: "4M-10M API repos vs 50k-1M API tiers", angleZh: "400 万至 1,000 万调用 vs 5 万至 100 万调用" },
  { slug: "builder-io-vs-plasmic", a: "builder-io", b: "plasmic", angle: "Per-user visual editor vs flat team plans", angleZh: "按席位可视化编辑 vs 固定团队月费" },
  { slug: "webflow-cms-vs-framer-cms", a: "webflow-cms", b: "framer-cms", angle: "50GB CMS site vs collection-based tiers", angleZh: "50GB 内容站档 vs 按集合数分档" },
  { slug: "cloudcannon-vs-tinacms", a: "cloudcannon", b: "tinacms", angle: "Git visual editor vs Apache-2.0 Cloud", angleZh: "Git 可视化编辑 vs Apache-2.0 云方案" },
  { slug: "ghost-vs-write-as", a: "ghost", b: "write-as", angle: "Full publication CMS vs minimalist publishing", angleZh: "完整出版系统 vs 轻量写作托管" },
  { slug: "cosmic-vs-bcms", a: "cosmic", b: "bcms", angle: "Object & seat caps vs unlimited seats/locales", angleZh: "按对象与席位限制 vs 不限席位与语种" },
  { slug: "contento-vs-caisy", a: "contento", b: "caisy", angle: "Record-focused Pro vs multi-locale overages", angleZh: "按记录数专业版 vs 多语种弹性超额" },
  { slug: "baserow-vs-nocodb", a: "baserow", b: "nocodb", angle: "$10/seat vs $12/seat capped at $108/mo", angleZh: "10 美元每席位 vs 12 美元每席位封顶 108 美元" },
  { slug: "nocodb-vs-teable", a: "nocodb", b: "teable", angle: "$108 unlimited cap vs 250k row Pro", angleZh: "108 美元不限席位 vs 25 万行专业版" },
  { slug: "craft-cms-vs-statamic", a: "craft-cms", b: "statamic", angle: "$279-$399 license vs $349 flat-file Pro", angleZh: "279–399 美元许可 vs 349 美元平面文件许可" },
  { slug: "directus-vs-keystonejs", a: "directus", b: "keystonejs", angle: "MSCL-1.0-GPL & Cloud vs MIT Node backend", angleZh: "MSCL-1.0-GPL 与云托管 vs MIT 自建后端" },
  { slug: "wagtail-vs-django-cms", a: "wagtail", b: "django-cms", angle: "BSD-3-Clause Python vs MIT Python CMS", angleZh: "BSD-3-Clause Python 方案 vs MIT 开源方案" },
  { slug: "decap-cms-vs-sveltia-cms", a: "decap-cms", b: "sveltia-cms", angle: "Established Git CMS vs lightweight successor", angleZh: "成熟 Git 内容工具 vs 轻量现代化替代" },
  { slug: "zesty-io-vs-agility-cms", a: "zesty-io", b: "agility-cms", angle: "$475 Start Up vs $1,425 Starter annual", angleZh: "475 美元入门档 vs 1,425 美元企业年付" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "3-seats-2k-records-prismic-vs-sanity", seats: 3, records: 2000, apiCallsK: 200, bandwidthGb: 80, locales: 2, cycle: "annual", a: "prismic", b: "sanity", title: "3 seats · 2k records · 200k API", titleZh: "3 席位 · 2 千条记录 · 20 万调用" },
  { slug: "5-seats-10k-records-sanity-vs-strapi", seats: 5, records: 10000, apiCallsK: 500, bandwidthGb: 100, locales: 2, cycle: "annual", a: "sanity", b: "strapi", title: "5 seats · 10k records · 500k API", titleZh: "5 席位 · 1 万条记录 · 50 万调用" },
  { slug: "5-seats-500k-api-contentful-vs-storyblok", seats: 5, records: 5000, apiCallsK: 500, bandwidthGb: 100, locales: 2, cycle: "annual", a: "contentful", b: "storyblok", title: "5 seats · 500k API · 100 GB", titleZh: "5 席位 · 50 万调用 · 100 GB" },
  { slug: "10-seats-1m-api-sanity-vs-caisy", seats: 10, records: 15000, apiCallsK: 1000, bandwidthGb: 400, locales: 4, cycle: "annual", a: "sanity", b: "caisy", title: "10 seats · 1M API · 4 locales", titleZh: "10 席位 · 100 万调用 · 4 语种" },
  { slug: "8-seats-3-locales-hygraph-vs-contentful", seats: 8, records: 8000, apiCallsK: 800, bandwidthGb: 100, locales: 3, cycle: "annual", a: "hygraph", b: "contentful", title: "8 seats · 3 locales · 800k API", titleZh: "8 席位 · 3 语种 · 80 万调用" },
  { slug: "12-seats-4-locales-caisy-vs-bcms", seats: 12, records: 20000, apiCallsK: 2000, bandwidthGb: 500, locales: 4, cycle: "annual", a: "caisy", b: "bcms", title: "12 seats · 20k records · 500 GB", titleZh: "12 席位 · 2 万条记录 · 500 GB" },
  { slug: "15-seats-5m-api-storyblok-vs-prismic", seats: 15, records: 20000, apiCallsK: 5000, bandwidthGb: 900, locales: 5, cycle: "annual", a: "storyblok", b: "prismic", title: "15 seats · 5M API · 5 locales", titleZh: "15 席位 · 500 万调用 · 5 语种" },
  { slug: "4-seats-250k-bw-strapi-vs-buttercms", seats: 4, records: 1000, apiCallsK: 400, bandwidthGb: 250, locales: 2, cycle: "annual", a: "strapi", b: "buttercms", title: "4 seats · 400k API · 250 GB", titleZh: "4 席位 · 40 万调用 · 250 GB" },
  { slug: "3-seats-50gb-webflow-vs-framer", seats: 3, records: 1000, apiCallsK: 100, bandwidthGb: 50, locales: 1, cycle: "annual", a: "webflow-cms", b: "framer-cms", title: "3 seats · 50 GB · single locale", titleZh: "3 席位 · 50 GB · 单语种" },
  { slug: "6-seats-400gb-tinacms-vs-cloudcannon", seats: 6, records: 3000, apiCallsK: 200, bandwidthGb: 400, locales: 2, cycle: "annual", a: "tinacms", b: "cloudcannon", title: "6 seats · 400 GB · Git workflow", titleZh: "6 席位 · 400 GB · Git 工作区" },
  { slug: "10-seats-25k-records-cosmic-vs-bcms", seats: 10, records: 25000, apiCallsK: 1000, bandwidthGb: 500, locales: 4, cycle: "annual", a: "cosmic", b: "bcms", title: "10 seats · 25k records · 500 GB", titleZh: "10 席位 · 2.5 万记录 · 500 GB" },
  { slug: "5-seats-10k-records-contento-vs-caisy", seats: 5, records: 10000, apiCallsK: 500, bandwidthGb: 200, locales: 2, cycle: "annual", a: "contento", b: "caisy", title: "5 seats · 10k records · 200 GB", titleZh: "5 席位 · 1 万条记录 · 200 GB" },
  { slug: "10-seats-monthly-directus-vs-strapi", seats: 10, records: 10000, apiCallsK: 1000, bandwidthGb: 500, locales: 2, cycle: "monthly", a: "directus", b: "strapi", title: "10 seats · monthly · 1M API", titleZh: "10 席位 · 按月付 · 100 万调用" },
  { slug: "15-seats-baserow-vs-nocodb", seats: 15, records: 40000, apiCallsK: 500, bandwidthGb: 100, locales: 2, cycle: "annual", a: "baserow", b: "nocodb", title: "15 seats · 40k rows · seat cap", titleZh: "15 席位 · 4 万行 · 封顶对比" },
  { slug: "20-seats-nocodb-vs-teable", seats: 20, records: 100000, apiCallsK: 500, bandwidthGb: 100, locales: 2, cycle: "annual", a: "nocodb", b: "teable", title: "20 seats · 100k rows · over cap", titleZh: "20 席位 · 10 万行 · 跨档测试" },
  { slug: "5-seats-builder-vs-plasmic", seats: 5, records: 5000, apiCallsK: 300, bandwidthGb: 100, locales: 2, cycle: "annual", a: "builder-io", b: "plasmic", title: "5 seats · visual editing team", titleZh: "5 席位 · 可视化编辑团队" },
  { slug: "10-seats-builder-vs-plasmic", seats: 10, records: 10000, apiCallsK: 500, bandwidthGb: 200, locales: 2, cycle: "annual", a: "builder-io", b: "plasmic", title: "10 seats · visual scaling jump", titleZh: "10 席位 · 可视化扩容跳档" },
  { slug: "3-seats-ghost-vs-siteleaf", seats: 3, records: 1000, apiCallsK: 100, bandwidthGb: 50, locales: 1, cycle: "annual", a: "ghost", b: "siteleaf", title: "3 seats · editorial publication", titleZh: "3 席位 · 资讯出版团队" },
  { slug: "12-seats-ghost-vs-dropinblog", seats: 12, records: 5000, apiCallsK: 500, bandwidthGb: 200, locales: 2, cycle: "annual", a: "ghost", b: "dropinblog", title: "12 seats · content marketing", titleZh: "12 席位 · 内容营销团队" },
  { slug: "5-seats-craft-vs-statamic", seats: 5, records: 10000, apiCallsK: 500, bandwidthGb: 100, locales: 4, cycle: "annual", a: "craft-cms", b: "statamic", title: "5 seats · self-hosted license", titleZh: "5 席位 · 自建商业许可" },
  { slug: "10-seats-agility-vs-zesty", seats: 10, records: 50000, apiCallsK: 1000, bandwidthGb: 500, locales: 4, cycle: "annual", a: "agility-cms", b: "zesty-io", title: "10 seats · 50k entries · enterprise", titleZh: "10 席位 · 5 万条记录 · 企业档" },
  { slug: "20-seats-8-locales-caisy-overage", seats: 20, records: 40000, apiCallsK: 5000, bandwidthGb: 1500, locales: 8, cycle: "annual", a: "caisy", b: "prismic", title: "20 seats · 8 locales · 1.5 TB BW", titleZh: "20 席位 · 8 语种 · 1.5 TB 带宽" },
  { slug: "8-seats-basehub-vs-wisp", seats: 8, records: 5000, apiCallsK: 400, bandwidthGb: 200, locales: 2, cycle: "monthly", a: "basehub", b: "wisp-cms", title: "8 seats · monthly · per-user CMS", titleZh: "8 席位 · 按月付 · 人头计费对比" },
  { slug: "2-seats-100k-api-strapi-vs-sanity", seats: 2, records: 1000, apiCallsK: 100, bandwidthGb: 50, locales: 2, cycle: "annual", a: "strapi", b: "sanity", title: "2 seats · 100k API · startup MVP", titleZh: "2 席位 · 10 万调用 · 早期项目" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "headless-cms-pricing-models-2026",
    title: "Headless CMS Pricing Models Explained (2026)",
    titleZh: "2026 无头 CMS 计费方式全解：席位、固定档与超额陷阱",
    summary: "Compare per-seat SaaS, flat repository tiers, metered API/CDN add-ons, and open-source self-hosted licensing before signing an annual contract.",
    summaryZh: "在签年付合同前，对比按席位、按仓库固定档位、接口与带宽超额加价以及开源自托管许可的真实账单差异。",
    updatedAt: "2026-12-20",
    readMin: 8,
  },
  {
    slug: "api-calls-bandwidth-locales-overage-math",
    title: "API Calls, Bandwidth & Locales: Real Overage Math",
    titleZh: "接口调用、流量带宽与多语种：真实超额账单怎么算",
    summary: "Walk through verified 2026 tier jumps across Contentful, Sanity, Storyblok, Prismic, Hygraph, and Caisy as traffic and locales expand.",
    summaryZh: "结合 Contentful、Sanity、Storyblok、Prismic、Hygraph 与 Caisy 的真实公开价格，拆解扩容时的跨档跳价。",
    updatedAt: "2026-12-20",
    readMin: 9,
  },
  {
    slug: "self-hosted-cms-strapi-directus-payload-tco",
    title: "Self-Hosted CMS TCO: Strapi, Directus & Payload",
    titleZh: "开源自托管 CMS 总成本：Strapi、Directus 与 Payload 对比",
    summary: "Separate $0 software licenses from real hosting, backup, upgrade, and SSO costs — including license terms like MIT vs MSCL-1.0-GPL.",
    summaryZh: "区分免费软件许可与真实的云主机、备份、升级及单点登录成本，同时核对 MIT 与 MSCL-1.0-GPL 等授权条款。",
    updatedAt: "2026-12-20",
    readMin: 8,
  },
  {
    slug: "headless-cms-rfp-migration-checklist",
    title: "Headless CMS RFP & Migration Checklist",
    titleZh: "无头 CMS 选型询价与迁移检查清单",
    summary: "Practical vendor questions covering data export, preview workflows, webhook limits, renewal caps, and rollback readiness.",
    summaryZh: "整理数据导出、预览协作、回调上限、续费涨幅封顶与回滚准备等采购询价必问问题。",
    updatedAt: "2026-12-20",
    readMin: 7,
  },
];

export const publicPaths: string[] = [
  "/",
  "/compare",
  ...COMPARE_PAIRS.map((p) => `/compare/${p.slug}`),
  "/budget",
  ...BUDGET_SCENARIOS.map((s) => `/budget/${s.slug}`),
  "/guides",
  ...GUIDES.map((g) => `/guides/${g.slug}`),
  "/pricing",
  "/export",
  "/submit",
  "/account",
  "/privacy",
  "/terms",
  "/refund",
  "/media-credits",
  ...items.map((it) => `/tools/${it.slug}`),
];

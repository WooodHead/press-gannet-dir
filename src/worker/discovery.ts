import { hasBlockedDiscoveryTerm } from "../lib/shared-kit/directory-core";

export interface DiscoveredCmsTool {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
  status: string;
}

const RELEVANT = /\b(cms|headless|content[\s-]?management|git[\s-]?based|content[\s-]?studio|strapi|directus|payload|sanity|wagtail|drupal|ghost|tinacms|decap|keystone)\b/i;
const EXCLUDE = /\b(medical|patient|hospital|clinic|doctor|dental|hipaa|crack|bypass|captcha|crypto|trading[\s-]?bot|polymarket|telegram[\s-]?bot|instagram[\s-]?bot|gambling|casino|porn|kanban|wekan)\b/i;

export async function recentDiscovered(db: D1Database): Promise<DiscoveredCmsTool[]> {
  const res = await db
    .prepare(
      `SELECT slug, name, website, topic, stars, source_updated_at AS sourceUpdatedAt, status
       FROM discovered_cms_tools
       WHERE status = 'auto_indexed'
       ORDER BY discovered_at DESC, stars DESC
       LIMIT 18`,
    )
    .all<DiscoveredCmsTool>()
    .catch(() => ({ results: [] }));
  return res.results ?? [];
}

export async function discoverOpenSourceCmsTools(db: D1Database): Promise<number> {
  const day = new Date().toISOString().slice(0, 10);
  const run = await db
    .prepare(`SELECT day, finished_at, attempts FROM discovery_runs WHERE day = ?`)
    .bind(day)
    .first<{ day: string; finished_at: number | null; attempts: number }>()
    .catch(() => null);
  if (run?.finished_at || (run?.attempts ?? 0) >= 3) return 0;

  await db
    .prepare(
      `INSERT INTO discovery_runs (day, started_at, attempts) VALUES (?, unixepoch(), 1)
       ON CONFLICT(day) DO UPDATE SET attempts = attempts + 1`,
    )
    .bind(day)
    .run()
    .catch(() => {});

  const queries = [
    "headless cms self-hosted stars:>500",
    "git-based cms open-source stars:>200",
  ];
  const collected: Array<{
    full_name?: string;
    name?: string;
    html_url?: string;
    description?: string;
    stargazers_count?: number;
    pushed_at?: string;
    archived?: boolean;
    fork?: boolean;
  }> = [];
  const seen = new Set<string>();
  for (const rawQ of queries) {
    const resp = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(rawQ)}&sort=stars&order=desc&per_page=10`,
      {
        headers: { "User-Agent": "PressGannet-Discovery/1.0", Accept: "application/vnd.github+json" },
      },
    );
    if (!resp.ok) continue;
    const data = (await resp.json().catch(() => null)) as { items?: typeof collected } | null;
    for (const item of data?.items ?? []) {
      if (item.full_name && !seen.has(item.full_name)) {
        seen.add(item.full_name);
        collected.push(item);
      }
    }
  }
  if (collected.length === 0) return 0;

  let saved = 0;
  for (const repo of collected) {
    if (repo.archived || repo.fork || !repo.html_url || !repo.full_name || !repo.name) continue;
    const desc = (repo.description ?? "").trim();
    const hay = `${repo.full_name} ${desc}`;
    if (!RELEVANT.test(hay) || EXCLUDE.test(hay) || hasBlockedDiscoveryTerm(hay)) continue;
    const slug = repo.full_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64);
    const updated = (repo.pushed_at ?? day).slice(0, 10);
    await db
      .prepare(
        `INSERT INTO discovered_cms_tools (slug, name, website, topic, stars, source_updated_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'auto_indexed')
         ON CONFLICT(slug) DO UPDATE SET stars = excluded.stars, source_updated_at = excluded.source_updated_at`,
      )
      .bind(slug, repo.name, repo.html_url, desc.slice(0, 140), repo.stargazers_count ?? 0, updated)
      .run()
      .catch(() => {});
    saved++;
  }

  await db
    .prepare(`UPDATE discovery_runs SET finished_at = unixepoch(), result_count = ? WHERE day = ?`)
    .bind(saved, day)
    .run()
    .catch(() => {});
  return saved;
}

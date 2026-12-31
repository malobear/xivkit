// Finds where to get help with each plugin (its Discord and GitHub issues) and how to support its
// author (Ko-fi, Patreon, GitHub Sponsors and so on), and writes them to
// directory/content/plugin-links.json. Run with `pnpm plugins:links` (part of `pnpm plugins`).
//
// Only links published in the plugin's own GitHub repo count: README.md and FUNDING.yml. When the
// README has no Discord, the repo owner's GitHub profile page is checked, then "ownerDiscords" in
// links-overrides.json, for invites found by hand elsewhere. (Ko-fi pages often have one in the bio,
// but Ko-fi refuses scripts, so those have to be added by hand.)
//   - Discord invites are looked up, so dead ones drop out and pages can name the server. Discord
//     blocks lookups for a day after too many, so an answer is reused for `INVITE_DAYS` days.
//   - Issues are linked only when the tracker is on and the repo isn't archived. GitHub turns away
//     more than a few hundred page checks at once, so the answers are kept in the output file and
//     each run checks new repos, then the ones checked longest ago.
//   - A donation link is used only when the account name matches the plugin's author or the repo's
//     owner. Forks often keep the original author's FUNDING.yml, and READMEs credit other people, so
//     anything else is printed as "unmatched" and left out until it is confirmed by hand.
// Corrections go in directory/content/links-overrides.json. If a check fails for a reason that isn't
// the link's fault (a timeout, rate limiting), the plugin keeps the links it had last time.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { splitAuthors } from "../directory/authors.mjs";

const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = file("../directory/content/plugin-links.json");
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const plugins = read(file("../directory/_data/plugins.json"));
const { plugins: previous = {}, issues: trackers = {}, invites: knownInvites = {} } = existsSync(OUT) ? read(OUT) : {};
const NEW_PER_RUN = 350, RECHECK_PER_RUN = 120, INVITE_DAYS = 6;
const today = new Date().toISOString().slice(0, 10);
const { hideOwners = [], confirmed = {}, ownerDiscords = {}, plugins: fixes = {} } = read(file("../directory/content/links-overrides.json"));
const UA = { "user-agent": "xivkit-plugin-directory" };
const FAILED = Symbol("failed");
const failures = new Map(); // "host: reason" -> how many pages couldn't be checked

const squash = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const lower = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]));
const hidden = new Set(hideOwners.map((o) => o.toLowerCase()));
const confirmedBy = lower(confirmed);
const discordBy = lower(ownerDiscords);

// Runs fn over items, a few at a time.
async function pool(items, size, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await fn(queue.shift()); }));
}
// The response, null when the page doesn't exist, or FAILED when we can't tell.
async function get(url, tries = 3) {
  let why = "";
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
      if (res.ok) return res;
      if (res.status === 404 || res.status === 410) return null;
      why = String(res.status);
      if (res.status === 429) {
        const wait = Number(res.headers.get("retry-after")) || 2;
        why = `429, asked to wait ${Math.ceil(wait)}s`;
        if (wait > 20) break;
        await new Promise((r) => setTimeout(r, wait * 1000 + 250));
      }
    } catch (e) { why = e.name; }
  }
  const key = `${new URL(url).host}: ${why}`;
  failures.set(key, (failures.get(key) || 0) + 1);
  return FAILED;
}
async function text(url) {
  const res = await get(url);
  if (res === null) return "";
  if (res === FAILED) return FAILED;
  try { return await res.text(); } catch { return FAILED; }
}

// ---------- reading links out of a repo ----------

const SITES = {
  "ko-fi": { name: "Ko-fi", url: (h) => `https://ko-fi.com/${h}` },
  patreon: { name: "Patreon", url: (h) => `https://www.patreon.com/${h}` },
  github: { name: "GitHub Sponsors", url: (h) => `https://github.com/sponsors/${h}` },
  buymeacoffee: { name: "Buy Me a Coffee", url: (h) => `https://buymeacoffee.com/${h}` },
  liberapay: { name: "Liberapay", url: (h) => `https://liberapay.com/${h}` },
};
const FUNDING_KEYS = { ko_fi: "ko-fi", patreon: "patreon", github: "github", buy_me_a_coffee: "buymeacoffee", liberapay: "liberapay" };
const README_LINKS = [
  ["ko-fi", /ko-fi\.com\/(?!img\/|s\/|post\/)([\w-]+)/gi],
  ["patreon", /patreon\.com\/(?:c\/|cw\/)?(?!bePatron|posts\/|user\b)([\w-]+)/gi],
  ["github", /github\.com\/sponsors\/([\w-]+)/gi],
  ["buymeacoffee", /buymeacoffee\.com\/([\w-]+)/gi],
  ["liberapay", /liberapay\.com\/([\w-]+)/gi],
];

function donations(readme, funding) {
  const found = [];
  for (const line of funding.split("\n")) {
    const m = line.replace(/\s#.*$/, "").match(/^\s*(\w+)\s*:\s*(.+?)\s*$/);
    if (!m || !FUNDING_KEYS[m[1]] || m[2].startsWith("#")) continue;
    for (const h of m[2].replace(/[[\]"']/g, "").split(",")) {
      // Some people put the whole address where the account name belongs.
      const handle = h.trim().replace(/\/+$/, "").split("/").pop();
      if (/^[\w-]+$/.test(handle)) found.push({ site: FUNDING_KEYS[m[1]], handle });
    }
  }
  for (const [site, re] of README_LINKS) for (const m of readme.matchAll(re)) found.push({ site, handle: m[1] });
  const seen = new Set();
  return found.filter((d) => { const k = `${d.site}/${d.handle}`.toLowerCase(); return !seen.has(k) && seen.add(k); });
}
const invites = (readme) => [...new Set([...readme.matchAll(/discord\.(?:gg|com\/invite)\/([\w-]+)/gi)].map((m) => m[1]))];

// ---------- fetching ----------

const repoOf = (p) => (String(p.repoUrl || "").match(/github\.com\/([^/#?]+\/[^/#?]+)/i) || [])[1]?.replace(/\.git$/, "") || "";
const repos = new Map(); // "owner/name" -> what its README, FUNDING.yml and issues page say
for (const p of plugins) if (repoOf(p)) repos.set(repoOf(p), null);

await pool(repos.keys(), 12, async (repo) => {
  const raw = `https://raw.githubusercontent.com/${repo}/HEAD/`;
  let [readme, funding] = await Promise.all([text(raw + "README.md"), text(raw + ".github/FUNDING.yml")]);
  if (readme === "") readme = await text(raw + "readme.md");
  if (funding === "") funding = await text(raw + "FUNDING.yml");
  repos.set(repo, { readme, funding });
});

// Whether a donation account belongs to this plugin's author or repo owner.
const isTheirs = (p, d) => {
  const owner = repoOf(p).split("/")[0].toLowerCase();
  const names = [owner, ...splitAuthors(p.author)].map(squash).filter((n) => n.length > 2);
  return names.includes(squash(d.handle)) || (confirmedBy[owner] || []).some((s) => s.toLowerCase() === `${d.site}/${d.handle}`.toLowerCase());
};
const daysSince = (date) => (Date.parse(today) - Date.parse(date || 0)) / 864e5;

// GitHub profile pages: <name>/<name> for people, <name>/.github/profile for organisations.
const profiles = new Map(); // owner -> invite codes, or FAILED
for (const [repo, r] of repos) if (r.readme !== FAILED && !invites(r.readme).length) profiles.set(repo.split("/")[0].toLowerCase(), null);
await pool(profiles.keys(), 12, async (owner) => {
  const raw = "https://raw.githubusercontent.com/";
  const pages = await Promise.all([text(`${raw}${owner}/${owner}/HEAD/README.md`), text(`${raw}${owner}/.github/HEAD/profile/README.md`)]);
  profiles.set(owner, pages.includes(FAILED) ? FAILED : invites(pages.join("\n")));
});

const servers = new Map(); // invite code -> { url, name }, null (dead or age-restricted), or FAILED
const wanted = new Set(Object.values(fixes).map((f) => f?.discord).filter(Boolean).flatMap(invites));
for (const r of repos.values()) if (r.readme !== FAILED) invites(r.readme).forEach((c) => wanted.add(c));
for (const found of profiles.values()) if (found !== FAILED) found.forEach((c) => wanted.add(c));
const byHand = new Set(Object.values(discordBy).flatMap(invites));
for (const c of byHand) wanted.add(c);
const inviteAge = (code) => daysSince(knownInvites[code]?.checked);
let discordRefused = false;
await pool([...wanted].sort((a, b) => inviteAge(b) - inviteAge(a)), 1, async (code) => {
  if (!discordRefused && inviteAge(code) >= INVITE_DAYS) {
    const res = await get(`https://discord.com/api/v10/invites/${code}`, 6);
    if (res === FAILED) discordRefused = true;
    else {
      const guild = res && (await res.json()).guild;
      // Discord's NSFW levels: 1 is explicit, 3 is age-restricted.
      knownInvites[code] = { name: guild && ![1, 3].includes(guild.nsfw_level) ? guild.name.trim() : null, checked: today };
    }
  }
  const known = knownInvites[code];
  // One added by hand can show before it has been looked up, just without the server's name.
  if (!known && byHand.has(code)) return servers.set(code, { url: `https://discord.gg/${code}`, name: "" });
  servers.set(code, !known ? FAILED : known.name ? { url: `https://discord.gg/${code}`, name: known.name } : null);
});
for (const code of Object.keys(knownInvites)) if (!wanted.has(code) && inviteAge(code) > 60) delete knownInvites[code];

// GitHub sends /sponsors/<name> to the plain profile when that person hasn't turned Sponsors on.
const sponsors = new Map();
const sponsorHandles = new Set([...repos.values()].filter((r) => r.readme !== FAILED && r.funding !== FAILED)
  .flatMap((r) => donations(r.readme, r.funding)).filter((d) => d.site === "github").map((d) => d.handle.toLowerCase()));
await pool(sponsorHandles, 4, async (h) => {
  const res = await get(`https://github.com/sponsors/${h}`);
  sponsors.set(h, res === FAILED ? FAILED : Boolean(res && /\/sponsors\//.test(res.url)));
});

// Issue trackers, last because they are the most requests to github.com. Stops at the first refusal.
for (const repo of Object.keys(trackers)) if (!repos.has(repo)) delete trackers[repo];
const fresh = [...repos.keys()].filter((repo) => !trackers[repo]);
const stale = Object.keys(trackers).filter((repo) => trackers[repo].checked < today)
  .sort((a, b) => (trackers[a].checked < trackers[b].checked ? -1 : 1));
let refused = false;
await pool([...fresh.slice(0, NEW_PER_RUN), ...stale.slice(0, RECHECK_PER_RUN)], 10, async (repo) => {
  if (refused) return;
  const res = await get(`https://github.com/${repo}/issues`, 2);
  if (res === FAILED) { refused = true; return; }
  let url = null;
  if (res && /\/issues\/?$/.test(new URL(res.url).pathname)) {
    try { if (!/This repository was archived by the owner/i.test(await res.text())) url = res.url; } catch { return; }
  }
  trackers[repo] = { url, checked: today };
});
const unchecked = [...repos.keys()].filter((repo) => !trackers[repo]).length;

// ---------- one entry per plugin ----------

const out = {};
const unmatched = new Map(), dead = new Map();
let kept = 0;
for (const p of plugins) {
  const fix = fixes[p.slug];
  const repo = repoOf(p), owner = repo.split("/")[0].toLowerCase();
  if (fix === false || (owner && hidden.has(owner))) continue;
  const before = previous[p.slug] || {};
  const r = repos.get(repo) || { readme: "", funding: "" };
  const entry = {};
  const keep = (key) => { if (before[key]) { entry[key] = before[key]; kept++; } };

  // Discord: the first invite in the README that works.
  let codes = fix?.discord ? invites(fix.discord) : r.readme === FAILED ? [] : invites(r.readme);
  let from = "";
  if (!codes.length && r.readme !== FAILED) {
    from = "author";
    const profile = profiles.get(owner);
    codes = [...(profile && profile !== FAILED ? profile : []), ...invites(discordBy[owner] || "")];
  }
  if (fix?.discord !== false) {
    if (r.readme === FAILED && !fix?.discord) keep("discord");
    else {
      const states = codes.map((c) => servers.get(c));
      codes.forEach((c, i) => { if (states[i] === null) dead.set(c, [...(dead.get(c) || []), p.slug]); });
      const first = states.find((s) => s !== null);
      if (first === FAILED) keep("discord");
      else if (first) entry.discord = from ? { ...first, from } : first;
    }
  }

  if (fix?.issues !== false && trackers[repo]?.url) entry.issues = trackers[repo].url;

  if (fix?.donate !== false) {
    if (r.readme === FAILED || r.funding === FAILED) keep("donate");
    else {
      const list = [];
      for (const d of donations(r.readme, r.funding)) {
        if (d.site === "github") {
          const on = sponsors.get(d.handle.toLowerCase());
          if (on === false || (on === FAILED && !before.donate?.some((x) => x.url === SITES.github.url(d.handle)))) continue;
        }
        const key = `${d.site}/${d.handle}`.toLowerCase();
        if (isTheirs(p, d)) list.push({ site: SITES[d.site].name, handle: d.handle, url: SITES[d.site].url(d.handle) });
        else unmatched.set(`${owner}: ${key}`, [...(unmatched.get(`${owner}: ${key}`) || []), `${p.slug} by ${p.author}`]);
      }
      if (list.length) entry.donate = list;
    }
  }
  if (Object.keys(entry).length) out[p.slug] = entry;
}

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(OUT, JSON.stringify({ plugins: sorted(out), issues: sorted(trackers), invites: sorted(knownInvites) }, null, 1) + "\n");

const count = (k) => Object.values(out).filter((e) => e[k]).length;
if (dead.size) console.log(`dead or age-restricted invites, left out:\n${[...dead].map(([c, s]) => `  ${c}: ${s.join(", ")}`).join("\n")}`);
if (unmatched.size) console.log(`unmatched donation links, left out (confirm in links-overrides.json):\n${[...unmatched].map(([k, s]) => `  ${k} <- ${s.join("; ")}`).join("\n")}`);
for (const slug of Object.keys(fixes)) if (!plugins.some((p) => p.slug === slug)) console.warn(`links-overrides.json: no plugin with slug ${slug} (removed or renamed?)`);
if (failures.size) console.warn(`checks that failed (${kept} link(s) kept from last time; run again if any plugin is new): ${[...failures].map(([k, n]) => `${k} x${n}`).join("; ")}`);
console.log(`links: ${count("discord")} with Discord, ${count("issues")} with GitHub issues, ${count("donate")} with donation links`);
if (unchecked) console.warn(`${unchecked} new repo(s) still need their issue tracker checked: run this again in a few minutes`);
const waiting = [...wanted].filter((c) => !knownInvites[c] && !byHand.has(c));
if (waiting.length) console.warn(`${waiting.length} invite(s) not shown until Discord can be asked about them: ${waiting.join(", ")}`);

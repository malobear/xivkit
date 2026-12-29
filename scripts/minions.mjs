// Regenerates data/minions.json, the minion table behind the Minions tab on retainer-ventures.html.
//
//   pnpm minions
//
// Drop counts come from XIVStats (https://xivstats.com/venture), whose data is submitted by
// players through the TrackyTrack plugin. Its Ventures.json is about 10 MB, so this keeps only
// the minions: for each venture task, how many runs were recorded and how many dropped each
// minion, summed over every patch in the file. Minion ids and other sources come from FFXIV
// Collect, and each venture's level, class, length and cost from XIVAPI.
// Re-run after a patch and commit the result.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../data/minions.json", import.meta.url));
const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

const [stats, collect] = await Promise.all([
  get("https://xivstats.com/data/Ventures.json"),
  get("https://ffxivcollect.com/api/minions?limit=1000"),
]);

const byItem = new Map(collect.results.filter((m) => m.item_id).map((m) => [m.item_id, m]));

// task type (a RetainerTask row id) -> { runs, hits: Map(minion id -> drops) }
const tasks = new Map();
const patches = new Set();
for (const group of stats) {
  for (const task of group.Tasks) {
    // XIVStats adds its own Quick Exploration splits (ids 100000 and up). The plain row has no filter.
    if (task.Type >= 100000) continue;
    const t = tasks.get(task.Type) ?? { name: task.Name, runs: 0, hits: new Map() };
    for (const [patch, p] of Object.entries(task.Patches)) {
      patches.add(patch);
      t.runs += p.Total;
      for (const it of [...p.Primaries, ...p.Secondaries]) {
        const m = byItem.get(it.Id);
        if (m) t.hits.set(m.id, (t.hits.get(m.id) ?? 0) + it.Amount);
      }
    }
    tasks.set(task.Type, t);
  }
}

const minionIds = new Set([...tasks.values()].flatMap((t) => [...t.hits.keys()]));
const minions = collect.results.filter((m) => minionIds.has(m.id));

// Venture rows (level, class, length, cost) for every task that dropped a minion.
const usedTypes = [...tasks].filter(([, t]) => t.hits.size).map(([type]) => type);
const rows = await get(
  `https://v2.xivapi.com/api/sheet/RetainerTask?rows=${usedTypes.join(",")}&fields=RetainerLevel,MaxTimemin,VentureCost,RequiredGathering,RequiredItemLevel,ClassJobCategory.Name`
);
const jobOf = (name) => (name === "MIN" || name === "BTN" || name === "FSH" ? name : name ? "COMBAT" : "ANY");
const taskInfo = {};
for (const r of rows.rows) {
  const f = r.fields;
  const t = tasks.get(r.row_id);
  const job = jobOf(f.ClassJobCategory?.fields?.Name ?? "");
  taskInfo[r.row_id] = {
    n: t.name,
    j: job,
    l: f.RetainerLevel,
    m: f.MaxTimemin,
    c: f.VentureCost,
    r: job === "COMBAT" ? f.RequiredItemLevel : f.RequiredGathering,
    runs: t.runs,
  };
}

// Game icon paths (served by XIVAPI's asset endpoint), as on the other pages.
const icons = await get(
  `https://v2.xivapi.com/api/sheet/Item?rows=${minions.map((m) => m.item_id).join(",")}&fields=Icon`
);
const iconOf = new Map(icons.rows.map((r) => [r.row_id, (r.fields.Icon?.path ?? "").replace(/^ui\/icon\//, "").replace(/\.tex$/, "")]));

const out = minions
  .map((m) => ({
    id: m.id,
    n: m.name,
    i: m.item_id,
    c: iconOf.get(m.item_id) ?? "",
    // [task type, drops seen]. The runs for each task are in tasks[type].runs.
    s: [...tasks].filter(([, t]) => t.hits.has(m.id)).map(([type, t]) => [type, t.hits.get(m.id)]),
    // Other ways to get it, from FFXIV Collect (gardening, lockboxes, and so on).
    o: (m.sources ?? []).filter((s) => s.type !== "Venture").map((s) => s.text),
  }))
  .sort((a, b) => a.n.localeCompare(b.n));

const sorted = [...patches].sort((a, b) => parseFloat(a) - parseFloat(b));
await writeFile(
  OUT,
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), patches: [sorted[0], sorted[sorted.length - 1]], tasks: taskInfo, minions: out })
);
console.log(`Wrote ${out.length} minions across ${Object.keys(taskInfo).length} venture tasks (patches ${sorted[0]} to ${sorted[sorted.length - 1]}) to data/minions.json`);

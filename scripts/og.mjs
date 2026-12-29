// Regenerates the 1200x630 link-preview cards (og-*.png) in the repo root.
//
//   pnpm install
//   pnpm exec playwright install chromium   (first time only)
//   pnpm og                                 (all cards)
//   pnpm og tools plugins                   (only the named cards)
//
// To add or edit a card, change the CARDS list below, then reference the
// generated og-<name>.png from the page's og:image / twitter:image tags.
// Set CHROMIUM_PATH to use an existing Chromium binary instead of Playwright's.
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const OUT_DIR = fileURLToPath(new URL("..", import.meta.url));
const DOMAIN = "xivkit.com";

// name -> og-<name>.png. The "XIVKit" title on the home card is set as the big wordmark; other cards carry a small one top left.
const CARDS = [
  { name: "tools", title: "XIVKit", description: "FFXIV calculators and guides with live market prices, a Dalamud plugin directory, and a curated tool list.", tags: ["calculators", "guides", "plugins", "market", "checklist"] },
  { name: "plugins", title: "FFXIV Plugins", description: "Dalamud plugins I actually use, client-side tools for housing, chat, glamour, and more.", tags: ["housing", "chat", "glamour", "ui"] },
  { name: "plugin-directory", title: "Dalamud plugin directory", description: "Every plugin from the official list and well-known third-party repos, with install steps and each plugin's chat commands.", tags: ["plugins", "commands", "install"] },
  { name: "jump-puzzle-macros", title: "Jump Puzzle Macros", description: "Timed macro-and-hotbar technique for jumping exact, repeatable distances, with copyable macros and a calibration spot.", tags: ["guide", "macro"] },
  { name: "trade-in-mounts", title: "Trade-in mounts: grind vs. buy the mats", description: "Every trade-in mount, with live market prices and a straight verdict: grind it out, or buy your way there.", tags: ["guide", "mounts", "market"] },
  { name: "inventory-decluttering", title: "Inventory & retainer decluttering", description: "A decision tree for what to keep, bank, or discard, plus the short list of items that never come back.", tags: ["guide", "inventory"] },
  { name: "crafted-gear", title: "Crafted gear shopping list", description: "Pick a job and see the cheapest market board price for every piece of the current crafted set, live from Universalis.", tags: ["market", "gear"] },
  { name: "treasure-maps", title: "Maps night shopping list", description: "Which party treasure maps fit your group's level, and the cheapest worlds to buy them on, with live market prices.", tags: ["guide", "market", "maps"] },
  { name: "retainer-ventures", title: "Retainer ventures: what to send them for", description: "Every venture ranked by what it earns on the market board for your retainer, with live prices and how fast it sells.", tags: ["market", "retainer"] },
  { name: "keybound-brawler", title: "Keybound Brawler: the grind math", description: "What every reward costs in MGC, how many runs it takes, and how long the title grind really is.", tags: ["guide", "events"], theme: "event", kicker: "Gold Saucer \u00d7 FFVII Remake", heading: "Keybound<br>Brawler", logo: "keybound-brawler-logo.png" },
  { name: "fanfest-bingo", title: "Fan Fest keynote bingo maker", description: "Build a card, randomize it, play along live, and export a PNG to share.", tags: ["tool", "events"], theme: "evercold", kicker: "Fan Fest \u00b7 Evercold keynote", heading: "Keynote<br>Bingo", bg: "fanfest-bingo-bg.jpg" },
  { name: "msq-tracker", title: "MSQ tracker with a shareable link", description: "Track your Main Scenario Quest progress, with your current quest in a link you can paste and a PNG progress card to share.", tags: ["tool", "msq", "tracker"] },
  { name: "get-ready-for-evercold", title: "Get ready for Evercold: 8.0 prep checklist", description: "What to finish, spend, and clear before early access on February 19, 2027, with a checklist and an MSQ catch-up planner.", tags: ["guide", "checklist", "Evercold"] },
  { name: "ffxiv-mods", title: "FFXIV mods", description: "How to install mods with Penumbra and Glamourer, step by step, and the mod sites I use.", tags: ["guide", "mods", "Penumbra"] },
  { name: "birthday-converter", title: "FF14 birthday converter", description: "Turn your real birthday into the exact Eorzean sun and moon to pick in character creation, or convert a nameday back.", tags: ["calculator", "nameday", "roleplay"] },
  { name: "currency-planner", title: "Currency planner: what to buy before Evercold", description: "Pick a currency and see what it buys: the best items for gil at live prices, what is worth collecting, and whether to spend it before 8.0.", tags: ["tool", "market", "currency"] },
  { name: "housing-for-beginners", theme: "nocturne", kicker: "Guide \u00b7 Housing", title: "Welcome home, little house owner.", description: "Pick your estate size to see your limits, tick off the first steps, and learn the permits, the 45-day timer and the cheap ways to furnish.", tags: ["first steps", "limits", "upkeep", "utilities"] },
  { name: "second-hunt-for-astronomy", title: "Second Hunt for Astronomy: what's worth the tomes", description: "Every reward in the trove, where else it drops, market board prices, and a straight verdict on the tomestones.", tags: ["guide", "market", "tomestones"] },
  { name: "hunt-for-astronomy", title: "Hunt for Astronomy: what's worth the tomes", description: "Every reward in the trove, where else it drops, market board prices, and a straight verdict on the tomestones.", tags: ["guide", "market", "tomestones"] },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const FONT_DIR = fileURLToPath(new URL("./fonts/", import.meta.url));
const font = (family, file, weight) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/ttf;base64,${readFileSync(FONT_DIR + file).toString("base64")})}`;
const FONTS = [
  font("Cinzel", "Cinzel-SemiBold.ttf", 600),
  font("Instrument Sans", "InstrumentSans-SemiBold.ttf", 600),
  font("Instrument Sans", "InstrumentSans-Regular.ttf", 400),
  font("JetBrains Mono", "JetBrainsMono-Medium.ttf", 500),
].join("");

const wordmark = `XIV<b>KIT</b>`;

// Event pages (Keybound Brawler, bingo) keep their own purple look on their cards, matching the pages.
const KB_FONTS = [
  font("Bungee", "Bungee-Regular.ttf", 400),
  font("Chakra Petch", "ChakraPetch-SemiBold.ttf", 600),
  font("Chakra Petch", "ChakraPetch-Regular.ttf", 400),
].join("");
const kbPage = ({ description, tags, kicker, heading, logo }) => `<!doctype html><meta charset="utf-8"><style>
${KB_FONTS}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#120d24;font-family:"Chakra Petch",Arial,sans-serif;color:#f3eefc;position:relative;overflow:hidden}
.frame{position:absolute;inset:28px;border:2px solid #3a2d62;border-radius:28px}
.logo{position:absolute;right:80px;top:72px;width:150px;height:150px;border-radius:28px;background:#241a45;border:3px solid #f5c542;overflow:hidden}
.logo img{width:100%;height:100%;object-fit:contain}
.kicker{position:absolute;left:80px;top:78px;font-weight:600;font-size:24px;letter-spacing:5px;text-transform:uppercase;color:#4fd8ff}
h1{position:absolute;left:80px;top:130px;width:900px;font-family:Bungee,sans-serif;font-weight:400;font-size:104px;line-height:1.02;color:#f5c542}
p{position:absolute;left:80px;width:880px;font-size:32px;line-height:1.35;color:#c9bfe6}
.tags{position:absolute;left:80px;bottom:80px;display:flex;gap:12px}
.tags span{padding:9px 20px;border-radius:999px;border:2px solid #ff4fa3;color:#ff8cc4;font-weight:600;font-size:22px;letter-spacing:1px}
.url{position:absolute;right:80px;bottom:84px;font-weight:600;font-size:26px;color:#f5c542}
</style>
<div class="frame"></div>
${logo ? `<div class="logo"><img src="data:image/png;base64,${readFileSync(fileURLToPath(new URL("../img/" + logo, import.meta.url))).toString("base64")}"></div>` : ""}
<div class="kicker">${esc(kicker)}</div>
<h1>${heading}</h1><p>${esc(description)}</p>
<div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
<div class="url">${DOMAIN}</div>
<script>
  var h = document.querySelector("h1"), p = document.querySelector("p");
  p.style.top = (h.offsetTop + h.offsetHeight + 20) + "px";
</script>`;

// The bingo maker card: Evercold key art behind a gold-framed, FFXIV-window look, matching the page.
const EV_FONTS = [
  font("Cinzel", "Cinzel-Black.ttf", 900),
  font("Cinzel", "Cinzel-SemiBold.ttf", 600),
  font("Instrument Sans", "InstrumentSans-SemiBold.ttf", 600),
  font("Instrument Sans", "InstrumentSans-Regular.ttf", 400),
].join("");
const evBg = (file) => readFileSync(fileURLToPath(new URL("../img/" + file, import.meta.url))).toString("base64");
const evPage = ({ description, tags, kicker, heading, bg }) => `<!doctype html><meta charset="utf-8"><style>
${EV_FONTS}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0a1428 url(data:image/jpeg;base64,${evBg(bg)}) center/cover;font-family:"Instrument Sans",Arial,sans-serif;color:#ecf2fb;position:relative;overflow:hidden}
.scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,18,40,.9) 0%,rgba(8,18,40,.78) 55%,rgba(8,18,40,.3) 100%)}
.frame{position:absolute;inset:24px;border:3px solid #b79b5c;border-radius:20px}
.frame2{position:absolute;inset:34px;border:2px solid #3b5a8f;border-radius:14px}
.kicker{position:absolute;left:84px;top:80px;font-weight:600;font-size:23px;letter-spacing:5px;text-transform:uppercase;color:#8fd3ff}
h1{position:absolute;left:84px;top:128px;width:900px;font-family:Cinzel,Georgia,serif;font-weight:900;font-size:112px;line-height:1.02;color:#f4e9cc}
p{position:absolute;left:84px;width:700px;font-size:32px;line-height:1.35;color:#bccbe4}
.tags{position:absolute;left:84px;bottom:84px;display:flex;gap:12px}
.tags span{padding:9px 20px;border-radius:4px;border:2px solid #e8cf94;color:#e8cf94;font-weight:600;font-size:22px;letter-spacing:1px}
.url{position:absolute;right:84px;bottom:88px;font-weight:600;font-size:26px;color:#e8cf94}
.seal{position:absolute;right:84px;top:76px;width:84px;height:84px;display:flex;align-items:center;justify-content:center;background:#b3262d;color:#fff;border-radius:8px;font-family:serif;font-weight:900;font-size:30px;line-height:1.05;text-align:center;transform:rotate(6deg);border:3px solid #ffd0cc}
</style>
<div class="scrim"></div><div class="frame"></div><div class="frame2"></div>
<div class="seal">\u6771<br>\u4eac</div>
<div class="kicker">${esc(kicker)}</div>
<h1>${heading}</h1><p>${esc(description)}</p>
<div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
<div class="url">${DOMAIN}</div>
<script>
  var h = document.querySelector("h1"), p = document.querySelector("p");
  p.style.top = (h.offsetTop + h.offsetHeight + 20) + "px";
</script>`;

// The housing guide card: the page's own dark blurple "Nocturne" look, with its night cottage.
const woff = (family, file, weight) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(FONT_DIR + file).toString("base64")}) format("woff2")}`;
const NOC_FONTS = [woff("Inter", "Inter-Regular.woff2", 400), woff("Inter", "Inter-Medium.woff2", 500)].join("");
const nocPage = ({ description, tags, kicker, title }) => `<!doctype html><meta charset="utf-8"><style>
${NOC_FONTS}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:Inter,Arial,sans-serif;color:#e9e9ed;position:relative;overflow:hidden;
  background:radial-gradient(ellipse 70% 90% at 15% 0%,#2b2741,transparent 70%),radial-gradient(ellipse 50% 60% at 90% 25%,rgba(38,42,96,.75),transparent 70%),#161826}
.wm{position:absolute;left:72px;top:56px;font-weight:500;font-size:30px;letter-spacing:-.01em}
.wm b{font-weight:500;color:#9184d9}
.kicker{position:absolute;left:72px;top:150px;font-size:20px;letter-spacing:.12em;text-transform:uppercase;color:#d2cefd}
h1{position:absolute;left:72px;top:186px;width:640px;font-weight:500;font-size:58px;line-height:1.03;letter-spacing:-.03em}
h1 span{color:#d2cefd}
p{position:absolute;left:72px;width:520px;font-size:24px;line-height:1.4;color:#cfd3e5}
.tags{position:absolute;left:72px;bottom:64px;display:flex;gap:10px}
.tags span{padding:7px 16px;border-radius:8px;border:1px solid #9184d9;color:#d2cefd;font-size:19px}
.art{position:absolute;right:64px;top:92px;width:480px;height:360px;border-radius:14px;box-shadow:0 0 0 1px #595d6c,0 6px 18px rgba(0,0,0,.55)}
.glow{position:absolute;right:34px;top:62px;width:540px;height:420px;background:radial-gradient(closest-side,rgba(145,132,217,.28),transparent)}
.badge{position:absolute;left:632px;top:432px;display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:10px;background:#232532;box-shadow:0 0 0 1px #595d6c,0 6px 18px rgba(0,0,0,.55);font-size:19px}
.badge b{font-weight:500;color:#d2cefd}
.url{position:absolute;right:64px;bottom:64px;font-size:22px;color:#9184d9}
</style>
<div class="glow"></div>
<svg class="art" viewBox="0 0 520 390"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2741"/><stop offset="1" stop-color="#161826"/></linearGradient>
<radialGradient id="win" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#f1e3b3"/><stop offset="1" stop-color="#d9a94f"/></radialGradient></defs>
<rect width="520" height="390" rx="14" fill="url(#sky)"/><circle cx="410" cy="82" r="30" fill="#e7e5fe" opacity=".92"/><circle cx="422" cy="76" r="26" fill="#2b2741"/>
<g fill="#d2cefd"><circle cx="70" cy="60" r="1.6"/><circle cx="150" cy="110" r="1.2"/><circle cx="240" cy="48" r="1.8"/><circle cx="320" cy="120" r="1.2"/><circle cx="470" cy="150" r="1.4"/><circle cx="96" cy="170" r="1"/></g>
<path d="M0 310 Q130 280 260 300 T520 290 V390 H0Z" fill="#1d2033"/><path d="M0 340 Q160 315 300 335 T520 325 V390 H0Z" fill="#232532"/>
<g transform="translate(150 190)"><rect x="0" y="52" width="170" height="90" fill="#423a6a"/><path d="M-14 56 L85 -6 L184 56Z" fill="#2b2741" stroke="#5d5294" stroke-width="2"/>
<rect x="22" y="78" width="38" height="34" rx="3" fill="url(#win)"/><rect x="110" y="78" width="38" height="34" rx="3" fill="url(#win)"/><rect x="72" y="92" width="26" height="50" rx="3" fill="#161826"/>
<rect x="128" y="-2" width="16" height="34" fill="#2b2741" stroke="#5d5294" stroke-width="2"/></g><g fill="#5d5294"><circle cx="90" cy="318" r="9"/><circle cx="440" cy="322" r="11"/></g></svg>
<div class="badge"><span>Visit every <b>45 days</b></span></div>
<div class="wm">XIV<b>KIT</b></div>
<div class="kicker">${esc(kicker)}</div>
<h1>Welcome home,<br><span>little house owner.</span></h1><p>${esc(description)}</p>
<div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
<div class="url">${DOMAIN}</div>
<script>
  document.fonts.ready.then(function () {
    var h = document.querySelector("h1"), p = document.querySelector("p");
    p.style.top = (h.offsetTop + h.offsetHeight + 22) + "px";
  });
</script>`;

const page = ({ title, description, tags }) => `<!doctype html><meta charset="utf-8"><style>
${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0c0b0e;font-family:"Instrument Sans",Arial,Helvetica,sans-serif;color:#f5f3f6;position:relative;overflow:hidden}
.wm{font-family:Cinzel,Georgia,serif;font-weight:600;letter-spacing:.1em;color:#f5f3f6}
.wm b{font-weight:600;color:#ff5a50}
.top{position:absolute;left:80px;top:72px;font-size:40px}
h1{position:absolute;left:80px;top:170px;width:1040px;font-weight:600;font-size:80px;line-height:1.05;letter-spacing:-.025em}
h1.home{font-family:Cinzel,Georgia,serif;font-weight:600;letter-spacing:.1em;font-size:128px}
h1.home b{font-weight:600;color:#ff5a50}
p{position:absolute;left:80px;width:900px;font-size:30px;line-height:1.35;color:#aaa5b0}
.tags{position:absolute;left:80px;bottom:80px;display:flex;gap:12px}
.tags span{padding:9px 20px;border-radius:999px;background:#211f26;color:#aaa5b0;font-family:"JetBrains Mono",monospace;font-weight:500;font-size:20px}
.url{position:absolute;right:80px;bottom:84px;font-family:"JetBrains Mono",monospace;font-weight:500;font-size:24px;color:#ff5a50}
</style>
${title === "XIVKit" ? "" : `<div class="top wm">${wordmark}</div>`}
${title === "XIVKit" ? `<h1 class="home">${wordmark}</h1>` : `<h1>${esc(title)}</h1>`}<p>${esc(description)}</p>
<div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
<div class="url">${DOMAIN}</div>
<script>
  var h = document.querySelector("h1"), p = document.querySelector("p");
  p.style.top = (h.offsetTop + h.offsetHeight + 24) + "px";
</script>`;

const wanted = process.argv.slice(2);
const cards = wanted.length ? CARDS.filter((c) => wanted.includes(c.name)) : CARDS;
const unknown = wanted.filter((n) => !CARDS.some((c) => c.name === n));
if (unknown.length) {
  console.error(`Unknown card(s): ${unknown.join(", ")}. Known: ${CARDS.map((c) => c.name).join(", ")}`);
  process.exit(1);
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const card of cards) {
  await tab.setContent(({ event: kbPage, evercold: evPage, nocturne: nocPage }[card.theme] || page)(card));
  await tab.screenshot({ path: `${OUT_DIR}og-${card.name}.png` });
  console.log(`og-${card.name}.png`);
}
await browser.close();

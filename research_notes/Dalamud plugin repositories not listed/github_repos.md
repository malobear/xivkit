# Third-party Dalamud custom plugin repositories on GitHub (and elsewhere) not yet in our directory

Method (2026-12-13): `gh search repos` for DalamudPlugins / MyDalamudPlugins / DalamudRepo / "dalamud repo" / dalamud-plugins / pluginmaster (60 each, sorted by update), `gh search repos --topic dalamud` (100), and `gh search code "DalamudApiLevel"` in files named repo.json and pluginmaster.json plus `"Custom Plugin Repositories"` in README.md (100 each). That gave 560 candidate repos. A script then read each repo's default-branch root via the GitHub API, fetched every root-level `*.json` whose name contains repo/plugin/master from raw.githubusercontent.com, and kept files that parse as a Dalamud manifest list (objects with `InternalName`). 371 repos had a valid manifest; 283 manifest files contain at least one plugin at `DalamudApiLevel` 15. Every raw URL below was fetched successfully by that script or by a direct curl on 2026-12-13 unless marked UNVERIFIED. Star counts and pushed dates come from the GitHub API on the same day. Caveats: only root-level JSON on the default branch was probed (repos that publish from gh-pages, a subfolder or a custom domain can be missed), and many manifests leave `LastUpdate` blank, so "pushed" is the freshness signal used.

Official list fetched for comparison: https://kamori.goats.dev/Plugin/PluginMaster (509 plugins). Ban list: https://raw.githubusercontent.com/goatcorp/DalamudAssets/master/UIRes/bannedplugin.json (145 entries).

## Which live, own-author custom repos (API 15) exist that we do not list?

### Takeaway
There are dozens of live, author-run repos at API 15 that we do not list. The strongest additions by reach are Combat Reborn (Rotation Solver Reborn, BossMod Reborn and 9 more), UnknownX's repo (ReAction, Cammy, NoClippy), IINACT, Meddle, LMeter, Lightwarden, Haselnussbomber (HaselTweaks), Aida Enna, Paissa Heavy Industries, Ricimon, Caraxi's repo.caraxian.com and VariableVixen. Several well-known posing/appearance plugins have their own repo.json, but SeaOfStars (already listed) redistributes them, so they need no separate entry.

### Cited Findings
Tier A: well-known, multi-plugin or high-star, own work, all plugins API 15 unless noted:
- **FFXIV-CombatReborn/CombatRebornRepo**: `https://raw.githubusercontent.com/FFXIV-CombatReborn/CombatRebornRepo/main/pluginmaster.json`. 11 plugins, all API 15: Rotation Solver Reborn (7.5.8.23), BossMod Reborn, ActionTimeline Reborn, EasyZoom Reborn, GatherBuddy Reborn, Reborn Toolbox, ZodiacBuddy Reborn, Passport Checker Reborn, No Silly Reborn, Hunt Buddy Reborn, Understudy. Authors "The Combat Reborn Team" / Churin. Pushed 2026-12-14, 5 stars on the repo-index repo (the plugin repos themselves are larger). Downloads point at FFXIV-CombatReborn/* releases (own org). Note: the "Reborn" plugins are community continuations of abandoned or retired plugins (RotationSolver, BossMod, GatherBuddy forks); content includes combat automation. — [manifest](https://raw.githubusercontent.com/FFXIV-CombatReborn/CombatRebornRepo/main/pluginmaster.json), [repo](https://github.com/FFXIV-CombatReborn/CombatRebornRepo)
- **UnknownX7/DalamudPluginRepo**: `https://raw.githubusercontent.com/UnknownX7/DalamudPluginRepo/master/pluginmaster.json`. 6 plugins (Fractionality, Cammy, DalamudRepoBrowser, ReAction, OOBlugin, NoClippy); 3 of 6 at API 15, the rest older. Author UnknownX, 123 stars, pushed 2026-12-14, newest LastUpdate 2026-05-04. Own work. — [repo](https://github.com/UnknownX7/DalamudPluginRepo)
- **marzent/IINACT**: `https://raw.githubusercontent.com/marzent/IINACT/main/repo.json`. 1 plugin (IINACT, ACT-compatible parser), API 15, author "Usagi", 281 stars, pushed 2026-12-01. — [repo](https://github.com/marzent/IINACT)
- **PassiveModding/Meddle**: `https://raw.githubusercontent.com/PassiveModding/Meddle/main/repo.json`. Meddle (model export), API 15, author Ramen, 97 stars, pushed 2026-11-12. — [repo](https://github.com/PassiveModding/Meddle)
- **lichie567/LMeter**: `https://raw.githubusercontent.com/lichie567/LMeter/main/repo.json`. LMeter, API 15, 82 stars, pushed 2026-04-30. — [repo](https://github.com/lichie567/LMeter)
- **hbyunjoe/FFXIV-Lightwarden**: `https://raw.githubusercontent.com/hbyunjoe/FFXIV-Lightwarden/main/repo.json`. Lightwarden, API 15, 81 stars, LastUpdate 2026-12-12. — [repo](https://github.com/hbyunjoe/FFXIV-Lightwarden)
- **Haselnussbomber/MyDalamudPlugins**: `https://raw.githubusercontent.com/Haselnussbomber/MyDalamudPlugins/main/repo.json`. HaselTweaks (50.0.6.0), LeveHelper, HaselDebug; all API 15; 12 stars; LastUpdate 2026-12-10. HaselTweaks is not in the official list. — [repo](https://github.com/Haselnussbomber/MyDalamudPlugins)
- **Aida-Enna/XIVPlugins**: `https://raw.githubusercontent.com/Aida-Enna/XIVPlugins/main/repo.json`. Auto Login, Auto Pillion, Macro Chain Redux, Portrait Fixer; all API 15; 51 stars; pushed 2026-11-22. — [repo](https://github.com/Aida-Enna/XIVPlugins)
- **paissaheavyindustries/Dalamud-Repo**: `https://raw.githubusercontent.com/paissaheavyindustries/Dalamud-Repo/main/repo.json`. Lemegeton, Telesto, Where's Mouse?, Chibi Omega, Tallafell; all API 15; 17 stars; pushed 2026-09-30. (A separate `repo_cn.json` is still API 11.) — [repo](https://github.com/paissaheavyindustries/Dalamud-Repo)
- **Ricimon/FFXIV-ProximityVoiceChat**: `https://raw.githubusercontent.com/Ricimon/FFXIV-ProximityVoiceChat/master/repo.json`. ProximityVoiceChat, SmartPings, RaidsRewritten; API 15; 29 stars; LastUpdate 2026-11-18. — [repo](https://github.com/Ricimon/FFXIV-ProximityVoiceChat)
- **Caraxi (not GitHub)**: `https://repo.caraxian.com/`. Simple Heels (0.11.1.14) and Simple Glamour Switcher (1.4.1.3), both API 15. Response starts with a UTF-8 BOM (Dalamud handles it). SeaOfStars already redistributes Simple Heels from this host, but Simple Glamour Switcher appears only here. — [manifest](https://repo.caraxian.com/)
- **VariableVixen/MyDalamudPlugins**: `https://raw.githubusercontent.com/VariableVixen/MyDalamudPlugins/master/pluginmaster.json`. XIV Combo Very Expanded, XivEsp, BetterFateList, TinyCommands, WoLua; API 15; 14 stars; pushed 2026-09-05. — [repo](https://github.com/VariableVixen/MyDalamudPlugins)
- **daemitus/MyDalamudPlugins**: `https://raw.githubusercontent.com/daemitus/MyDalamudPlugins/master/pluginmaster.json`. XIV Combo Expanded, API 15, 34 stars, LastUpdate 2026-09-11. — [repo](https://github.com/daemitus/MyDalamudPlugins)
- **Sebane1 (Sebastina)**: one repo.json per plugin, all API 15: Artemis Roleplaying Kit `https://raw.githubusercontent.com/Sebane1/RoleplayingVoiceDalamud/master/repo.json` (37 stars), A Quest Reborn `https://raw.githubusercontent.com/Sebane1/AQuestReborn/master/repo.json` (14), XivMediaPlayer `https://raw.githubusercontent.com/Sebane1/XivMediaPlayer/main/repo.json` (9), Drag And Drop Texturing `https://raw.githubusercontent.com/Sebane1/DragAndDropTexturing/master/repo.json` (5). — [GitHub Sebane1](https://github.com/Sebane1)

Tier B: single-plugin or smaller, own work, API 15, pushed 2026:
- ProjectChronofoil Chronofoil (17 stars): `https://raw.githubusercontent.com/ProjectChronofoil/Chronofoil.Plugin/main/repo.json` — [repo](https://github.com/ProjectChronofoil/Chronofoil.Plugin)
- chirpxiv GoodOmen (16): `https://raw.githubusercontent.com/chirpxiv/GoodOmen/main/repo.json` — [repo](https://github.com/chirpxiv/GoodOmen)
- Aireil FF Logs Viewer (8): `https://raw.githubusercontent.com/Aireil/MyDalamudPlugins/master/pluginmaster.json` — [repo](https://github.com/Aireil/MyDalamudPlugins)
- TomestoneGG Tomestone (10): `https://raw.githubusercontent.com/TomestoneGG/Dalamud.Tomestone/master/repo.json` — [repo](https://github.com/TomestoneGG/Dalamud.Tomestone)
- 1Stalk AutoKeyboundBrawler (33): `https://raw.githubusercontent.com/1Stalk/AutoKeyboundBrawler/master/repo.json` (automation) — [repo](https://github.com/1Stalk/AutoKeyboundBrawler)
- TiraesiascenGraven POV+ (23): `https://raw.githubusercontent.com/TiraesiascenGraven/POVPlus/main/repo.json` — [repo](https://github.com/TiraesiascenGraven/POVPlus)
- NoHideout TimelineAnimator (13): `https://raw.githubusercontent.com/NoHideout/TimelineAnimator/master/repo.json` — [repo](https://github.com/NoHideout/TimelineAnimator)
- Ottermandias AutoVisor (14): `https://raw.githubusercontent.com/Ottermandias/AutoVisor/master/repo.json` — [repo](https://github.com/Ottermandias/AutoVisor)
- StackBLU Ultimate Combo (13) and MSQ Cutscene Skipper (6): `https://raw.githubusercontent.com/StackBLU/UltimateCombo/main/pluginmaster.json`, `https://raw.githubusercontent.com/StackBLU/MSQCutsceneSkipper/main/pluginmaster.json` — [GitHub StackBLU](https://github.com/StackBLU)
- reckhou BardToolbox (16): `https://raw.githubusercontent.com/reckhou/BardToolbox-Release/master/pluginmaster.json`; MidiBard 2 (8): `https://raw.githubusercontent.com/reckhou/DalamudPlugins-Ori/api6/pluginmaster.json` (branch is named api6 but the plugin is API 15) — [repo](https://github.com/reckhou/BardToolbox-Release)
- Meisterlala Neko Fans (15): `https://raw.githubusercontent.com/Meisterlala/NekoFans/master/repo.json` (includes an "NSFW 18+ Patch" entry) — [repo](https://github.com/Meisterlala/NekoFans)
- CandyAppleUwU Slappy & Grabby (10): `https://raw.githubusercontent.com/CandyAppleUwU/SlappyGrabby/main/repo.json` — [repo](https://github.com/CandyAppleUwU/SlappyGrabby)
- Kussie Aetherfit + AnimationLog (6): `https://raw.githubusercontent.com/Kussie/Aetherfit/master/repo.json` — [repo](https://github.com/Kussie/Aetherfit)
- CordeliaMist Loci (7): `https://raw.githubusercontent.com/CordeliaMist/Loci/main/repo.json` — [repo](https://github.com/CordeliaMist/Loci)
- RoseOfficial Olympus, Komos, Mnemosyne, Moirai (4): `https://raw.githubusercontent.com/RoseOfficial/Olympus/main/repo.json` (Olympus is a rotation plugin) — [repo](https://github.com/RoseOfficial/Olympus)
- Kyuuso Eureka/Bozja/Zodiac/Anima/Manderville/Phantom helpers (1): `https://raw.githubusercontent.com/Kyuuso/dalamud-plugins/main/pluginmaster.json` — [repo](https://github.com/Kyuuso/dalamud-plugins)
- karkandcoypp 8 plugins (Ultrawide Cutscenes Community, Eorzea Event Tracker, Relic Planner and others) (3): `https://raw.githubusercontent.com/karkandcoypp/xiv/main/pluginmaster.json` — [repo](https://github.com/karkandcoypp/xiv)
- Eisenhuth ChatGPT for FFXIV, Nael'd it, LogChamp (7): `https://raw.githubusercontent.com/Eisenhuth/TrustworthyDalamudPlugins/master/pluginmaster.json` — [repo](https://github.com/Eisenhuth/TrustworthyDalamudPlugins)
- Others verified live at API 15 with 0 to 5 stars include: Sevii77 Better Housing, Tischel BLM in the Shell, emyxiv Dresser Anywhere, aetherremote Aether Remote, rubyblaire (BoneSmith, SceneKeeper, Tyrian Targeting, MakePlace Assistant), GitHixy (5 plugins), LunaBelleElite/LunaPlugins (4), AemiliusXIV (5), AHAKuo (6), Roxyz0501 (21 plugins, single author), Solterax (6), exatrines (10), Le-Vagabond-gh (5), FirstMelody, Seruthei/AetherPlugins, zysilm Combat Simulator, derbruedi FF14 Accessibility, niku-0 IME Bridge, IndividualGather XIV MCP, and roughly 100 more single-plugin repos. — [GitHub code search](https://github.com/search?q=DalamudApiLevel+path%3Arepo.json&type=code)

Sync tools (Mare-style), not on GitHub raw:
- **Loporrit Sync**: `https://raw.githubusercontent.com/loporrit/LoporritSync/master/repo.json` (plus repo_CN.json and repo_KR.json, all API 15; repo_TC.json still API 13). Downloads from plugin.lop-sync.com. 9 stars, pushed 2026-11-23. — [repo](https://github.com/loporrit/LoporritSync)
- **Etheirys repo** (UnitySync, "one manager for PlayerSync, Lightless..."): `https://repo.etheirys.io/repo.json`. 6 plugins, all API 15, author phys1ks: Invenwhorey, MakeShopper, PuppetMasterKK, SocialCleanup, XIV Night Life, UnitySync. — [manifest](https://repo.etheirys.io/repo.json), [UnitySync repo](https://github.com/EtheirysIO/UnitySync)

### Inferences
- If the directory wants a short, high-value addition set, Tier A covers most well-known non-official plugins not already reachable through SeaOfStars, NightmareXIV or puni.sh.
- Several Tier A/B repos are combat automation (Rotation Solver Reborn, Olympus, AutoKeyboundBrawler, XIV Combo variants). Whether to list them is an editorial call, as the existing puni.sh entries already include similar tools.

### Gaps
- AtmoOmen's Daily Routines (AtmoOmen/DalamudPlugins, 329 stars, pushed 2026-12-13) holds only a README on GitHub. The actual repo URL is published elsewhere (its README links Discord/afdian, no JSON URL), so it is UNVERIFIED and not listed above.
- Snowcloak and Lightless Sync repo URLs could not be found or verified (`Eauldane/SnowcloakClient/main/repo.json` does not return valid JSON). UNVERIFIED.
- Repos that publish only via GitHub Pages, subfolders or non-default branches may have been missed by the root-level probe.

## Which custom repos distribute well-known non-official plugins, and are they already covered?

### Takeaway
Of the named plugins, none of Brio, Ktisis, Customize+, Heliosphere, Splatoon, Avarice, Wrath Combo, Rotation Solver, Penumbra, Glamourer, Moodles, Meddle, IINACT or HaselTweaks is in the official list. Most are already reachable through our listed repos (SeaOfStars, puni.sh, NightmareXIV). The notable uncovered ones are Rotation Solver Reborn/BossMod Reborn (Combat Reborn), IINACT, Meddle, LMeter, HaselTweaks, ReAction/NoClippy (UnknownX) and Simple Glamour Switcher (Caraxi).

### Cited Findings
- Official list check (InternalName match): SimpleTweaksPlugin, VFXEditor and XIVCombo are official (API 15). Brio, Ktisis, CustomizePlus, Heliosphere, Splatoon, Avarice, WrathCombo, XIVSlothCombo, RotationSolver, Penumbra, Glamourer, SimpleHeels, Moodles, IINACT, Meddle, LMeter, Artisan, AutoRetainer, Lifestream, Questionable, vnavmesh, TextAdvance, AutoDuty, HaselTweaks, Chronofoil and GatherBuddyReborn are not. — [official PluginMaster](https://kamori.goats.dev/Plugin/PluginMaster)
- SeaOfStars (already listed) carries Penumbra, Glamourer, Customize+, Simple Heels, Heliosphere, Ktisis, Brio, DynamicBridge and Moodles, with downloads pointing at each author's own release (Aether-Tools/CustomizePlus, Etheirys/Brio, ktisis-tools/Ktisis, kawaii/Moodles, repo.caraxian.com, repo.heliosphere.app). So the standalone repo.json files below are duplicates of our coverage. — [SeaOfStars](https://raw.githubusercontent.com/Ottermandias/SeaOfStars/main/repo.json)
  - `https://raw.githubusercontent.com/Etheirys/Brio/main/repo.json` (109 stars), `https://raw.githubusercontent.com/ktisis-tools/Ktisis/main/repo.json` (212), `https://raw.githubusercontent.com/Aether-Tools/CustomizePlus/main/repo.json` and `https://raw.githubusercontent.com/Aether-Tools/DalamudPlugins/main/repo.json` (Customize+), `https://raw.githubusercontent.com/kawaii/Moodles/main/repo.json`, `https://repo.heliosphere.app/` (Heliosphere 4.10.7.0, API 15). All verified live at API 15.
- `https://raw.githubusercontent.com/0ceal0t/Dalamud-VFXEditor/main/repo.json` serves "[BETA] VFXEditor" (API 15, 111 stars); stable VFXEditor is already official. — [repo](https://github.com/0ceal0t/Dalamud-VFXEditor)
- Limiana/DynamicBridgeStandalone's pluginmaster.json downloads from NightmareXIV/DynamicBridge, so it duplicates NightmareXIV (already listed). — [repo](https://github.com/Limiana/DynamicBridgeStandalone)
- Ottermandias/Glamourer's own `testing/repo.json` is stale (Glamourer 1.5.1.8, API 14, below the ban version 1.6.1.3). Use SeaOfStars instead. — [repo](https://github.com/Ottermandias/Glamourer)
- Splatoon, Avarice, Artisan, AutoRetainer, Wrath Combo, Questionable, AutoDuty and similar are distributed via puni.sh (already listed). The CN aggregator's download links for those plugins point at `puni.sh/api`. — [LiangYuxuan cn-fetcher manifest](https://raw.githubusercontent.com/LiangYuxuan/dalamud-plugin-cn-fetcher/master/pluginmaster.json)
- XIVSlothCombo: only fork/mirror copies (44451516/XIVSlothCombo) showed up in aggregators; its successor Wrath Combo is on puni.sh. — [LiangYuxuan cn-fetcher gh manifest](https://raw.githubusercontent.com/LiangYuxuan/dalamud-plugin-cn-fetcher/master/pluginmaster_gh.json)

### Inferences
- Hypostasis appears to be a library (used by other plugins) rather than an installable plugin; no repo manifest listing it was found.

### Gaps
- I did not determine exactly which puni.sh author slug hosts Splatoon and Avarice. The download host is puni.sh, which is covered either way.

## Which repos are mirrors, reuploads, aggregators or otherwise undesirable?

### Takeaway
A large share of "DalamudPlugins" repos updated in 2026 are Chinese localization rebuilds, aggregators that re-list other authors' plugins, or bundles that include cheat-like tools. Exclude them.

### Cited Findings
Aggregators/mirrors (re-list many authors' plugins):
- NexusFFXIV/DalamudRepo `all-repo.json` (178 plugins, about 80 authors) and `common-repo.json` (106). — [repo](https://github.com/NexusFFXIV/DalamudRepo)
- JerryWester/FFXIV-Dalamud-Repo-Compiler (202 plugins, 82 authors); XenHat/dalamudrepo (105 plugins, 41 authors); iRobsie/DalamudRepoAggregator; Valgrifer/MergeDalamudRepo. — [JerryWester](https://github.com/JerryWester/FFXIV-Dalamud-Repo-Compiler), [XenHat](https://github.com/XenHat/dalamudrepo)
- LiangYuxuan/dalamud-plugin-cn-fetcher (51 stars; 32 plugins re-served via ghproxy for CN users). — [repo](https://github.com/LiangYuxuan/dalamud-plugin-cn-fetcher)
- theaseaturtle/dalamud-plugins (16 plugins labeled "官方原版", "official original", i.e. re-hosted copies). — [repo](https://github.com/theaseaturtle/dalamud-plugins)

Rebuilt/forked copies of other authors' plugins (CN/TC localization or "SP" forks), downloads from the mirror owner's forks:
- MeowZWR/DalamudPlugin (236 stars): Penumbra, Glamourer, Simple Heels, Customize+, Brio, Ktisis, Moodles and others, all downloaded from MeowZWR/* forks. — [repo](https://github.com/MeowZWR/DalamudPlugin)
- NiGuangOwO/DalamudPlugins (237 stars, 35 entries incl. BossMod Reborn and localized puni.sh plugins); zhouhuichen741/dalamud-plugins (72 stars, 24 CN-localized rebuilds: HaselTweaks, Lifestream, AutoRetainer, Pandora's Box...); blackappleD, Dragonw233, kaldigo, WayneXXDD, Shieldhelder, llcat11, ShiinaShiro7, iVeigar, eroubue, lsl1225, lllluqu, G-Yoka, Ookura-Risona, ffxiv-tc-port/DalamudPluginsTC, KiyuM1n/DalamudPlugins-TC, gn1394594329/DalamudPluginsTC-mirror, noidontwantowork ("Glamourer SP", "Slappy & Grabby SP"). — [NiGuangOwO](https://github.com/NiGuangOwO/DalamudPlugins), [zhouhuichen741](https://github.com/zhouhuichen741/dalamud-plugins), [ffxiv-tc-port](https://github.com/ffxiv-tc-port/DalamudPluginsTC)
- decorwdyun/DalamudPlugins (75 stars) mixes own CN tools (PFRadar, PFClassifier) with CN-translated forks of others (Accountant, Satisfier) and "FastDalamudCN"/"FuckDalamudCN". — [repo](https://github.com/decorwdyun/DalamudPlugins)

Cheat-like or ToS-hostile content (flag):
- Errerer/DalamudPlugins (46 stars) lists "FFXIVPVPAuto", "CharaCradThief", "NekoHackBox" alongside a re-hosted ARealmRecorded (ARealmRecorded appears by name on the ban list) and vnavmesh. — [manifest](https://raw.githubusercontent.com/Errerer/DalamudPlugins/main/pluginmaster.json), [ban list](https://raw.githubusercontent.com/goatcorp/DalamudAssets/master/UIRes/bannedplugin.json)
- Karlin-Z/DalamudPlugins (81 stars): KodakkuAssist and PvPSelector (CN raid assist/automation). Own work, but flagged for content. — [repo](https://github.com/Karlin-Z/DalamudPlugins)
- XIVSync client (DJ-Huntress/XIVSync-client): its own GitHub description is a community warning that it is "A Mare fork that claims to be transparent, yet hides the client code". — [repo](https://github.com/DJ-Huntress/XIVSync-client)

### Inferences
- Rebuilt CN/TC forks mostly exist because the CN/TC game clients lag the global client. They are not useful for a global-client directory and redistribute other authors' work.

### Gaps
- I did not check whether any repo distributes paid or cracked plugins. No manifest explicitly advertised paid plugins. Some CN repos link afdian (a donation/paywall site) in READMEs, which I did not audit.

## Are any candidates on Dalamud's ban list?

### Takeaway
The ban list is version-scoped: each entry bans versions at or below an `AssemblyVersion`, and some names are SHA-256 hashed. None of the recommended Tier A/B repos serves a banned version. Banned versions show up only in stale mirrors.

### Cited Findings
- Entries have the form `{Name, AssemblyVersion, Reason}`, e.g. PetRenamer ≤ 2.10.0.1. Hashed names include CustomizePlus (≤ 2.1.9.9), Brio (≤ 0.8.0.4), Glamourer (≤ 1.6.1.3), Penumbra (≤ 1.5.1.14), SimpleHeels (≤ 0.11.1.6) and Questionable (≤ 4.18). — [bannedplugin.json](https://raw.githubusercontent.com/goatcorp/DalamudAssets/master/UIRes/bannedplugin.json)
- Matching every manifest's InternalName (plain and SHA-256) and AssemblyVersion against the list found banned versions only in: ryon5541/dalamud-repo-up (API 9; includes MareSynchronos, banned to 99999.99999.99999 with the reason "Total removal"), SpudButters/dalamudrepocopy and stephenneale/DalamudRepoCollection (API 7 copies), cycleapple/DalamudPlugins-TW (API 13 copies of Brio, Glamourer, Customize+, Simple Heels), Cyf5119 (Mappy), LittleNightmare (UsedName), toshiya14 (Glamaholic), troddenfiend (XIVCombo), and Ottermandias/Glamourer's stale testing/repo.json. — [ban list](https://raw.githubusercontent.com/goatcorp/DalamudAssets/master/UIRes/bannedplugin.json)
- Muniilu/Bartender (a repo re-serving RulHolos' Bartender, which is listed by name on the ban list) is at API 15 and above the banned version. It is still a re-host. — [repo](https://github.com/Muniilu/Bartender)

### Inferences
- A current version above the ban threshold means the plugin is not blocked today. Still, re-hosts of plugins that Dalamud has had to version-ban (Bartender, ARealmRecorded) are poor directory candidates.

### Gaps
- lokinmodar/Echoglossian (124 stars, pushed 2026-12-14) is on the ban list by name. Its manifest was not captured by the probe, so I could not check whether its current version is above the threshold.

Dead/outdated repos (no API 15 plugin; brief): gamous/DalamudPluginsCN-Dev (363 stars, max API 8), jawslouis/MakePlacePlugin (API 11, pushed 2024-11), Etheirys/XAT (API 10), Nesb01t (API 8), tssailzz8/MyPlugins (API 14), wozaiha/DalamudACT (API 10), uiharuayako/DalamudPlugins (API 10, superseded by PantsPlugins), CordeliaMist/GagSpeak-OBSOLETE- (API 9), kaciexx/FFXIV_Vibe_Plugin (API 9), Bluefissure/Dalamud-OBS (API 13), saltycog (API 11), awgil/ffxiv_plugin_distribution (API 9), Cyf5119 (API 11), CondeSaheki/MeterWay (API 12), moewcorp (API 11), Glyceri/SilenceNoMore (API 14), and NightmareXIV's `pluginmaster_experimental.json` (API 9; the main pluginmaster.json is current). 113 manifests in total had no API 15 plugin. — [GitHub search](https://github.com/search?q=MyDalamudPlugins&type=repositories)

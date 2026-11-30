# Kittens Game — continuing project handoff

> **READ THIS FIRST in every new chat/session.** Last manually reconciled: **2026-11-30**. This is the **authoritative, maintained project handoff**. It is not a generated changelog and cannot update itself from a chat that is no longer running. Every future change to either app should update this file **in the same work session**. See [AGENTS.md](AGENTS.md) and the handoff CI check.

**Permanent URL:** https://github.com/kd40000-dot/KittensGame-WearOS/blob/live-sync-realtime/PROJECT_HANDOFF.md


## Current experimental direction: Physics Kittens Lab — PHONE ONLY (2026-11-30)

**Current user priority:** Focus on a **separately installable experimental phone APK**, not the watch app. The existing main phone app and its save must remain untouched. A new GitHub branch `experiment/physics-idle-phone` was created from the active phone baseline `live-sync-realtime`.

- **Signed experimental APK:** `Physics-Kittens-Lab-Experimental-v1007001.apk`, SHA-256 `ddeb7b6d175ea1b98d5a6f4e41d0467230c3366a3a091a81c96ee791c75b70b3`, 15,323,188 bytes. Saved to **ChatGPT Library → Kittens Game** under the same name. Android APK v2/v3 signing verifies; original certificate SHA-256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`. **Not yet physically tested on the user's Fairphone**.
- **New Android ID:** `com.balthazar.physicskittenslab`; separate launcher name **Physics Kittens Lab** and purple/green atom icon. Production remains `com.nuclearunicorn.kittensgame`; no uninstall or replacement is required. App data and WebView localStorage have independent package sandboxes. Android manifest provider authorities and signature-scoped custom permission are also renamed to avoid installation collisions, while compiled Java class names in DEX remain their original fully qualified names.
- **Engine baseline:** Exact customized signed phone **v1006129**, `Kittens-Phone-1.6.1-Numeral-Settings-v1006129.apk`, SHA-256 `a7936e780044245088949d911e8b077320532f0be53647e65d983c6355a8f27a`. Original 3 DEX files, `assets/public/game.js`, `js/calendar.js`, Iron Will science, background queue, numeral preferences and prior game logic are byte-for-byte unchanged in the experimental APK. Two HTML entry points load new `phone/physics-lab.js`. Experimental versionCode **1007001**; versionName remains **1.6.1**.
- **Sync protection:** The experiment replaces `phone/live-sync-phone.js` with an inert facade, so it cannot pair with/watch/control the real Cloudflare Live Sync session. It also disables the older Plan A GitHub token getter/setter (while retaining local Dracula/Iron Will behavior); production phone/watch saves cannot be overwritten by this clone through those sync paths. Experimental offline resource/status tracker remains local.
- **Physics prototype:** Tap **“⚛ Physics Lab”** in the lower corner of the cloned Kittens Game to enter its own full-screen Dracula-styled teaching/idle interface. Its four engineering problem gates are (1) measure river flow (20\,L / 10\,s = 2\,L/s = 0.002\,m^3/s), (2) use (P=\eta\rho g Q h = 58.86\,W) to commission an automated waterwheel, (3) compute (E=Pt = 2648.7\,J) to expand work storage from 1,000 to 20,000 J, and (4) use (\dot m = \eta P/(gh) \approx 0.408\,kg/s) to automate a water pump consuming 25 J/s. The panel has numeric answers with tolerance, optional hints, concept explanations, resource/upgrade costs, and actual energy-conserving idle production.
- Physics progress is stored only in the experiment's separate localStorage key `physics.kittens.lab.v1`. Elapsed-time offline catchup is limited to 8 hours per resume. Units and problem input are base-10 SI even when the underlying game's numeral settings use duodecimal glyphs; the lab panel is excluded from automatic DOM conversion.
- **Source and reproducibility:** [experimental branch](https://github.com/kd40000-dot/KittensGame-WearOS/tree/experiment/physics-idle-phone), [phone experiment README](https://github.com/kd40000-dot/KittensGame-WearOS/blob/experiment/physics-idle-phone/phone/physics-experiment/README.md), `phone/physics-experiment/physics-lab.js`, `no-live-sync.js`, `patch.py`, `build.py`, `test-physics-lab.cjs`, `test-package-isolation.py`. The private signing key/base APK are NOT committed. Private source archive `Physics-Kittens-Lab-Source-v0.1.zip` SHA-256 `476e987f2785b6862c75600375152d6e98a5126544020a3ead4f2bc9b906088e` in Library.
- **Verification:** Node physics progression, units, offline catchup, conservation and storage tests pass; Python side-by-side manifest/provider and Cloudflare/GitHub sync guards (idempotent patch) tests pass; [GitHub Physics Kittens Lab CI](https://github.com/kd40000-dot/KittensGame-WearOS/actions/workflows/physics-lab-tests.yml) passed, workflow run **46420955206**. APK ZIP integrity, alignment, v2/v3 signer digest and decoded manifest validated. No device launch/UI test, battery/foreground service test or installation coexistence confirmation yet.
- **Next:** Install the APK beside production on Fairphone, verify both icons and that production saves persist untouched, open physics lab and test each problem. Then design a larger unified physics progression with procedural problems, measurement/uncertainty, pendulum mechanics, thermodynamics, orbital and spacecraft problems, engineering optimization, and gradually replace the legacy Kittens-specific economy **only inside the experiment**. Track both the experimental branch and the production branch separately; do not switch the primary production APK's package.
- **Maintenance:** Update this canonical handoff on `live-sync-realtime` **and the experimental README/handoff on `experiment/physics-idle-phone`** after every future physics app change, including package/version, signed APK hash and test results. Do not claim automatic continuing work beyond a chat.


## 0. Fast start for a new ChatGPT conversation

Give the new assistant the permanent URL above and say:

> Review `PROJECT_HANDOFF.md`, `AGENTS.md`, the latest GitHub commits on the relevant branch, and the files linked from the handoff. Continue the Kittens Game phone/watch project from its current state. Preserve working functionality, signing identity and saves; update the handoff after every change. Never invent an APK link or claim physical-device tests you have not run.

**Do not start with the repository's default `main` branch**: it is older and is not the active phone line. Prefer the exact pinned upstream source revision, shipped APKs, and current branch heads over an earlier chat's unverified memory. Verify this document against new commits because it can become stale if someone circumvents the update rule.

## 1. Repository topology / version map

| Component | Current working branch / source | State as of 2026-11-20 |
|---|---|---|
| Phone app | `live-sync-realtime` | **Latest signed feature APK: v1006129** (app 1.6.1). Independent decimal/duodecimal and Arabic/custom-glyph settings, plus prior resource ETA, Iron Will science, Live Sync and background queue. **v1006130 is an in-place rollback** to v1006127 behavior. Physical testing pending. |
| Watch Iron Will HUD + Live Sync + duodecimal | `kittens-hud-ironwill-live-sync` | **Wear app 1.1.5**; custom glyphs added; build workflow patches versionCode **17 → 18**. Watch APK from CI has a temporary signing key; may not update the installed watch app. |
| Historical/default | `main` | Older split-out watch repository snapshot, **not** the authoritative current phone/watch build. |
| Core game engine source | `nuclear-unicorn/kittensgame` commit `781e379f79f1e7512d168849cba21ed111502644` | Pinned upstream source for watch build and reference for phone game logic. |
| Live Sync backend | `live-sync-realtime/live-sync` | Cloudflare Durable Object single-writer service. GitHub Plan A exists as older/fallback work. |
| Rollback branch, before background queue | `checkpoint-phone-v1006122-before-background-queue` | GitHub source checkpoint; v1006122 baseline APK saved in ChatGPT Library. |
| Rollback branch, before science feature | `checkpoint-phone-v1006123-before-science-tracker` | GitHub checkpoint for the state immediately before science work. |

**Important:** Most customized **phone HTML/game assets are inside the built APK**, not maintained as a full Android source tree in this repository. The `phone/` directory contains integration sources, patch scripts and release notes; some earlier modifications (e.g. Refine All and glyph hooks) are documented rather than preserved as directly executable patch files. Reconstruct from a known signed APK plus tracked patches, or migrate toward a reproducible complete source build. Do not assume `phone/README.md`'s old baseline SHA is the latest release.

## 2. User goals / immutable expectations

- User plays **Kittens Game**, especially **Iron Will**, on a **rooted, de-Googled Fairphone 6** running **LineageOS with microG** (phone Android 16 in latest build/testing discussion), and a **OnePlus Watch 2**, Wear OS 5. The watch is **not** de-Googled.
- Keep phone game baseline **1.6.1**, Wear game baseline **1.1.5** unless explicitly requested. Maintain game save compatibility and all working customization.
- **Never force uninstall** to upgrade: it would endanger user settings/saves. Maintain **same signing key and package name**, and increment Android `versionCode` for in-place upgrades. For downgrade, provide higher-versionCode rollback APK with old behavior when feasible.
- Real-time **phone/watch sync**: single canonical owner, mirror may display resources but **must not independently spend/purchase**, ownership transfer should not duplicate actions. Cloudflare Live Sync currently primary; GitHub Plan A/history exists.
- **Dracula theme**, Vietnamese localization, GitHub save/transfer controls, permanent phone resource status-bar chip with a cat icon (purple normal, Dracula green at full), and watch complications.
- **Duodecimal in-game display with custom Draft A modular cap/body glyphs** (PUA U+E000–U+E00B). Save data, numeric inputs, protocols, pairing codes, and calculations remain ordinary decimal machine values. In particular the **six-digit watch pairing code and its message must render decimal ASCII 0–9** (preserve leading zeros), not custom glyphs.
- User values **verified working APK links** and dislikes broken or speculative downloads. Never cite a sandbox path without verifying it exists in the current tool session. Library copies are under **ChatGPT Library → Kittens Game**, but Library paths themselves are not public download URLs.
- Ask only when genuinely needed. Do not claim a CI build proves the physical phone/watch behavior.

## 3. Phone release progression / current delivered artifacts

**Latest signed phone release (2026-11-30): v1006129**: `Kittens-Phone-1.6.1-Numeral-Settings-v1006129.apk`, SHA-256 `a7936e780044245088949d911e8b077320532f0be53647e65d983c6355a8f27a`. Independent number base (decimal 10 / duodecimal 12) and glyph style (standard Arabic 0–9, A/B for base-12 ten/eleven / custom Draft A PUA). Defaults remain duodecimal + custom; persisted locally only. Verified in-place signature SHA-256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`, v2/v3 ZIP/alignment; app package and game versionName unchanged. Only numeral formatter, mobile Options UI, and manifest versionCode changed; existing DEX, game engine, Iron Will science, ETA, Live Sync and other assets identical. Backed up in ChatGPT Library → Kittens Game.

**Latest in-place rollback v1006130:** `Kittens-Phone-ROLLBACK-PreNumeralSettings-v1006130.apk` SHA-256 `1b3696f6a0e7eb62283c6bc6a5ad50d78e1572f3f4936ddf73969db325ca6555`, identical game files to original v1006127, only Android versionCode 1006130 and signature changed; original private key, v2/v3 verified. Also in Library. Next feature APK should use versionCode **1006131+** for in-place updates even if rollback installed.

**Source checkpoint**: `checkpoint-phone-v1006127-before-numeral-preferences`. Full design and tests: [phone/NUMERAL-DISPLAY-SETTINGS-v1006129.md](phone/NUMERAL-DISPLAY-SETTINGS-v1006129.md). **Physical phone UI not yet tested**.
**Previous signed phone release (2026-11-20):** **v1006127** probabilistic resource ETA, `Kittens-Phone-1.6.1-Probabilistic-Resource-ETA-v1006127.apk`, SHA-256 `6ac1f716033e752b3a81db007c69ae219d63b4fcb1e1adfc458d3cfbea698814`; downloaded/generated and ZIP/alignment/APK v2-v3 certificate verified with the **original** private phone signing key. **Direct in-place update** on current custom package should be possible, no uninstall. Backed up under `/Kittens Game/` in ChatGPT Library. The original v1006125 core game scripts and all three DEX classes were preserved byte-for-byte; only event-ETA JS, two HTML script references and manifest versionCode changed. GitHub [release notes](phone/PROBABILISTIC-RESOURCE-ETA-2026-11-20.md).

**Matching rollback:** `Kittens-Phone-ROLLBACK-PreEventETA-v1006128.apk`, SHA-256 `eadef66016996edb40f5defe7c91e267714269c189d8798bb6af27121e67756c`, the exact pre-feature **v1006125 code and game assets** repackaged under **versionCode 1006128** for an in-place rollback from v1006127. Signed with the same key, tested ZIP/signature, saved in Library. **VersionCode 1006128 is NOT the newest feature version**; future app builds must use versionCode above **1006130** because the newer rollback now exists.

Source checkpoint: `checkpoint-phone-v1006125-before-event-eta`. The previously signed build kit was recovered privately in this session; no private signing key/password is committed to GitHub. To re-sign in a future chat, recover this same existing key privately. Source patch archive `Kittens-Phone-Probabilistic-Event-ETA-Source-Patch.zip` SHA256 `feb6a498f892762708dbcadfa0953c6c61e03c52dbf7ba28ecac814f9b32148e`.

**Earlier releases / checkpoints (do not confuse with newest feature APK):**

- **v1006125**: `Kittens-Phone-1.6.1-IronWill-Science-v1006125.apk`, SHA-256 `586a18b0f6696058a749333c8872beb1171e80624f278b69846a4bcf8363973d`. See [phone/IRONWILL-SCIENCE-TRACKING-v1006125.md](phone/IRONWILL-SCIENCE-TRACKING-v1006125.md). **Not confirmed by the user to have passed physical device testing yet.**
- **v1006126 is NOT the next feature release**: `Kittens-Phone-ROLLBACK-PreScience-v1006126.apk` deliberately restores **v1006123 game behavior** with a higher Android versionCode so it can install over v1006125, SHA-256 `832391dc5a76ab76f2e4d682fb8c8216cbd47dc7f946e3436bae57d087e178b0`. If installed, ask/check which behavior is actually running.
- **v1006123**: `Kittens-Phone-1.6.1-BackgroundQueue-v1006123.apk`, SHA-256 `8fac538bd8b870a0866b23f148d9d118c3c34aeb590299a6229878868ba0b4ea`. See [phone/BACKGROUND-QUEUE-v1006123.md](phone/BACKGROUND-QUEUE-v1006123.md).
- **v1006124**: `Kittens-Phone-ROLLBACK-PreBackgroundQueue-v1006124.apk`, pre-background-queue behavior at higher versionCode; see same background queue document.
- **v1006122**: `Kittens-Phone-1.6.1-Refine-All-v1006122.apk`, SHA-256 `d5a3f27eeada32aad312d159e2ef4beee7df5ecad03c66cf2c069aaf710e4319`. See [phone/REFINE-CATNIP-ALL-v1006122.md](phone/REFINE-CATNIP-ALL-v1006122.md).
- **v1006121**: `Kittens-Phone-1.6.1-Duodecimal-PairCodeDecimal-v1006121.apk`. Six-digit Live Sync pairing code + status text excluded from global dozenal renderer. See `phone/patch-pairing-code-decimal.py`.
- **v1006120**: `Kittens-Phone-1.6.1-Duodecimal-AllUI-v1006120.apk`. MutationObserver covers visible calendar/building/queue/log numbers. See [phone/DUODECIMAL-ALL-UI-v1006120.md](phone/DUODECIMAL-ALL-UI-v1006120.md).
- **v1006119**: first Draft A glyph font and `game.getDisplayValue` formatting. See [phone/DUODECIMAL-DRAFT-A.md](phone/DUODECIMAL-DRAFT-A.md).
- Previous phone features: cat-icon live notification, direct native WebView bridge, pairing and save handoff, Dracula, Vietnamese, Iron Will UI. Prior versions remain in Library.

**Phone APK signing certificate SHA-256** (verify on every build): `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`.

**Signing-key caution:** Original private phone PKCS12 signing material was recovered from an authorized **private** build kit for the v1006127 and v1006128 builds, but it is **not committed to GitHub**. Container paths/credentials from this chat may not be present next time. Do not regenerate a signing key and claim in-place upgrade; recover the existing private key, verify cert SHA-256, and do not publish credentials.

Library entries: `/Kittens Game/Kittens-Phone-1.6.1-Numeral-Settings-v1006129.apk`, `/Kittens Game/Kittens-Phone-ROLLBACK-PreNumeralSettings-v1006130.apk`, `/Kittens Game/Kittens-Phone-1.6.1-Probabilistic-Resource-ETA-v1006127.apk`, `/Kittens Game/Kittens-Phone-ROLLBACK-PreEventETA-v1006128.apk`, `/Kittens Game/Kittens-Phone-1.6.1-IronWill-Science-v1006125.apk`, `/Kittens Game/Kittens-Phone-ROLLBACK-PreScience-v1006126.apk`, `/Kittens Game/Kittens-Phone-1.6.1-BackgroundQueue-v1006123.apk`, `/Kittens Game/Kittens-Phone-ROLLBACK-PreBackgroundQueue-v1006124.apk`, plus earlier versions. Verify via Library list before referencing.

## 4. Phone: features and architecture

### 4a. Native resource notification

- `phone/resource-tracker-phone.js` samples current `game.resPool` selected resource and sends name/title/value/max/rate through `window.kittensTrackerBridge` (direct `@JavascriptInterface` bridge). It refreshes from live game values while active.
- Native Java in `phone/resource-tracker-native/src/com/nuclearunicorn/kittensgame/`: `ResourceTrackerDirectBridge.java`, `ResourceTrackerService.java`, `ScienceProjection.java`, `ResourceTrackerPlugin.java`, `ResourceTrackerBootReceiver.java`.
- Native foreground service ticks ~1 s, projects passive resources, presents Android 16 promoted ongoing status-bar chip if device supports it, **cat small icon** (`notification_cat` drawable), purple `#BD93F9` / green `#50FA7B` when full. Android/OEM may choose actual appearance.
- Prior failure: Capacitor `Plugins` proxy methods missing even though class was present; the **direct WebView JS interface** resolves this. Prior failure: patching only `index-mobile.html` omitted scripts from actual launch `index.html`; **verify both HTML entry points** on all builds.
- Native Java/DEX build GitHub Action: [build-phone-resource-tracker-native.yml](.github/workflows/build-phone-resource-tracker-native.yml). **The generated DEX is not a complete phone APK.**

### 4b. Queued purchase while backgrounded (v1006123+)

- `phone/background-queue-phone.js` records the first queued item's *all* resource prices, values, caps/rates + ownership. Native service checks projected affordability and signals `ResourceTrackerDirectBridge.requestBackgroundQueuePass()` ~at most once per 12 s.
- Bridge calls `WebView.evaluateJavascript` on the existing Activity's UI thread; it does **not** launch the Activity or independently spend. `KittensBackgroundQueue.runIfDue` checks hidden state, ownership, server canonical phone owner when configured; executes `game.time.calculateRedshift()`, `game.time.queue.update()`, save, Live Sync commit, and status chip refresh.
- **Limitations:** Android may freeze or destroy hidden WebView, preventing timely execution. Affordability projections may be stale with changing production, automation, seasons, caps. Fail closed when canonical owner cannot be confirmed; game catches up on reopening. **Not fully validated on user's hardware.**
- New science projection also included in queue affordability calculation for items costing science.

### 4c. Iron Will offline science (v1006125)

- `phone/science-tracker-phone.js` computes estimated *offline* science rewards from rare astronomy + meteors, using source rules from pinned `js/calendar.js`.
- Foreground astronomical events: random daily 0.0025 base probability + modifiers, manual Observe gets science; in Iron Will automatic timeout observation chance min 25% before bonuses. Celestial Mechanics gives **40 base science** per astronomy event in Iron Will instead of 25; with Mining + Celestial Mechanics meteors also give **15 base science**. Apply science ratio and relevant unlocks; Black Sky blocks rare astronomical events.
- Offline `Calendar.fastForward(daysOffset)` uses **deterministic rounded expected event counts**, unlike randomly rolled foreground events. `phone/patch-offline-science-calendar.py` adds persisted `kittensAstroCredit`/`kittensMeteorCredit` to avoid losing fractional event progress when 2-second/day redshift is split into small intervals. This *intentionally modifies* vanilla per-call rounding, so preserve the ledger for continuity and test save/load.
- Native `ScienceProjection.compute` updates the chip estimate while the WebView is asleep, with explicit `Estimated offline science` description. **Estimated is not confirmed saved science**; sync/real game is canonical. It is disabled when phone knows watch owns the save.
- Monitor science events, cap behavior, purchased technologies/costs, meteors, save/reload and watch handoff on real device. A stale owner state while backgrounded remains a risk.

### 4e. Probabilistic "to cap" and "to zero" time (SIGNED PHONE APK v1006127, 2026-11-20; physical UI untested)

- `phone/resource-event-eta.js` wraps the **existing native game.getDetailedResMap()** resource tooltip used in the phone's expanded resource rows; uses original localized `res.toCap`/`res.toZero` labels and `game.toDisplaySeconds()` formatting, with `~` for uncertain event times. Continuous-only resources are left unchanged. **Do not edit native notification ETA instead**; the requested feature is the in-game resource details panel.
- Calculates ETA from current continuous production/consumption **plus** all supported active discrete calendar event sources: astronomy science/star charts (auto-observed only), meteor minerals/iron/science (Mining, Prospecting, Celestial Mechanics, academy bonus), unicorn births/rifts, alicorn arrivals, ivory meteors, Iron Will zebra arrivals. Includes researched upgrades, effects, Iron Will modifiers, Black Sky and foreground/offline event reward differences.
- Computes first-passage expected waiting times for single-event sources and a deterministic-seeded Monte Carlo estimate with 384 trials for combined sources, falling back to average drift on very long horizons. Avoids erroneously treating one large event award as a continuous fractional accumulation. Manual Observe clicks are not predicted. Estimates may differ from deterministic offline fast-forward, especially in short intervals; existing offline science/event ledger remains unchanged.
- `phone/patch-resource-event-eta.py` installs the script once in **both** `assets/public/index.html` and `index-mobile.html` after the dozenal formatter; patch verified idempotent against actual v1006125 HTML assets.
- `phone/test-resource-event-eta.cjs` tests scientific/meteor/negative/mixed/time/loc/conditional scenarios. Tests and syntax passed in GitHub Action **44694049001**; `.github/workflows/export-plan-a-phone-assets.yml` also bundles implementation and installer.
- **Shipped as signed v1006127** using original signing key, cert SHA256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`. Preserves original game/DEX bytes; both phone HTML entry points load new event-ETA JS. Source tests and release validations passed; still needs physical device inspection, especially near event thresholds and mixed positive/negative passive rate. In-place rollback APK v1006128 restores v1006125 behavior.
- Code+details: [phone/PROBABILISTIC-RESOURCE-ETA-2026-11-20.md](phone/PROBABILISTIC-RESOURCE-ETA-2026-11-20.md). Rollback source branch: `checkpoint-phone-v1006125-before-event-eta`.

### 4d. Refining and duodecimal UI

- `Refine catnip` on Bonfire has added **All** action: spend floor(catnip / cost) batches, cost 100 or 50 with Advanced Refinement, wood ratio bonuses and one undo entry.
- In-game numbers use **base 12 Draft A PUA glyphs**; display-only. The 12 custom digits are generated from `body=d%4` and `cap=d%3` design, from separate math-workout-duodecimal project. Native Android chip uses its own system-rendered decimal formatting (not the in-game PUA glyph renderer).
- The global UI number converter must **exclude** six-digit Live Sync pairing codes/status, editable inputs, script/code, and identity/version/other special text as appropriate. Pairing codes stay exact decimal ASCII.
- See the release docs for per-file patch details; `phone/patch-pairing-code-decimal.py`, `phone/patch-offline-science-calendar.py`.

### 4f. Independent phone numeral display settings (signed v1006129; not physically tested)

- Options → Interface has **Number base** (decimal / duodecimal) and **Numeral style** (Arabic 0–9 with A/B for base12 digits ten/eleven / Draft A custom glyphs). They are independent, default to the original 12 + custom, and persist in per-device localStorage. They do not alter resources, mathematics, save objects or sync protocols.
- Reproducible source `phone/duodecimal-phone.js` (previously APK-only) wraps the native game formatting: base 10 uses original decimal functions, base 12 retains its original modulo 12 formatting; reversible WeakMap DOM text cache enables switching, with pending-write tracking to distinguish the observer's writes from external React updates even when the new raw value matches the previous display. Decimal + custom glyphs are converted only in DOM, avoiding double-conversion; native SI suffixes (`24K`) are supported.
- `phone/patch-numeral-preferences.py` installs the renderer and inserts a single `WNumeralDisplayOpt` into `assets/public/mobile/jsx/popups/options.jsx.js`, with an idempotent build test. `phone/test-numeral-settings.cjs` (11 passing tests) and `phone/test-options-ui.cjs` validate all combinations, text restoration, styling, storage, pairing exclusions and control state; phone asset CI runs the tests.
- Six-digit watch pairing codes and numeral-setting examples are excluded with `data-dozenal-skip`; **Android OS notification chip and Wear OS numeric complications remain unchanged/system decimal**. UI tests still needed on actual phone.
- All native DEX and other preexisting game scripts are byte-for-byte unchanged from v1006127. Same private signing cert verified, v1006129 update and v1006130 in-place rollback stored in Library. Source branch checkpoint `checkpoint-phone-v1006127-before-numeral-preferences`; [release notes](phone/NUMERAL-DISPLAY-SETTINGS-v1006129.md).

## 5. Watch app state

- Active watch implementation branch: `kittens-hud-ironwill-live-sync` (NOT the phone branch). Watch is **Wear OS 5 / OnePlus Watch 2**, app versionName **1.1.5**, app ID `com.balthazar.kittenswear`.
- Repo contains `.kittens-build/` source overlays, watch manifest and Java (`MainActivity.java`, `LocalGameServer.java`, complication classes, Live Sync service), bundled `wear.js`, `live-sync-wear.js`, `duodecimal-wear.js`, custom glyph-font installer, and workflow [kittens-hud-v2-build.yml](https://github.com/kd40000-dot/KittensGame-WearOS/blob/kittens-hud-ironwill-live-sync/.github/workflows/kittens-hud-v2-build.yml).
- Workflow reconstructs source from pinned upstream commit + overlay parts; concatenates `sync/live-sync-client.js`, `wear.js`, `live-sync-wear.js`, `duodecimal-wear.js`; appends Dracula CSS; runs Gradle.
- Wear engine **still declares GeckoView** (`org.mozilla.geckoview:geckoview:140.0.20250707120347`) in the checked watch branch's Gradle, with ABI `armeabi-v7a` for normal build. Do not assume a WebView migration was completed from prior ideas.
- v1.1.5 duodecimal build from GitHub Action run **43270508492** was produced; APK saved as `/Kittens Game/Kittens-WearOS-1.1.5-Duodecimal-DraftA.apk` in Library. **Critical watch signing bug:** CI creates **new ephemeral keystore each run**, so CI APK may fail in-place installation. Never tell user to uninstall to try it without backup. Preserve/recover correct signing key first.
- Watch uses **custom Draft A glyphs inside game**, but native watch-face complications and system-rendered numeric values remain outside that conversion. Complication consistency and ownership remain high-priority tests.
- User strongly prefers immediate reliable 0–100% fullness arc complications, correct after *both phone and watch actions*, Iron Will UI that hides unavailable huts/pastures/mineral axe, reliable reset/start and transfer save.
- Other watch branches `main`, `plan-a-github-sync` etc. have older/different source and builds; inspect branch carefully before changing.

## 6. Sync ownership and failure-prevention

- Live Sync documents: [live-sync/README.md](live-sync/README.md), [live-sync/src](live-sync/src), [sync/live-sync-client.js](sync/live-sync-client.js), [phone/live-sync-phone.js](phone/live-sync-phone.js).
- Single-writer Cloudflare Durable Object: **one canonical owner**, mirrors may display live values but cannot spend; transfer ownership via flush/commit/import. Cloudflare endpoint is set by actual app configuration (do not blindly use a stale hard-coded URL).
- Canonical ownership check in background queue must be performed **before** purchases, and fail closed if network/server unavailable. Do not let an asleep phone invent science or purchase while watch owns save.
- Device pairing: six-digit decimal ASCII code, even when all in-game quantity text is base 12. Do not expose user save, sync tokens, private keys in source or handoff.
- GitHub Plan A sync is older fallback; do not silently replace Live Sync with GitHub mailbox or local clipboard flow.

## 7. Rebuild, signing, verification workflow

**Phone** (only after recovering a verified base signed APK and existing signing identity):
1. Confirm last installed phone version/behavior and backed-up save; use Library source APK if current one is missing. Verify SHA, package ID and signing cert.
2. Decode base APK using apktool; update targeted `assets/public/...` and/or game scripts. Both `assets/public/index.html` and `index-mobile.html` must load all hooks in the correct order.
3. For native changes, compile Java sources with [CI native build workflow](.github/workflows/build-phone-resource-tracker-native.yml); insert resulting DEX appropriately. Ensure `notification_cat` resource and native class bridge, permissions and app manifest survive.
4. Increment Android versionCode **above every previously installed APK you intend to update** (rollbacks already use v1006130; **next code 1006131+** if the user might have installed that rollback). Keep `versionName 1.6.1` unless approved.
5. apktool build → zipalign → apksigner with **same private existing phone key** → `apksigner verify --verbose --print-certs` → ZIP integrity and manifest/asset/script checks. Do not ship a CI DEX zip as an APK.
6. Test science and event logic, empty/full queue, Live Sync phone vs watch ownership, pause/reopen, cat icon, status-bar values, six-digit decimal pairing, PUA glyphs, refine-all and undo. Separate tests you ran from tests that need the user's physical phone.
7. Save verified APK + optional in-place rollback to ChatGPT Library and provide only **exact sandbox paths verified in current runtime**. Update this handoff, release note, and any relevant checkpoints **before declaring work done**.

**Watch**:
1. Work from `kittens-hud-ironwill-live-sync`; follow its workflow and note pinned game commit.
2. Preserve 1.1.5 baseline/namespace; verify current signing identity rather than accepting CI's ephemeral key. Confirm actual ABI before optimization.
3. Verify sync and complication updates, pairing/reset, and custom font separately from successful compilation.
4. Update this canonical handoff and watch branch documentation whenever watch changes land.

**Other:** `cd live-sync && npm test` for backend tests; CI workflows are under `.github/workflows/`. Never publish credentials or key files.

## 8. Current known issues / work not yet proven

- **v1006129 numeral controls** have passed static and CI tests but not on-device Fairphone testing. Verify four options, restoring old text, native SI abbreviations, custom font, and the untouched decimal pairing code. If needed, install the **v1006130 rollback** without uninstalling.

0. **v1006127 probabilistic ETA APK** is now signed and installable, but **not yet physically tested on Fairphone 6**. Confirm “~” timing appears alongside the native “to cap”/“to zero” labels, mixed continuous/event timing and localized base-12 text display. Some event families such as temporal paradox void remain outside the model. If broken, in-place rollback **v1006128** restores exact v1006125 assets and native classes.

1. **v1006125 science model**: not yet physically tested on Fairphone 6; evaluate whether projected science agrees with actual values on reopen across many small background wake-ups, including Celestial Mechanics/meteor bonuses, caps, and queued spends.
2. **v1006123 queue executor**: hidden WebView may be frozen/killed; notification service cannot guarantee execution at affordability time. Avoid representing a projected value as an actual purchase.
3. **Live Sync ownership**: test phone↔watch transitions during long background periods. Verify no double purchases or phantom science; server canonical save must win.
4. **Watch signing**: temporary CI signing key prevents reliable upgrades; arrange persistent signing.
5. **Watch complications**: verify correct immediate values/caps after actions on both devices; watch UI glyph converter does not cover native complications.
6. **Phone project reproducibility**: consolidate patch-only APK modifications into a complete reproducible source/build pipeline to prevent losing earlier changes.
7. **Status-bar behavior**: some Android system behavior (promotion, chip tint, background scheduling) requires physical testing; honor reported device behavior rather than assuming static checks prove it.

**No user confirmation recorded yet** that v1006129 numeral UI, v1006127 event ETA or v1006125 offline science works correctly on the real phone, or that the duodecimal watch build upgrades in place.

## 9. Mandatory handoff upkeep after every future change

Each significant change (phone APK, watch APK, Live Sync server, complication, UI, tooling, signing strategy, rollback) must update this file **in the same task**:
- Change **Last manually reconciled** date, latest relevant branch/commit, versionCode, APK filename + actual SHA/cert, and whether released or only built.
- Document **exact files changed**, behavior and dependency changes, testing (unit/CI/on-device), remaining unknowns/regressions, any new checkpoint and rollback path.
- Rewrite stale “current” claims; preserve essential previous design decisions without expanding this into an unsearchable full chat transcript.
- Update matching release detail file(s). Add the handoff update in the same code-change commit or PR where practical. CI detects whether a code change omitted this file; it does **not** verify accuracy, automatically author new context, or block a direct push unless repository rules enforce required checks.
- If the relevant change was made only to a distributed APK or outside this GitHub repository, manually commit the change description here too. Otherwise the next chat **will not** have a complete handoff.

## 10. High-value source index

- Phone: [phone/NUMERAL-DISPLAY-SETTINGS-v1006129.md](phone/NUMERAL-DISPLAY-SETTINGS-v1006129.md), [phone/PROBABILISTIC-RESOURCE-ETA-2026-11-20.md](phone/PROBABILISTIC-RESOURCE-ETA-2026-11-20.md), [phone/README.md](phone/README.md) (historical), [phone/RESOURCE-STATUS-CHIP.md](phone/RESOURCE-STATUS-CHIP.md), [phone/BACKGROUND-QUEUE-v1006123.md](phone/BACKGROUND-QUEUE-v1006123.md), [phone/IRONWILL-SCIENCE-TRACKING-v1006125.md](phone/IRONWILL-SCIENCE-TRACKING-v1006125.md), [phone/REFINE-CATNIP-ALL-v1006122.md](phone/REFINE-CATNIP-ALL-v1006122.md), [phone/DUODECIMAL-ALL-UI-v1006120.md](phone/DUODECIMAL-ALL-UI-v1006120.md).
- Native source: [phone/resource-tracker-native/src](phone/resource-tracker-native/src).
- JS integration: [phone/duodecimal-phone.js](phone/duodecimal-phone.js), [phone/patch-numeral-preferences.py](phone/patch-numeral-preferences.py), [phone/test-numeral-settings.cjs](phone/test-numeral-settings.cjs), [phone/test-options-ui.cjs](phone/test-options-ui.cjs), [phone/resource-event-eta.js](phone/resource-event-eta.js), [phone/patch-resource-event-eta.py](phone/patch-resource-event-eta.py), [phone/test-resource-event-eta.cjs](phone/test-resource-event-eta.cjs), [phone/resource-tracker-phone.js](phone/resource-tracker-phone.js), [phone/science-tracker-phone.js](phone/science-tracker-phone.js), [phone/background-queue-phone.js](phone/background-queue-phone.js), [phone/live-sync-phone.js](phone/live-sync-phone.js).
- Server: [live-sync](live-sync), [sync](sync).
- Watch branch: https://github.com/kd40000-dot/KittensGame-WearOS/tree/kittens-hud-ironwill-live-sync
- Upstream pinned source: https://github.com/nuclear-unicorn/kittensgame/tree/781e379f79f1e7512d168849cba21ed111502644

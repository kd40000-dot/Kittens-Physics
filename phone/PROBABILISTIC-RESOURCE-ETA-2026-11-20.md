# Probabilistic resource ETA — phone source implementation (2026-11-20)

**Status: SOURCE IMPLEMENTED, TESTED, NOT SHIPPED AS APK.** No in-place-installable APK has been produced for this change, because the original private phone signing key is not available in the current session. The last signed phone APK is still **v1006125**, and the higher-versionCode **v1006126** is a rollback package that restores v1006123 behavior. Do not claim this event ETA is installed on the user's phone.

## Checkpoint
GitHub source rollback branch: `checkpoint-phone-v1006125-before-event-eta`.

## Added source
- `phone/resource-event-eta.js`: installs a wrapper around the game's native `game.getDetailedResMap(res)` function. It replaces the existing `to cap` or `to zero` text **only for resources with supported discrete events**, using the **same localized labels** (`$I("res.toCap")`, `$I("res.toZero")`) and native `game.toDisplaySeconds()` formatting. The output is prefixed `~` to signal that an event ETA is only an estimate. Continuous-only resources retain their original unmodified tooltip.
- `phone/patch-resource-event-eta.py`: idempotently copies the JS to `assets/public/phone/resource-event-eta.js` and inserts a script tag into **both** `assets/public/index.html` and `assets/public/index-mobile.html` after the custom glyph formatter. Run with the repo root intact: `python3 phone/patch-resource-event-eta.py <decoded-apk-dir>`.
- `phone/test-resource-event-eta.cjs`: Node unit tests exercising the live game-shaped interfaces and HTML output.
- `.github/workflows/export-plan-a-phone-assets.yml`: runs the test and exports the script and installer with recent companion sources. GitHub Actions run **44694049001**, success.

## Model

Source: pinned Kittens Game 1.6.1 `js/calendar.js` and `game.js`, commit `781e379f79f1e7512d168849cba21ed111502644`.

Probability per game day × awarded resource per event are included for:
1. Rare astronomical events (science and, after Astronomy, star charts). Auto-observation chance uses `calendar.getAstroEventAutoChance()`; **manual observation is not predicted**. Iron Will 25% minimum auto-observation; Celestial Mechanics gives 40 base astronomical science (25 without); scienceRatio and Astromancy/Chronomancy/starEventChance/timeRatio are included. Black Sky disables.
2. Meteor rewards (minerals, iron with Prospecting, science with Celestial Mechanics), gated by Mining, with Iron Will bonus, mineralogy/Academy bonus, and applicable science/mineral ratio. The version-specific foreground/offline differences in meteor science and iron bonuses are reflected.
3. Random unicorn births, unicorn rifts (with religion/Unicornmancy effects), alicorn arrivals, ivory meteors, zebra arrivals (including deterministic first Iron Will zebra when Archery unlocked).

Resource-rate estimate combines current **continuous resource production or consumption** and all supported active event types. The ETA is a deterministic-seeded Monte Carlo estimate of the mean *first passage* to the actual resource cap or zero (384 sample trajectories with rare event arrival gaps). Single homogeneous event sources have exact expected waiting-time calculations, and long horizons use an expected-drift approximation to avoid heavy UI work. It accounts for jumping over the cap in a single rare reward, instead of incorrectly using only `remaining / average gain`. Game day duration uses `calendar.ticksPerDay / game.getTicksPerSecondUI()`, which includes time acceleration. The model is display-only; no events, balances, saves, queue or sync data are changed.

The estimator intentionally uses **automatic** rather than guessed player observations. It estimates foreground probabilistic events and switches event reward conventions if `game.isPaused`; **offline fast-forward is deterministic and may differ in exact timing**. The old v1006125 offline fractional event ledger is unchanged. Other scripted/unlisted event classes (e.g., temporal paradox void) are not guessed: these sources retain existing native estimates. Multi-event and mixed positive/negative rates are **approximate, not guaranteed times**. Costs, policy changes, seasonal modifications and sync ownership changes can invalidate static estimates.

## Validated

- Node `phone/test-resource-event-eta.cjs` ran successfully in GitHub Actions (`Export Phone Sync Assets`, run 44694049001), including Iron Will 25-science ETA, 40 science Celestial Mechanics reward, meteor/academy interactions and offline differences, mixed-rate resource ETAs, negative continuous rate with positive events, native tooltip localization/style, Black Sky, unicorns, alicorns, zebra arrivals and high cap constraints.
- Node syntax check passed.
- `phone/patch-resource-event-eta.py` verified idempotently on extracted v1006125 HTML entry points; the script tag appears exactly once in both files and loads after duodecimal scripts.
- Source patch archive `Kittens-Phone-Probabilistic-Event-ETA-Source-Patch.zip` ZIP integrity verified, SHA-256 `feb6a498f892762708dbcadfa0953c6c61e03c52dbf7ba28ecac814f9b32148e`.
- **Not device-tested** and **not packaged as an in-place upgradable signed APK**.

## Release / signing prerequisite

The expected next feature versionCode should exceed **1006126**, because 1006126 already exists as the pre-science rollback APK. Increment versionCode while keeping package `com.nuclearunicorn.kittensgame`, versionName `1.6.1`, and signing certificate SHA-256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`.

The private phone signing keystore is **not in GitHub, nor available in the current file/container environment**. A new key will not allow an in-place update, and the user must not uninstall to try it. Future session: securely recover the original existing signing key / configure a private CI secret; use the signed v1006125 APK from ChatGPT Library as base; patch both HTML entry points, align, sign with original key, verify APK v2/v3 signature, and test on Fairphone. Do not store keystore passwords or signing keys in docs or GitHub source.

## Reference

Canonical current project state: [PROJECT_HANDOFF.md](../PROJECT_HANDOFF.md). Source checkpoint: `checkpoint-phone-v1006125-before-event-eta`.

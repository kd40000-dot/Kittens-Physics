# Probabilistic resource ETA — phone source implementation (2026-11-20)

**Status: SIGNED APK BUILT AND VERIFIED 2026-11-20; PHYSICAL DEVICE TEST PENDING.**

**Updated APK:** `Kittens-Phone-1.6.1-Probabilistic-Resource-ETA-v1006127.apk`
- VersionName `1.6.1`, versionCode **1006127**, package `com.nuclearunicorn.kittensgame`.
- SHA-256: `6ac1f716033e752b3a81db007c69ae219d63b4fcb1e1adfc458d3cfbea698814`.
- Android v2/v3 signatures valid; certificate SHA-256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5` **matches all preceding custom phone builds**. In-place installation is supported; do not uninstall.
- Backed up to ChatGPT Library: `/Kittens Game/Kittens-Phone-1.6.1-Probabilistic-Resource-ETA-v1006127.apk`.

**In-place rollback:** `Kittens-Phone-ROLLBACK-PreEventETA-v1006128.apk` contains the original **v1006125 code/assets** unchanged except AndroidManifest versionCode **1006128** and renewed APK signing. SHA-256 `eadef66016996edb40f5defe7c91e267714269c189d8798bb6af27121e67756c`. Also backed up in `/Kittens Game/`. Installing over v1006127 returns to the science-tracking release without deleting data.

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
- **Not device-tested**; APK now packaged and signed for in-place upgrade.

## Final APK build and signing (verified)

1. Verified baseline original v1006125 APK SHA-256: `586a18b0f6696058a749333c8872beb1171e80624f278b69846a4bcf8363973d`.
2. Recovered the **existing** private PKCS12 signing key from the user's **private authorized build kit** (outside GitHub). Verified its certificate digest before signing. The key and password **were not committed or published**.
3. Confirmed the patch JS and installer extracted from the existing source ZIP have the exact same Git blob SHA as source committed in `live-sync-realtime`.
4. Used `apktool d -s` on the original v1006125 APK to **preserve the original classes.dex, classes2.dex, and classes3.dex byte-for-byte**. Applied `phone/patch-resource-event-eta.py` to both HTML entry points and inserted `phone/resource-event-eta.js`. Updated `apktool.yml` to versionCode **1006127**; retained `versionName 1.6.1`.
5. Rebuilt using apktool, aligned with Android `zipalign -p 4`, signed with the original private PKCS12 signing key via apksigner, and verified Android v2 and v3 signatures, certificate match, zipalign and ZIP integrity. Re-decoded the signed APK to check version and Android package ID.
6. Compared signed APK contents to original v1006125: **all three DEX files, `assets/public/game.js`, calendar, all original duodecimal/science/queue/notification JS files were byte-for-byte unchanged**. Both `index.html` and `index-mobile.html` include the ETA script exactly once; no feature files were removed.
7. Built separate **v1006128 rollback** from the unchanged original v1006125 APK, with only AndroidManifest versionCode altered (and signature entries regenerated). Signed with same cert; APK signatures and byte-for-byte game content were verified.

**Remaining limitation:** no physical Fairphone 6 UI/ETA or background handling test has been performed. The event model provides probabilistic estimates, not guaranteed event times. Other rarer event classes outside the supported list are not included.

Original signing material is still **not in GitHub**. A future session must securely recover the same private key to produce any further in-place updates. Do not generate a different key or commit private credentials.

## Reference

Canonical current project state: [PROJECT_HANDOFF.md](../PROJECT_HANDOFF.md). Source checkpoint: `checkpoint-phone-v1006125-before-event-eta`.

# Kittens Game phone v1006125 — Iron Will science tracking

## Release
APK: `Kittens-Phone-1.6.1-IronWill-Science-v1006125.apk`
SHA256: `586a18b0f6696058a749333c8872beb1171e80624f278b69846a4bcf8363973d`
Same signing identity as v1006123: SHA256 cert `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`.
Source of game logic: pinned `nuclear-unicorn/kittensgame` source `781e379f79f1e7512d168849cba21ed111502644`.
Build: decodes the signed v1006123 APK, applies changes below, replaces classes3.dex with CI-compiled phone tracker native patch, increments versionCode to 1006125, repacks and signs with the user's original private signing key (not included in this repository).

## Science display

- `phone/science-tracker-phone.js` publishes a display-only science model when Science is selected in the status bar. The model reflects `getAreAstroEventsUnlocked()`, Black Sky, `getAstroEventAutoChance()`, 0.0025 base event chance, star event bonus, time ratio, Chronomancy and Astromancy, Iron Will, Celestial Mechanics, Mining, and meteor science. It uses the game's current scienceRatio effect and game-time cap.
- `phone/resource-tracker-phone.js` extends the native bridge snapshot payload with `offlineScience`, while keeping the ordinary resource polling unchanged.
- The native `ResourceTrackerDirectBridge` stores the model with the resource snapshot.
- `ResourceTrackerService` delegates to `ScienceProjection.compute()` for a projected resource-chip amount, using the same `Math.round(daysOffset)` and a 2-real-seconds-per-game-day conversion. The notification content explicitly labels pending offline science as estimated.
- When foregrounded (or Mirroring a watch-owned game), the model is disabled/absent; resource values are sourced from the game/sync.
- The queue affordability model now also includes `scienceModel`, so science-purchased queue entries can trigger from astronomy/meteor rewards, not just passive science-per-second production.

## Critical redshift fix

`phone/patch-offline-science-calendar.py` patches the actual `assets/public/js/calendar.js` inside the APK:
- Replace the two offline `Math.round(days * chance)` expressions for astronomy and meteors with a persistent fractional ledger using `Math.floor(oldFraction + expectedEvents + .5) - Math.floor(oldFraction + .5)`.
- Save/load `kittensAstroCredit` and `kittensMeteorCredit` in `calendar` data and reset both on game reset. Do not alter other random-event formulas, foreground events, or normal resource arithmetic.
- The goal is to prevent repeated short background redshift executions (from the v1006123 queue monitor) from repeatedly awarding zero astronomy science due to rounding truncation. This intentionally makes accumulated offline event counts consistent across fragmented calls, compared with original game per-call rounding.

## What was verified

- Node syntax checks for the patched calendar, tracker, queue, and science scripts.
- Tests of Iron Will baseline astronomy rate, Celestial Mechanics's 40 science/event, Mining+Celestial Mechanics's 15 science/meteor, fraction carry across many fragmented calls and save/reload, and watch-owner exclusion.
- GitHub Actions Java compiler: `Build Phone Resource Tracker Native Patch` run 44265138083 successful.
- APK ZIP integrity, zipalign, and Android signing v2/v3 verified with the unchanged certificate.
- APK includes `classes3.dex` (ScienceProjection) and both phone HTML entry points load the science model before the resource tracker.
- Not physically tested on the user's Android 16 Fairphone.

## Important limitation

A suspended or destroyed WebView cannot run the canonical simulation, and the native service's deterministic offline model cannot prove a saved game balance while it is sleeping. Status is **estimated** until the WebView executes game redshift and the real science pool is sampled. A concurrent remote watch ownership change may not be seen immediately by the phone service when its WebView is frozen; last confirmed remote science may be stale. In these circumstances, the app must not invent a confirmed balance.

The v1006123 APK remains in Library as a checkpoint. A separate `Kittens-Phone-ROLLBACK-PreScience-v1006126.apk` reinstalls that original v1006123 behavior byte-for-byte at the game/data level but with versionCode 1006126 for in-place installation (Android blocks installing lower version codes over higher ones). No uninstall is needed for either APK. Rollback APK SHA256: `832391dc5a76ab76f2e4d682fb8c8216cbd47dc7f946e3436bae57d087e178b0`.

Do not commit/distribute the signing key.

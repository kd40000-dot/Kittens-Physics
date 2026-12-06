# Kittens Physics mathematical input — standalone prototype 0.1

Stable game baseline: Alpha 47. This experiment is a different app (com.kittensphysics.mathinputprototype) and does not change or read game data.

MathLive is pinned to 0.111.4 (MIT). Build-time npm pack vendors the UMD bundle, fonts, optional sounds and license. No remote scripts or fonts at runtime, no INTERNET permission, no native JS bridge. The prototype uses three input modes: compact native numeric fields, a structured numerical expression field, and a symbolic/advanced notation field. KaTeX remains the planned static renderer in the game. This is an input editor only: no symbolic or numerical answer validation, no save changes, and no integration into the game.

## Phone test

Install APK from the Actions artifact. Enable airplane mode, open app, test native number entry, Next, structured fractions/powers, moving cursor through numerator/denominator, deletion, physical keyboard, copy/paste, switching themes, Greek/matrices/integrals, keyboard hide/show and switching focus. Verify ordinary numbers do not add a preview or shift fields; test long expressions and small screen layout. Use Load examples and optional exported-input diagnostics. Android WebView behavior must be confirmed on the target device.

Build uses a disposable prototype signing key, never the game key. Later test builds may require uninstalling only the prototype, not Kittens Physics. No game integration until device validation. The editor will not accept arbitrary LaTeX as a valid answer: a bounded conversion/validation adapter is a separate next phase.

## CI

Use Android SDK 36, Java 17, Node 22. Run bash build.sh. The APK includes all runtime assets, verifies its signature and absence of INTERNET permission. Browser smoke test uses Playwright Chromium with requests restricted to local server. Device keyboard testing remains manual.

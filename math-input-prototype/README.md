# Kittens Physics mathematical input — standalone prototype 0.3

Stable game baseline: Alpha 47. This experiment is a different app (com.kittensphysics.mathinputprototype) and does not change or read game data.

MathLive is pinned to 0.111.4 (MIT). Build-time npm pack vendors the UMD bundle, fonts, optional sounds and license. No remote scripts or fonts at runtime, no INTERNET permission, no native JS bridge. The prototype uses three input modes: compact native numeric fields, a structured numerical expression field, and a symbolic/advanced notation field. KaTeX remains the planned static renderer in the game. This is an input editor only: no symbolic or numerical answer validation, no save changes, and no integration into the game.

## Phone test

Install APK from the Actions artifact. Enable airplane mode, open app, test native number entry, Next, structured fractions/powers, moving cursor through numerator/denominator, deletion, physical keyboard, copy/paste, switching themes, Greek/matrices/integrals, keyboard hide/show and switching focus. Verify ordinary numbers do not add a preview or shift fields; test long expressions and small screen layout. Use Load examples and optional exported-input diagnostics. Android WebView behavior must be confirmed on the target device.

Build uses a disposable prototype signing key, never the game key. Later test builds may require uninstalling only the prototype, not Kittens Physics. No game integration until device validation. The editor will not accept arbitrary LaTeX as a valid answer: a bounded conversion/validation adapter is a separate next phase.

## CI

Use Android SDK 36, Java 17, Node 22. Run bash build.sh. The APK includes all runtime assets, verifies its signature and absence of INTERNET permission. Browser smoke test uses Playwright Chromium with requests restricted to local server. Device keyboard testing remains manual.

## 0.2 mobile integration regression checklist
The 0.1 phone report identified a clipped gray popup, unstable nested menus, oversized integral key, rounded-screen clipping, a misleading mode selector and Android IME appearing above MathLive on return. 0.2 disables the default context menu and automatic suggestion/environment popovers, uses a flat scrollable Insert dialog, custom compact keyboard pages and math-mode defaults, and manages native safe area and suspension explicitly. The app closes the keyboard on backgrounding, retains expressions in memory and requires a fresh tap after returning. Native numeric fields still use the Android IME. Check repeated taps, all keyboard tabs and the integral key, the last insert entry, selection insertion, system Back, background/foreground with each keyboard, small portrait and landscape viewports, physical keyboard and clipboard. Browser smoke coverage includes 320px width and simulated suspension; it cannot establish native inset or IME behavior. Prototype signing remains disposable; no game integration or game data changes.

## 0.3 universal keyboard
User confirmed 0.2 functional tests passed, but numerical fields lacked letters for bound-variable expressions, function labels clipped, rows were misaligned, tab tooltips persisted and external actions consumed space. 0.3 replaces MathLive's virtual keyboard with one app-owned responsive keyboard using the public MathLive insert/executeCommand API. All mathfields share numeric, alphabetic (shift), Greek and functions pages; no capability restriction by answer type. Shared fixed navigation, editing tools and flat Insert palette; no hover tooltips, no per-field keyboard/next buttons. Fixed 76px slots with internal overflow, same native safe-area and suspend/resume logic as 0.2. Native quantity inputs remain ordinary native-IME fields. No answer evaluation or game integration. Browser tests exercise real keys in every field, function label widths, stationary navigation, selection, undo, uppercase, palette and lifecycle. Validate full integral entry with bound variables, cursor movement and tall/long expressions on device, clipboard and small/landscape screens; no acceptance until device checks. Prototype signing still disposable.

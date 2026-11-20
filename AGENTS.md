# Wear OS Kittens Game — assistant instructions

The **single authoritative, long-lived project handoff** is here:
https://github.com/kd40000-dot/KittensGame-WearOS/blob/live-sync-realtime/PROJECT_HANDOFF.md

**Always read it first** along with the relevant latest source/commits on this watch branch. Do not rely on the default `main` branch (historical), old workflows, or claims that earlier features were already tested.

**After EVERY watch source/build, complication, glyph, sync, or signing change:**

1. Update the **canonical** `PROJECT_HANDOFF.md` on branch `live-sync-realtime` in the same work session. Capture changed paths and branch, actual watch version/build, testing, signing identity, release link if verified, new issues and rollback.
2. Keep 1.1.5 Wear OS versionName and `com.balthazar.kittenswear` identity unless requested otherwise; preserve Iron Will, Dracula, custom base-12 glyphs and real-time Live Sync.
3. **Important**: current CI `.github/workflows/kittens-hud-v2-build.yml` generates a fresh temporary signing key; an APK signed by CI may be rejected as an update over user's installed watch app. Never recommend uninstall without confirming backup and recovery.
4. Beware of preserving the single-writer sync model and immediate complication correctness after both phone and watch actions; no double purchases.
5. Never commit signing keys, secrets, save data, or tokens. Verify every APK and download path before sharing.
6. Tell the user if any part of the change is untested on a real watch.

There is one authoritative full handoff, not two copies. This branch has a `PROJECT_HANDOFF.md` redirect, not a second maintained summary.

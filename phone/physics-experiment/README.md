# Physics Kittens Lab — phone-only experimental fork

**Active branch:** [`experiment/physics-idle-phone`](https://github.com/kd40000-dot/KittensGame-WearOS/tree/experiment/physics-idle-phone)

**First signed experimental APK:** `Physics-Kittens-Lab-Experimental-v1007001.apk`

- New Android application ID: **`com.balthazar.physicskittenslab`**.
- Launcher label: **Physics Kittens Lab**; new atom launcher icon (Dracula purple, green core).
- Baseline: Kittens Game **phone 1.6.1**, customized production APK **v1006129**. No watch changes.
- Package versionCode **1007001** (experimental namespace). Same existing signing certificate SHA-256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`.
- Signed experimental APK SHA-256 **`ddeb7b6d175ea1b98d5a6f4e41d0467230c3366a3a091a81c96ee791c75b70b3`**, 15,323,188 bytes; backed up in ChatGPT Library `/Kittens Game/Physics-Kittens-Lab-Experimental-v1007001.apk`.
- Original production APK remains installed at `com.nuclearunicorn.kittensgame`. Do **not** uninstall it or overwrite the production build.
- No production Cloudflare or GitHub Plan A sync: experimental `live-sync-phone.js` is an inert adapter, and the Plan A GitHub token getter/setter are disabled. Local export/import is still available, but the experimental local data is independent. Do not import your production save into the experiment unless intentionally testing import behavior.

## Physics idle game prototype (v0.1)

Open the **⚛ Physics Lab** button at the bottom of the cloned game's screen. It opens a separate full-screen Dracula-style teaching/idle panel, not a replacement for the old Kittens Game tabs. Its progress is stored under `physics.kittens.lab.v1` in the **experimental app's isolated Android WebView storage**. The normal Kittens game resource pool and save file are unaffected by this lab. Physics problems and answer entry use decimal SI units, even when the underlying Kittens UI uses duodecimal glyphs.

The user wanted a text-based physics idle game in which real physics problems and understanding **gate new production technology** rather than merely award points. This initial vertical slice implements an engineering chain in which measurement unlocks calculation, calculation unlocks renewable power, and power is then spent on lifting water:

| Experiment | Problem to solve | Automation unlocked | Game resources |
|---|---|---|---|
| 1. Measurement | `20 L / 10 s = 2 L/s = 0.002 m³/s` | Doubles observations earned per tap | Observations |
| 2. Waterwheel | `P = ηρgQh = 58.86 W` | +58.86 J/s automatically | Stored mechanical work (J) |
| 3. Storage | `E = Pt = 2648.7 J` | Expands work reservoir 1,000 → 20,000 J | Stored work (J) |
| 4. Pump | `dm/dt = ηP/(gh) ≈ 0.408 kg/s` | Spends 25 J/s to raise ≈0.408 kg/s | Lifted water (kg) |

Each experiment has a typed numerical answer, error tolerance of ~1.5%, units, an optional hint and an explanation displayed on success. It costs observations and sometimes stored work to unlock apparatus. Production is based on elapsed **real** time with up to 8 hours offline credit per resume; the pump spends real energy rather than creating water for free. A local-only reset is offered. **This is a prototype, not a full physics curriculum or a wholesale conversion of Kittens Game**.

## Reproducing the signed APK

Source files in this directory:

- `physics-lab.js` — physics equations, progression, persistent state, background catch-up and UI.
- `no-live-sync.js` — safe disabled Live Sync facade to prevent touching the canonical phone/watch save.
- `patch.py` — idempotent conversion of a **decoded** phone APK to the new package, app label, unique provider authorities, disabled sync, and added Physics Lab entry in both HTML pages. Keeps existing `com.nuclearunicorn.kittensgame.*` class names because those compiled Java classes remain in the original DEX.
- `build.py` — end-to-end local decode → patch → change icon/versionCode → build → zipalign → sign → verify recipe. Requires Python Pillow, apktool and Android build-tools, and **a private existing signing keystore**. Secrets must not be committed.
- `test-physics-lab.cjs` — physics, unlocks, energy conservation, offline credit and persistence tests.
- `test-package-isolation.py` — package/permissions/provider isolation, sync safeguard, idempotency and both HTML page checks.

Example (paths are examples, provide real local paths):

```sh
node phone/physics-experiment/test-physics-lab.cjs
python3 phone/physics-experiment/test-package-isolation.py

# The signing password must be provided securely via environment variable.
python3 phone/physics-experiment/build.py \
    --base-apk /private/Kittens-Phone-1.6.1-Numeral-Settings-v1006129.apk \
    --apktool /tools/apktool.jar \
    --zipalign /tools/zipalign \
    --apksigner /tools/apksigner.jar \
    --keystore /private/kittens-custom.p12 \
    --output /tmp/Physics-Kittens-Lab-Experimental-v1007001.apk
```

The **source branch does not contain signing material or the full prebuilt customized phone Android project**; rebuilding requires the signed baseline APK and existing key from the authorized private kit. The app was tested with Node and Android APK static/signature checks, **not yet installed or tested on the user's Fairphone 6**.

## Next iterations

Focus only on the **experimental phone APK**. Planned features, subject to testing and new user decisions: richer procedural numerical/conceptual challenges and mastery checks; an actual Kittens-style resource/research tree rather than an overlay; pendulum period measurements `T=2π√(L/g)`; heat-engine and thermodynamic constraints; electronics and electromagnetism; orbital velocity, escape velocity, rocketry and thermal radiator designs; later quantum and particle physics. Keep physical units, measurable constraints and energy/mass conservation central to progression. Preserve the production app completely untouched while experiments are tested.

**Canonical cross-branch handoff:** [`PROJECT_HANDOFF.md` on live-sync-realtime](https://github.com/kd40000-dot/KittensGame-WearOS/blob/live-sync-realtime/PROJECT_HANDOFF.md). Update it and this document after each experimental change.

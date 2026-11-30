# Physics Kittens Lab — experimental PHONE fork

> **Phone-only experiment.** This branch builds a separate Android application, `com.balthazar.physicskittenslab`, so the normal Kittens Game app and its saves remain untouched. No watch changes. The current signed clone is **v1007001**, with a physics problem-gated idle prototype. Start with [the physics lab's README](phone/physics-experiment/README.md) and [the project handoff](PROJECT_HANDOFF.md).

**[Open the Physics Lab implementation](phone/physics-experiment/)** · [Test workflow](.github/workflows/physics-lab-tests.yml)

---

# Kittens Game for Wear OS

> **Ongoing phone + watch project:** Start with [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md) and [AGENTS.md](AGENTS.md). The handoff records current APK versions, checkpoint branches, signing, build steps, sync rules, tests and outstanding issues. Read it **before editing code**; update it after every change.

> **Branch warning:** `live-sync-realtime` is the active phone/sync branch; `kittens-hud-ironwill-live-sync` is the active watch source. Default `main` is historical.

Standalone Wear OS build project for Kittens Game, including the complication support and offline build overlay previously stored on the `kittens-wear-build` branch of `Anki-Android`.

The original pre-split branch tip remains preserved in `kd40000-dot/Anki-Android` at `backup-pre-cleanup-2026-10-04--kittens-wear-build`.

Current imported source: `4610d5c9a7557109bef35ec7044698c916e4c6e9` (Kittens Wear 1.1.5).

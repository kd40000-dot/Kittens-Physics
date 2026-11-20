# Instructions for future coding assistants — Kittens Game

**Mandatory first step:** Read [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md) in full before editing any phone, Wear OS, sync, build, or notification code. Recheck the latest branch commits and relevant source before assuming the handoff is up to date.

## Required on every development task

1. Identify whether the work belongs to the **phone branch** `live-sync-realtime`, the **watch branch** `kittens-hud-ironwill-live-sync`, or the Cloudflare Live Sync service. `main` is an old snapshot; never silently replace newer code with an old branch.
2. Preserve current package, signing certificate, versionName baseline, save compatibility, Live Sync single-owner rules, Dracula, Vietnamese, Draft A duodecimal glyphs and decimal ASCII six-digit pairing codes, cat notification icon, Refine All, background queue, and science changes unless the user explicitly asks to change them.
3. For dangerous/high-impact changes create a rollback checkpoint and a safe in-place downgrade path if feasible. Avoid uninstalling app/reinstalling with a new key.
4. Run relevant tests, inspect final APK contents, verify versionCode, align/sign with the **existing** key (not a generated new key), confirm expected signing cert, and mark physical-device behavior as unverified unless it was actually tested.
5. **Update `PROJECT_HANDOFF.md` as an integral part of every change**, preferably in the **same commit/PR** as changed files, even if the user did not mention the handoff. Include the date, branch, exact versions/build hashes/links or Library paths when verified, files touched, behavior, decisions, tests, known limitations, checkpoint, and suggested next steps. Correct outdated statements rather than appending contradictory updates.
6. If the change affects the watch branch, update the canonical handoff **on `live-sync-realtime`** too. If writing directly to the watch branch, consult its local instructions first and commit the canonical handoff update before reporting completion.
7. Changes made to binaries outside GitHub must still be documented in the canonical handoff; the handoff CI checker only observes Git changes.
8. Never commit signing keys, passwords, device tokens, Cloudflare credentials, personal saves, or other private data. Never invent or reuse a sandbox download path from a previous tool session; verify it exists.

## Handoff continuity contract

The goal is for a new ChatGPT conversation to resume from the repo alone. Treat the handoff as a maintained **project state document**, not a one-time summary. A code change is **not fully completed** until the handoff reflects it.

The GitHub Actions workflow `handoff-check.yml` detects whether code changes on the active phone branch also touch `PROJECT_HANDOFF.md`. This check **does not generate or validate the handoff content**. For real enforcement, configure repository rules to require the check on pull requests/merges.

## Additional references

- [Phone science release](phone/IRONWILL-SCIENCE-TRACKING-v1006125.md)
- [Phone background queue release](phone/BACKGROUND-QUEUE-v1006123.md)
- [Resource status notification](phone/RESOURCE-STATUS-CHIP.md)
- [Live Sync](live-sync/README.md)
- [Watch active branch](https://github.com/kd40000-dot/KittensGame-WearOS/tree/kittens-hud-ironwill-live-sync)

If information is missing or a claimed build cannot be verified, **say so and update the handoff to identify that uncertainty** rather than guessing.

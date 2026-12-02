# Kittens Physics — ongoing handoff

## Baseline
Alpha 29 remains the approved checkpoint. Alpha 39 is a candidate based directly on Alpha 29, versionCode 1006140, same package/signing certificate. Alpha 30–38 are excluded. Notifications and resource forecasting experiments are paused. Standalone native tracker remains isolated on experiment/native-resource-tracker. No game notification changes in Alpha 39.

## Alpha 39: Scientific Notebook foundations
Implemented in js/science.js (KGNotebook), mobile/jsx/tabs/research.jsx.js, mobile/jsx/viewport.jsx.js, mobile/css/ui.css, English and both Spanish i18n catalogs. Registry saved in physicsProgress.notebook, version 1. Stable generator coordinates preserve the first supported example per model/question family/curated mathematical entry. A correct live prediction unlocks a building model, a correct live answer unlocks a worked result. No developer preview discoveries. No fabricated discoveries from historical aggregate counts or legacy completion flags. Existing v4 evidence migrates. Existing physics save/reset handling preserves notebook records and bookmarks without restoring construction effects. Covers 22 building project models, 6 shared mathematical entries, and worked results from other existing question-based investigations. Search, filters, bookmarks, math rendering, source provenance and live source links. Historical sources are references only; full experimental archive remains future work. No new research gates, effects or production balancing.

## Verification
30 live notebook cases across all 22 models, including failed predictions, preview isolation, save migration/load, reset, bookmarks and worked steps. Browser test using bundled React and KaTeX with mocked game state: empty state, discovery, search, math, bookmark, filter, source navigation. Regression tests: 3900 seeded projects, 900 Spanish comparisons, 3300 review cases / 20041 designs, 1350 observation datasets, 66 field pairs and developer UI. APK signature and exact changes verified. Android runtime still untested.

## Next
User tests Alpha 39 on phone, installed over existing app without uninstalling. Research → Scientific Notebook. Verify search, entries, bookmarks and reload; old completed history without evidence may not produce entries. Keep Alpha 29 checkpoint until explicitly approved. Next phase after validation: experimental archive, raw measurements, hypotheses/prediction records, plot settings and incomplete history. Then engineering archive, contextual references, derivations, notes and advanced knowledge progression. No notification work unless requested.

## Artifacts
Alpha39 signed APK and source patch ZIP supplied in conversation. Source patch includes changed sources, unified diffs, build script, tests and detailed handoff. Source and APK bytes are not committed here. Do not share signing key or clear game data.

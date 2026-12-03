# Kittens Physics — ongoing handoff

## Baseline
Alpha 39 (Scientific Notebook foundations, versionCode 1006140) validated by user 2026-12-03; now approved checkpoint. Alpha 40 candidate (1006141) built directly from Alpha 39. Alpha 29 pre-notebook recovery baseline; Alpha 30–38 excluded. Notifications and resource forecasting paused. Standalone native tracker remains isolated. Same package and permanent certificate; no native changes.

## Alpha 39: Scientific Notebook
Registry in physicsProgress.notebook v1, stable generator coordinates, 22 building models, six shared math entries and worked results. Correct prediction or verified answer required; no preview/aggregate-history discoveries. Search, filters, bookmarks, math rendering, source provenance and live source links; persistent save/reset.

## Alpha 40: Experimental Archive
KGExperimentArchive in js/science.js wraps save/state/nextRun and KGDiscovery.submit. physicsProgress.experiments v1, one record per seed/run/building. Original observations and controlled trials, accepted event log, valid rejected hypotheses at log position, predicted and actual results, status, plot settings. Deterministic replay reconstructs numeric data only for recorded configurations, validates imports; preserve v1 generator behavior for future archive compatibility. Existing live Alpha39 logs migrate; no reconstruction of lost historic logs, rejected hypotheses or old plot settings. Initial record when actual investigation opened (legacy design excluded until Begin discovery project). Retains unfinished and completed records across resets without restoring active designs/bonuses. No developer preview records. 3000 records and 128 rejected hypotheses per record, limit flagged; existing 512 event limit unchanged.

Research → Scientific Notebook → Experimental Archive. Search/filter current, archived, completed, incomplete; notebook model/math entry links to available source record; objective/conditions, original data, submitted hypotheses, prediction tests, confirmed law only after successful prediction. Historical observations read-only; same existing plot widget permits reanalysis and stores axis/range/filter/scale/grouping, derived expressions, model overlay, drafts. Safe parser validates imported expressions. Save on plot changes debounced, flush on unmount. Research remains visible with archive even if no current investigations. 36 new strings in English and both Spanish catalogs. No changes to research gates or gameplay. Engineering history/comparison, personal notes, CAS and non-building quiz experiment records not yet implemented.

## Verification
30 archive lifecycle cases across all 22 models (including rejected hypotheses, predictions, plot persistence, completed/incomplete resets, migration, malformed import, preview isolation); real bundled React/KaTeX browser tests with mocked game state for archive navigation, incorrect evidence, no premature confirmed model, plot persistence and historical navigation. Existing 30 notebook cases and notebook UI, 3900 seeded projects, 900 Spanish comparisons, 3300 review cases / 20041 designs, 66 field pairs, 1350 plotting datasets and developer UI pass. APK integrity, exact changed entries and same signature verified. Android runtime for Alpha40 untested.

## Next
User tests Alpha40 on phone over Alpha39. Check archive migration, trial, rejected hypothesis/failed prediction, plot adjustments and reopening; optional backup save export/import/reset. After validation, engineering archive (design specifications, effects and tradeoffs, revision history, comparison; no bonus restoration). Later contextual references, derivations, notes and advanced progression. Notifications remain paused.

## Artifacts
Alpha40 signed APK and source patch ZIP supplied in conversation; changed sources, diffs, build script, tests and detailed handoff. Source and APK bytes not committed here. Never share signing key or clear game data.

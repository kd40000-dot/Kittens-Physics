# Kittens Physics

Dedicated repository for the Kittens Physics project (The Standard Model).

## Stable checkpoint

Alpha 29 is the sole stable game development baseline, per the decision on 2026-12-02. Future game changes must start from the original Alpha 29 build, not Alpha 30–38. The later resource forecasting, notification tracking and notification cleanup experiments are retained for reference only; do not carry them forward without explicit approval.

## Separate experiments

The standalone native Android resource tracker remains isolated on `experiment/native-resource-tracker`. Its successful cloud build does not constitute approval to integrate it into the game. Keep the Alpha 29 game baseline unchanged during any separate prototype testing.

## Recovery notes

A development checkpoint change does not downgrade an installed APK or remove notification records already stored on a device. Android may reject installation of the original Alpha 29 APK over a newer version. Preserve game saves and do not uninstall or clear app data to roll back without a verified backup.

Legacy WearOS and phone project files are removed from the active main branch. Earlier commits remain in Git history for recovery.

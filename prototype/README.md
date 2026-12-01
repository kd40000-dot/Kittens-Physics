# Native resource tracker prototype

Standalone simulated resource tracker. Alpha 37 is not modified. No access to game saves or game signing material.

Cloud build: open the Actions workflow, select the latest successful run, download Resource-Tracker-Prototype, extract the APK and install. The prototype uses an independent ephemeral test signing key; uninstall only the prototype before installing a subsequent build if signatures differ.

Grant notifications, Live Updates and exact alarms when available. Start the capped scenario (full at 70s, limit at 180s), leave the app and lock/unlock the phone. Check percentage chip, progress bar, quiet updates, milestone alerts, LIMIT, one persistent tracker, and Stop tracking. Repeat for uncapped, simultaneous and longer tests. Diagnostics show promotion eligibility, actual promotion, service state and notification counts.

The Android system decides whether to promote the status chip and when alarms are delivered. Doze may defer alerts even with exact alarms. Only milestone alarms request CPU wake. A force stop terminates tracking. The forecast is a deterministic simulation, not game mechanics.

This branch ports the previously prepared standalone prototype to an SDK 36 CI build; native device tests remain pending.

# MuleSoft simulator acceptance checklist

Start from a fresh browser profile or **Reset Lab**. Use demo values for each exercise.

| # | Acceptance criterion | How to verify |
|---|---|---|
| 1 | Module navigation | Open all nine module tiles from Workspace and each module from the nine-dot switcher. |
| 2 | Flow editing | Add a processor by dragging from Mule Palette, drag to reorder, edit its properties, and verify the change in Configuration XML. Delete with the button or Delete key. Verify Problems marks a missing required field. |
| 3 | DataWeave live output | Change the JSON and script, then check the preview after 300 ms. Exercise fields, objects, case functions, concat, conditionals, map, filter, now, and default. Enter unsupported syntax and check the subset help. |
| 4 | Runtime lifecycle | Deploy to Sandbox, scale to two replicas, send a burst, then stop, start, and restart. Filter/search logs or enable live tail. Remove `kafka.bootstrap` and retry deployment to observe Failed. |
| 5 | Event routing and error handling | Run JACKPOT, BIRTHDAY, and TIER_UPGRADE and verify their different destinations. Toggle QSC Offline, exhaust an Until Successful scope, compare Continue and Propagate under MANUAL ACK, and inspect the DLQ and redelivery. |
| 6 | Gateway policies | Send a request without client ID for 401, deny a source IP for 403, and exceed five allowed requests in ten seconds for 429. Confirm policy order, removal, and pending contract actions. |
| 7 | Alert rules | Create an error-count rule with threshold three and trigger four failures. See a toast and Alert history. Also exercise the Failed, CPU, and idle-clock conditions. |
| 8 | Guided lessons | Follow all 12 exercises in Lessons. Confirm the progress reads 12 complete and zero skipped. |
| 9 | Guide and accessibility | Verify the action description, highlighted next step, and timestamped Event Log. Switch through all guide levels in English and Traditional Chinese. Open the glossary, use keyboard focus, and check the read-only Deploy tooltip. |
| 10 | Companion data import | Export actual messages from the Confluent lab, paste them into Import JSON, and verify preserved partition/offset and a matching correlation trace in Runtime Logs and Visualizer. |
| 11 | Browser support | Open directly from disk and load the hosted HTTPS app in latest Chrome and Edge. Check navigation and event handling at 1,024 px, local persistence, no elevated console errors, and no external app requests. |

The runtime HTML is under 500 KB. The deployed app loads without a build step, and simulator timers pause while the tab is hidden. Each of the two log views retains up to 1,000 lines.

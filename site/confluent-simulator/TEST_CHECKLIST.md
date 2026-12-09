# REQ-01 acceptance checklist

Run with a fresh lab in current Chrome and Edge. Test the hosted URL and open the HTML directly. Check at 1024 px and inspect the browser console.

| Check | Expected result |
| --- | --- |
| Navigation and display | All nine cluster pages and both environment cards open. Tables show the seeded topics, brokers, group, subject, connectors, ACLs and broker defaults. |
| Topic lifecycle | Reject a duplicate or invalid name, zero partitions and ISR above RF. Create a three-partition topic, edit retention, reload, and delete only after typing the correct name. |
| Producer and browser | `PAT-001` hashes to partition 4 of six or partition 1 of three. The next same-key message increments the offset. Keyless messages rotate. Inspect headers, JSON and filters. |
| Lag and chart | Stop the group while traffic runs. Confirm log end minus committed offset per partition and sum the results. Chart updates within two seconds. Restart and confirm it drains. |
| Consumer controls | Add and remove a member, observe Rebalancing and updated assignment, and verify resets require an Empty group. Exercise earliest, latest, a numeric offset and time. |
| Avro compatibility | Evaluate added and removed fields with and without defaults, a field type change and an added enum symbol under BACKWARD, FORWARD and FULL. Exercise JSON Schema registration and schema-aware production. |
| Failures and recovery | Fail one broker, then two. Stop a consumer, reject a schema mismatch, remove an ACL, fail the JDBC source and fill disk. Inspect each state and restore operation. |
| Guided lessons | Complete all ten lessons through their actions, verify auto-check and replay. Try Skip step and confirm the list separately records skipped work. |
| Guide and log | Verify actions produce visible feedback and timed log entries. Switch through the six language and level selections and open a local glossary card. |
| Reset and limits | Verify persistence on reload, clean demo data after reset and no simulator traffic while hidden. Verify the 500-record cap, size under 400 KB, no external requests, focus indicators and no console errors. |

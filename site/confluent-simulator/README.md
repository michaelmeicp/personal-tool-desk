# Confluent Platform (Simulator)

A browser-only learning lab for event streaming with Kafka, Kafka Connect, Schema Registry and a fictional resort integration. All records, credentials and endpoints are simulated.

## Run the lab

Open `index.html` in Chrome or Edge, either from GitHub Pages or directly from disk. The lab uses one HTML file with no build step, dependencies or external requests. The GitHub Pages repository copies the existing `site/` directory into its hosting output.

- Choose **Lessons** for guided exercises or use the sidebar to explore. The Guide Panel explains actions, points to the next step and records the event log.
- Use the Guide Panel to switch between Beginner, Intermediate and Expert in English or 繁體中文. **Learn more** opens a local glossary card.
- In **Overview**, start simulated traffic and watch throughput and consumer lag. Open **Show integration view** to see the MDH → Kafka → MuleSoft → QSC/FWI hand-off. The view can export the latest 20 retained celebration events as JSON.
- Use **Simulator Control** to inject, inspect and recover each fault. **Reset Lab** restores both environments and clears all saved simulator state and lesson progress. Local file storage depends on the browser’s file-origin settings.

## Lessons

| Lesson | What you do |
| --- | --- |
| Tour the cluster | Visit Overview, Brokers and Topics. |
| Create your first topic | Create `lab.test` with three partitions. |
| Produce and find a message | Produce and open a record with key `PAT-001`. |
| Keys and ordering | Compare five records with one key and five with distinct keys. |
| Consumer lag | Let lag exceed 50, then restart and drain it below 5. |
| Rebalance | Add a member and observe changed partition assignments. |
| Schema evolution | Validate a change with a default and one without a default. |
| Broker failure | Fail broker 2, inspect ISR and recover it. |
| Access denied | Remove the MuleSoft topic READ grant, observe the failure and restore it. |
| MGM end-to-end | Send a JACKPOT and observe the simulated QSC and FWI outputs. |

## Simulation rules

Keyed records use unsigned FNV-1a over UTF-8 modulo the partition count. Keyless records rotate across partitions. This partitioner is a teaching choice. The consumer commits the next position to read. The lag formula is log-end offset minus committed offset. Each partition retains at most 500 records and keeps offset numbers after cleanup.

The Avro editor implements the REQ-01 change matrix. The JSON Schema validator and SQL parser support a teaching subset, and replica recovery rejoins ISR immediately. Connection settings, DB errors, security credentials and output triggers are local examples.

[Kafka replication](https://docs.confluent.io/kafka/design/replication.html) · [Schema evolution](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html)

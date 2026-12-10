# MuleSoft Anypoint Platform Learning Simulator

Use a browser-only lab to design an API, build a Mule flow, deploy it to simulated runtime replicas, and trace a Confluent celebration event to Q-SYS BGM and FWI/Poppulo signage.

[Open the GitHub Pages lab](https://michaelmeicp.github.io/personal-tool-desk/mulesoft-simulator/) · [Confluent companion lab](https://michaelmeicp.github.io/personal-tool-desk/confluent-simulator/) · [Acceptance checklist](TEST_CHECKLIST.md)

## Run the lab

Open the link above or double-click `index.html` in Chrome or Edge. Everything in this folder’s HTML runs in the browser. Changes are stored locally for the browser and origin you use. **Reset Lab** restores the original examples and clears progress.

1. Open **Event Injector** and send the default JACKPOT event to the running Sandbox example. Switch the drawer to **Endpoints** to see both devices react.
2. Open **Code Builder / Studio** and experiment with processors. Choose **Run (local)** to test the draft, or choose **Runtime Manager → Deploy application** to deploy a snapshot. In Event Injector, use **Execution target** to switch between the local runner and the selected deployment.
3. Switch to **Simulator Control** to inject failures. Follow message IDs in **Runtime Manager → Logs** and **Visualizer**. Use **Reset Lab** when you want to restart the exercises.

## Lessons

| Lesson | What to do |
|---|---|
| Platform tour | Visit five modules through the app switcher. |
| Design an API | Edit the QSC contract, try its mock, and publish version 1.0.0 to Exchange. |
| First flow | Run a local Kafka flow and make an event reach a Logger. |
| Transform | Run a Transform Message or apply a valid DataWeave playground script to it. |
| Routing | Send JACKPOT and BIRTHDAY events through their Choice routes. |
| Call endpoints | Deliver QSC and FWI commands using HTTP Request processors. |
| Deploy | Run a fresh deployment in Sandbox and a two-replica deployment in Production. |
| Failure + retry | Wrap the QSC request in Until Successful, set QSC Offline, and exhaust the retry scope. |
| Error handling | Compare On Error Continue with On Error Propagate and retain a failure in the DLQ. |
| Protect the API | Apply Client ID Enforcement and Rate Limiting and trigger 401 and 429. |
| Monitor | Create an error-count alert with threshold 3 and trigger it. |
| MGM end-to-end | Import companion messages, find one ID in Runtime Logs, and open that same trace in Visualizer. |

## Lab details

- Kafka import accepts an array of Confluent records with a `value` object and metadata such as `partition`, `offset`, `key`, and `headers`. It also accepts plain event objects. A record requires an `eventId`, `eventType`, and a valid example `zone`.
- DataWeave supports a documented teaching subset. Configuration XML illustrates how Mule 4 components are assembled. Connection definitions and credentials are examples for learning.
- A QSC System API call represents the path to Q-SYS. The socket processor illustrates QRC. FWI/Poppulo is a separate simulated HTTP API. Real interface details require vendor and architecture confirmation.
- Each simulated failure can be inspected through logs, status or alerts. Use the Event Injector’s redelivery button after addressing a MANUAL acknowledgement failure. Enabling idempotency suppresses a repeated delivery to a destination that already succeeded for the same event ID.
- The guide and glossary support English and Traditional Chinese. The product controls use English.

# Development action items

Backlog for a future production-oriented iteration. Priorities are hypotheses, not commitments.

| Priority | Item | Acceptance criteria |
|---|---|---|
| P0 | Define event and disposition schema | An alert, evidence item, classification, action, note, and status have stable typed fields; allowed transitions are documented. |
| P0 | Validate workflow with cloud security engineers | At least one representative task walkthrough covers prioritization, locating evidence, and recording an outcome; findings and limitations are documented before changing priorities. |
| P1 | Persist auditable alert decisions | A saved decision records actor, timestamp, prior/new status, classification, action, and notes; reload preserves the record. |
| P1 | Add provider evidence adapters | AWS sign-in evidence is mapped to a common event model; missing/late evidence is clearly identified and source-linked. |
| P1 | Implement accessible, tested interactions | Keyboard users can filter, open, classify, validate, and resolve; state changes have announced feedback; automated tests cover valid and blocked transitions. |
| P2 | Measure triage outcome metrics | MTTA, MTTR, documentation completeness, and incorrect closure rate have agreed event definitions, denominators, and dashboards before baselines are reported. |
| P2 | Add handoff and review controls | Uncertain cases route to a named review queue; escalation context is retained and a reviewer can record a decision. |

## Prototype acceptance checklist

- Filter inbox by severity and status; inbox order defaults to Critical → Low.
- Open the AWS login and see consistent account, user, timestamp, region, IP, and events.
- Required classification, response action, and notes block resolution when absent.
- A confirmed threat cannot resolve until containment verification is checked.
- Resolve requires a classification, response action, and notes; confirmed threats also require verification. Dismiss requires a benign classification and documented action/notes; escalation requires a reason. Status changes and per-alert decision drafts survive reload without mixing between alerts.

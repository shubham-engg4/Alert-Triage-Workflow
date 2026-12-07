# Alert triage workflow

## Proposal

A focused three-step workflow helps a cloud security engineer move from a prioritized alert queue to a contextual investigation and a documented disposition. The core demonstration is a suspicious AWS console login (`ALT-2841`) with a first-seen location and subsequent access-key creation. It remains a hypothesis-driven prototype: no user-research findings, operational baselines, or impact improvements are claimed.

## Proposed features

1. **Alert inbox:** Severity-first sorting, severity/status filters, search, provider and timestamp context, plus visible status. Makes queue selection legible without adding a separate dashboard.
2. **Investigation:** Alert summary, potential impact, affected identity/account/region, a chronological evidence timeline, and suggested validation checks. Guidance is explicitly not automated action.
3. **Resolution:** Genuine threat / benign / uncertain classification, response action, decision notes, remediation verification for a confirmed threat, and resolve, dismiss, or escalate outcomes. Status persists in the inbox and browser storage.

## MoSCoW prioritization

| Priority | Scope | Reasoning |
|---|---|---|
| **Must have** | Severity-ordered inbox; severity and status filters; one connected investigation/resolution flow; relevant evidence and resource context; documented classification/action/notes; confirmed-threat remediation verification; status changes and local persistence; required-field validation. | These are the minimum to demonstrate informed triage, a durable decision, and the complete requested workflow. |
| **Should have** | Search, visible source and confidence context, suggested checks, escalation reason, dismiss action, clear status feedback. | These reduce friction and clarify handoff, while remaining compact and understandable in a prototype. |
| **Could have** | Additional provider-specific evidence fields, keyboard-friendly shortcuts, richer audit history, saved filter views. | Useful extensions after observing where analysts lose time; not needed to validate the three-screen concept. |
| **Won't have (this scope)** | Backend, authentication, external APIs, AI, automatic remediation, broad dashboards, live cloud data. | Explicitly out of scope; they add operational and trust complexity without helping evaluate the workflow concept. |

## Success measures (to validate, not results)

Instrument timestamps and disposition records in a future pilot; compare against an agreed baseline and segment by severity/provider.

- **MTTA — Mean Time to Acknowledge:** Mean time from alert creation to first recorded investigation/acknowledgment. Lower can indicate faster queue pickup, but must be read with alert quality and workload.
- **MTTR — Mean Time to Resolve:** Mean time from alert creation to documented final disposition. Segment confirmed incidents from benign/uncertain cases; faster is not better if closure quality falls.
- **Documentation completeness:** Share of closed alerts containing a classification, an action, and decision notes (and remediation verification when threat is confirmed). Report as a percentage against all eligible closures.
- **Incorrect closure rate:** Share of closed alerts later reopened or independently judged misclassified, over audited closures. Agree a review process and observation window before interpreting.

No sample size, baseline, target, or measured improvement is asserted here. A prototype cannot establish any of these outcomes.

# Three-minute narration script

**0:00–0:25 — Problem**  
Cloud security engineers can receive more alerts than they can investigate at once. Context may live in several places, and a severity label alone does not explain what to check or what a safe closure looks like. These are problem hypotheses for this assignment, not validated research findings. The goal here is a small, connected workflow that makes a decision easier to inspect and document.

**0:25–0:50 — User and prioritization**  
The primary user is Jordan, a cloud security engineer responsible for suspicious activity and remediation handoffs. The inbox puts severity first, then lets Jordan filter by severity and status or search for a resource. In a production tool, severity is a triage signal, not proof of malicious activity.

**0:50–1:35 — Investigate**  
I’ll open the fictional Critical AWS sign-in alert. The identity is `prod-admin` in a production account. The illustrative evidence shows a first-seen Bucharest source, a successful MFA challenge, console access, and an access key created shortly afterward. These events raise concern, but the activity is still unconfirmed. The impact summary keeps the potential risk visible; the resource card anchors the account and region; the timeline presents the evidence together. Suggested checks ask the engineer to confirm with the owner and inspect session and key use. They are guidance only—the prototype does not connect to AWS or take action.

**1:35–2:10 — Resolve and hand off**  
Next, the engineer classifies the activity as a genuine threat, benign, or uncertain; selects the action taken; and writes decision notes. A confirmed threat requires a remediation-verification check before resolution. Dismissal records a benign disposition, while escalation asks for a reason and changes the inbox status. Required-field validation prevents an empty or undocumented close. The updated status returns to the inbox and persists locally in this browser.

**2:10–2:45 — Priorities and success measures**  
The must-haves are the three connected screens, evidence context, documented disposition, safe validation, and status persistence. Search, suggested checks, and escalation improve usability; integrations, AI, and automated remediation are out of scope. A future pilot should measure mean time to acknowledge, mean time to resolve, documentation completeness, and incorrect closure rate. Each needs agreed event definitions and a baseline; this prototype reports no measured improvement.

**2:45–3:00 — Close**  
This is a fictional-data prototype to test whether a focused, evidence-led workflow is clear. The next step is a task walkthrough with cloud security engineers, followed by refinement based on observed friction—not assumed results.

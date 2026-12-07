# Problem and primary user

## Problem statement

Cloud security engineers can face a high volume of cloud alerts, investigation details spread across tools, and response steps that are not clearly connected. Together, these conditions can make it harder to prioritize work, assess an alert with enough context, and leave a reliable record of the outcome. This is a problem hypothesis for this assignment, not a finding from validated user research.

**Product objective:** Reduce investigation friction and support informed, documented alert resolution through one focused workflow.

## Primary persona

**Jordan Davis — Cloud Security Engineer**

- **Responsibility:** Triage suspicious cloud activity, investigate affected identities and resources, coordinate containment, and document decisions.
- **Needs:** A severity-ordered queue, relevant evidence alongside resource context, practical checks, and a clear way to record and hand off a decision.
- **Friction hypothesis:** Alert context can be fragmented; severity alone cannot establish whether an event is malicious; closures may lack enough reasoning for the next analyst.
- **Desired outcome:** Make a defensible decision with the available evidence and a useful response record, without losing the alert's place in the queue.

## Primary scenario

Alert `ALT-2841`, **Unusual console sign-in**, is a Critical AWS alert in the fictional Acme Cloud production account. The mock CloudTrail evidence describes a first-seen Bucharest sign-in for `prod-admin`, MFA success, and an access-key creation five minutes after the sign-in. It is intentionally suspicious but unresolved at entry: the engineer must validate with the account owner and examine session and key use before classifying it. All addresses, account identifiers, resources, and event data are illustrative.

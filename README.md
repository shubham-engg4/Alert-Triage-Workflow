# Sentinel — Alert triage workflow

A desktop-first, fictional-data prototype for a cloud security engineer to prioritize, investigate, and document a suspicious cloud alert. Built as a Product Management Trainee take-home assignment.

> **Scope note:** This is a workflow concept, not a production security product. It uses local mock data, makes no cloud-provider calls, and does not perform remediation. Problem statements are hypotheses; no user research, baselines, or measured outcomes are claimed.

## Project overview

The prototype connects exactly three screens:

1. **Alert inbox** — severity-first queue, search, severity/status filters, timestamps, provider, and current status.
2. **Alert investigation** — potential impact, affected AWS identity/account/region, a chronological CloudTrail-style evidence timeline, and suggested validation checks.
3. **Alert resolution** — threat/benign/uncertain classification, response action, validated notes, confirmed-threat remediation verification, resolve/dismiss/escalate actions, and status updates.

The primary scenario is fictional alert `ALT-2841`, a suspicious AWS console login for `prod-admin` followed by access-key creation. Alert status and per-alert triage drafts persist using browser local storage.

## Documentation

- [Problem statement and persona](./docs/problem-and-persona.md)
- [One-page product write-up and MoSCoW priorities](./docs/product-writeup.md)
- [Development backlog and acceptance criteria](./docs/development-action-items.md)
- [Three-minute narration script](./docs/video-script.md)
- [Annotated SVG wireframes and Figma import notes](./wireframes/README.md)

## Screenshots

Previews are provided as editable, standalone SVGs:

- [Alert inbox preview](./screenshots/01-alert-inbox.svg)
- [Alert investigation preview](./screenshots/02-alert-investigation.svg)
- [Alert resolution preview](./screenshots/03-alert-resolution.svg)

## Run locally

Requirements: Node.js and npm.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Verify production compilation with:

```powershell
npm run build
```

To clear the prototype's saved alerts and resolution state, clear site data/local storage for the local Vite origin. There is no backend.

## Interaction checklist

- Inbox sorting defaults to Critical → Low. Search and severity/status filters update the rows.
- Select an alert row to enter its investigation. Continue to resolution, or return to the inbox.
- Resolution requires a classification, response action, and at least 12 characters of notes. Confirmed threats additionally require containment verification.
- Resolve requires a classification, response action, and notes. Dismissal requires a benign classification, action, and notes; escalation requests a reason. Each outcome updates the inbox status.
- Reload the page to confirm inbox status and per-alert draft resolution fields persist locally.

## Submission notes

The SVG wireframes can be imported and edited in Figma; no Figma project or public link is included. Capture final browser screenshots if raster PNGs are required by the submission portal. The narration script is prepared for recording, but no video is recorded or hosted here. Add a repository link only after publishing this project; none is fabricated.

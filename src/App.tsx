import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight,
  Bell, Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Cloud,
  FileCheck2, Filter, Globe2, KeyRound, LayoutDashboard, LockKeyhole,
  MoreHorizontal, Search, Shield, ShieldAlert, ShieldCheck,
  X,
} from "lucide-react";

type Status = "New" | "Investigating" | "Resolved" | "Dismissed" | "Escalated";
type Severity = "Critical" | "High" | "Medium" | "Low";
type Classification = "Genuine threat" | "Benign activity" | "Uncertain" | "";
type Alert = {
  id: string;
  name: string;
  severity: Severity;
  provider: string;
  timestamp: string;
  status: Status;
  resource: string;
  region: string;
  summary: string;
};
type ResolutionDraft = { classification: Classification; action: string; notes: string; verified: boolean };
type SavedState = { alerts: Alert[]; resolutions: Record<string, ResolutionDraft> };

const initialAlerts: Alert[] = [
  { id: "ALT-2841", name: "Unusual console sign-in", severity: "Critical", provider: "AWS", timestamp: "10:42 AM", status: "New", resource: "prod-admin · 4821-••••-9012", region: "us-east-1", summary: "Console access from a first-seen location followed by credential activity." },
  { id: "ALT-2838", name: "Public S3 bucket policy", severity: "High", provider: "AWS", timestamp: "10:18 AM", status: "Investigating", resource: "customer-exports-prod", region: "us-west-2", summary: "A storage policy may allow public reads of customer exports." },
  { id: "ALT-2834", name: "Privileged role assumption", severity: "High", provider: "AWS", timestamp: "9:56 AM", status: "New", resource: "role/DeployRunner", region: "eu-west-1", summary: "A privileged role was assumed outside the deployment window." },
  { id: "ALT-2829", name: "Failed login burst", severity: "Medium", provider: "Azure", timestamp: "9:12 AM", status: "New", resource: "identity/finance-ops", region: "global", summary: "Repeated authentication failures detected for one account." },
  { id: "ALT-2822", name: "Security group changed", severity: "Low", provider: "GCP", timestamp: "8:41 AM", status: "Resolved", resource: "network/staging-web", region: "us-central1", summary: "An ingress rule changed on a non-production network." },
];

const storageKey = "sentinel-triage-state-v1";
const severityOrder: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const timeLine = [
  { time: "10:47:31 AM", title: "Access key created", detail: "CreateAccessKey · initiated from the same IP address", icon: Activity },
  { time: "10:42:18 AM", title: "ConsoleLogin succeeded", detail: "AWS Console · user: prod-admin · source 198.51.100.24", icon: LockKeyhole },
  { time: "10:41:07 AM", title: "MFA challenge passed", detail: "Virtual MFA device · session duration: 12 hours", icon: KeyRound },
  { time: "10:40:53 AM", title: "New source location observed", detail: "Bucharest, Romania · no prior sign-ins from this location", icon: Globe2 },
];

function loadSaved(): SavedState | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as SavedState;
  } catch (error) {
    console.error("Could not read the saved triage state.", error);
    return null;
  }
}

function App() {
  const saved = useMemo(loadSaved, []);
  const [alerts, setAlerts] = useState<Alert[]>(saved?.alerts ?? initialAlerts);
  const [selectedId, setSelectedId] = useState("ALT-2841");
  const [screen, setScreen] = useState<"inbox" | "investigation" | "resolution">("inbox");
  const [resolutions, setResolutions] = useState<Record<string, ResolutionDraft>>(saved?.resolutions ?? {});
  const [severityFilter, setSeverityFilter] = useState("All severities");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [search, setSearch] = useState("");
  const [classification, setClassification] = useState<Classification>(saved?.resolutions?.["ALT-2841"]?.classification ?? "");
  const [action, setAction] = useState(saved?.resolutions?.["ALT-2841"]?.action ?? "");
  const [notes, setNotes] = useState(saved?.resolutions?.["ALT-2841"]?.notes ?? "");
  const [verified, setVerified] = useState(saved?.resolutions?.["ALT-2841"]?.verified ?? false);
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<"escalate" | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ alerts, resolutions } satisfies SavedState));
    } catch (error) {
      console.error("Could not save the triage state.", error);
      setNotice("Changes could not be saved in this browser.");
    }
  }, [alerts, resolutions]);

  useEffect(() => {
    setResolutions((current) => ({ ...current, [selectedId]: { classification, action, notes, verified } }));
  }, [selectedId, classification, action, notes, verified]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const selectedAlert = alerts.find((alert) => alert.id === selectedId) ?? alerts[0];
  const filteredAlerts = alerts
    .filter((alert) => severityFilter === "All severities" || alert.severity === severityFilter)
    .filter((alert) => statusFilter === "All statuses" || alert.status === statusFilter)
    .filter((alert) => `${alert.name} ${alert.id} ${alert.provider} ${alert.resource}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || timeToMinutes(b.timestamp) - timeToMinutes(a.timestamp));

  function updateStatus(status: Status, message: string) {
    setAlerts((current) => current.map((alert) => alert.id === selectedId ? { ...alert, status } : alert));
    setNotice(message);
    setScreen("inbox");
  }

  function resolveAlert() {
    if (!classification) { setNotice("Choose a classification before resolving."); return; }
    if (!action.trim()) { setNotice("Record the action taken before resolving."); return; }
    if (notes.trim().length < 12) { setNotice("Add resolution notes (at least 12 characters)."); return; }
    if (classification === "Genuine threat" && !verified) { setNotice("Verify remediation before resolving a confirmed threat."); return; }
    updateStatus(classification === "Uncertain" ? "Escalated" : "Resolved", classification === "Uncertain" ? "Alert escalated for further review." : "Alert resolution saved to the inbox.");
  }

  function selectAlert(alert: Alert) {
    const draft = resolutions[alert.id] ?? { classification: "", action: "", notes: "", verified: false };
    setSelectedId(alert.id);
    setClassification(draft.classification);
    setAction(draft.action);
    setNotes(draft.notes);
    setVerified(draft.verified);
    setAlerts((current) => current.map((item) => item.id === alert.id && item.status === "New" ? { ...item, status: "Investigating" } : item));
    setScreen("investigation");
  }

  const stepIndex = screen === "inbox" ? 0 : screen === "investigation" ? 1 : 2;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setScreen("inbox"); }}>
          <span className="brand-mark"><Shield size={19} strokeWidth={2.2} /></span>
          <span>sentinel<span className="brand-dot">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch"><span className="workspace-icon">A</span><span className="workspace-copy"><strong>Acme Cloud</strong><small>Security workspace</small></span><ChevronDown size={15} /></button>
        <div className="nav-section">OPERATIONS</div>
        <button className="nav-item muted-nav"><LayoutDashboard size={17} /> Overview</button>
        <button className={`nav-item ${screen === "inbox" ? "active-nav" : ""}`} onClick={() => setScreen("inbox")}><Bell size={17} /> Alert inbox <span className="nav-count">{alerts.filter((alert) => alert.status === "New").length}</span></button>
        <button className="nav-item muted-nav"><Cloud size={17} /> Cloud assets</button>
        <button className="nav-item muted-nav"><FileCheck2 size={17} /> Audit log</button>
        <div className="sidebar-bottom">
          <div className="help-card"><CircleHelp size={17} /><div><strong>Need a hand?</strong><small>View triage guidance</small></div><ArrowUpRight size={14} /></div>
          <button className="profile-button"><span className="avatar">JD</span><span className="profile-copy"><strong>Jordan Davis</strong><small>Security engineer</small></span><MoreHorizontal size={17} /></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div className="crumb">Security operations <span>/</span> <strong>Alert triage</strong></div><div className="topbar-actions"><span className="env-pill"><span /> Production</span><button className="icon-button" aria-label="Notifications"><Bell size={17} /><i /></button><span className="avatar top-avatar">JD</span></div></header>
        <div className="page-content">
          <div className="heading-row"><div><div className="eyebrow">CLOUD SECURITY · TRIAGE WORKFLOW</div><h1>{screen === "inbox" ? "Alert inbox" : screen === "investigation" ? "Investigate alert" : "Resolve alert"}</h1><p className="page-subtitle">{screen === "inbox" ? "Prioritize what matters. Keep every decision in context." : screen === "investigation" ? "Review the evidence, assess the impact, and decide what happens next." : "Document your decision and leave a clear response trail."}</p></div><button className="quiet-button" onClick={() => setNotice("This demo uses fictional alerts and local browser storage.")}><CircleHelp size={15} /> Workflow guide</button></div>
          <div className="workflow" aria-label="Alert triage steps">
            {[["01", "Alert inbox"], ["02", "Investigate"], ["03", "Resolve"]].map(([number, label], index) => <button key={number} className={`workflow-step ${index === stepIndex ? "current-step" : ""} ${index < stepIndex ? "completed-step" : ""}`} onClick={() => index === 0 && setScreen("inbox")}><span className="step-number">{index < stepIndex ? <Check size={13} /> : number}</span><span>{label}</span>{index < 2 && <span className="step-line" />}</button>)}
          </div>
          {screen === "inbox" && <Inbox alerts={filteredAlerts} allAlerts={alerts} search={search} setSearch={setSearch} severityFilter={severityFilter} setSeverityFilter={setSeverityFilter} statusFilter={statusFilter} setStatusFilter={setStatusFilter} onSelect={selectAlert} />}
          {screen === "investigation" && <Investigation alert={selectedAlert} onBack={() => setScreen("inbox")} onNext={() => setScreen("resolution")} />}
          {screen === "resolution" && <Resolution alert={selectedAlert} classification={classification} setClassification={setClassification} action={action} setAction={setAction} notes={notes} setNotes={setNotes} verified={verified} setVerified={setVerified} onBack={() => setScreen("investigation")} onResolve={resolveAlert} onDismiss={() => { if (classification !== "Benign activity") { setNotice("Classify this alert as benign before dismissing it."); return; } if (!action.trim()) { setNotice("Record the action taken before dismissing."); return; } if (notes.trim().length < 12) { setNotice("Add resolution notes (at least 12 characters)."); return; } updateStatus("Dismissed", "Alert dismissed and recorded."); }} onEscalate={() => setDialog("escalate")} />}
          <footer className="page-footer"><span><span className="footer-dot" /> All changes saved locally</span><span>Sentinel Triage · Prototype</span></footer>
        </div>
      </main>
      {notice && <div className="toast" role="status"><CheckCircle2 size={17} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15} /></button></div>}
      {dialog && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div className="modal-icon"><ArrowUpRight size={20} /></div><h2 id="modal-heading">Escalate this alert?</h2><p>Send {selectedAlert.id} to the senior security queue with your investigation context.</p><label htmlFor="escalation-note">Escalation reason</label><textarea id="escalation-note" placeholder="What needs a second look?" onChange={(event) => setNotes(event.target.value)} value={notes} /><div className="modal-actions"><button className="quiet-button" onClick={() => setDialog(null)}>Keep investigating</button><button className="primary-button" onClick={() => { if (notes.trim().length < 12) { setNotice("Add an escalation reason (at least 12 characters)."); return; } setDialog(null); updateStatus("Escalated", "Alert escalated with investigation context."); }}>Confirm escalation <ArrowRight size={15} /></button></div></div></div>}
    </div>
  );
}

type InboxProps = {
  alerts: Alert[]; allAlerts: Alert[]; search: string; setSearch: (value: string) => void;
  severityFilter: string; setSeverityFilter: (value: string) => void;
  statusFilter: string; setStatusFilter: (value: string) => void; onSelect: (alert: Alert) => void;
};

function Inbox({ alerts, allAlerts, search, setSearch, severityFilter, setSeverityFilter, statusFilter, setStatusFilter, onSelect }: InboxProps) {
  const openAlerts = allAlerts.filter((alert) => alert.status === "New" || alert.status === "Investigating" || alert.status === "Escalated");
  const highPriorityAlerts = openAlerts.filter((alert) => alert.severity === "Critical" || alert.severity === "High");
  return <section className="inbox-view">
    <div className="metrics-strip"><div className="metric-card"><span className="metric-icon purple"><ShieldAlert size={18} /></span><div><span className="metric-label">OPEN ALERTS</span><strong>{String(openAlerts.length).padStart(2, "0")}</strong></div><small>Across 3 providers</small></div><div className="metric-card"><span className="metric-icon red"><AlertTriangle size={18} /></span><div><span className="metric-label">HIGH PRIORITY</span><strong>{String(highPriorityAlerts.length).padStart(2, "0")}</strong></div><small>Needs attention</small></div><div className="metric-card"><span className="metric-icon green"><Clock3 size={18} /></span><div><span className="metric-label">AVG. FIRST RESPONSE</span><strong>—</strong></div><small>Prototype · no baseline</small></div></div>
    <div className="list-panel"><div className="panel-heading"><div><h2>All alerts <span className="counter">{alerts.length}</span></h2><p>Prioritized by severity, with newest first within each level.</p></div><button className="outline-button" onClick={() => { setSeverityFilter("All severities"); setStatusFilter("All statuses"); setSearch(""); }}><Filter size={15} /> Clear filters</button></div>
      <div className="filter-row"><label className="search-field"><Search size={16} /><input placeholder="Search alerts, resources..." aria-label="Search alerts" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="select-wrap"><span className="sr-only">Filter by severity</span><select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)}><option>All severities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select><ChevronDown size={14} /></label><label className="select-wrap"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>New</option><option>Investigating</option><option>Resolved</option><option>Dismissed</option><option>Escalated</option></select><ChevronDown size={14} /></label><span className="sort-label"><ArrowDown size={13} /> Severity</span></div>
      <div className="alert-table-wrap"><table className="alert-table"><thead><tr><th>ALERT</th><th>SEVERITY</th><th>PROVIDER</th><th>DETECTED</th><th>STATUS</th><th aria-label="Open alert" /></tr></thead><tbody>{alerts.map((alert) => <tr key={alert.id} tabIndex={0} onClick={() => onSelect(alert)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") onSelect(alert); }}><td><div className="alert-name-cell"><span className={`severity-bar ${alert.severity.toLowerCase()}`} /><div><strong>{alert.name}</strong><small>{alert.id} <span>·</span> {alert.resource}</small></div></div></td><td><SeverityBadge severity={alert.severity} /></td><td><span className={`provider-icon ${alert.provider.toLowerCase()}`}>{alert.provider === "AWS" ? "a" : alert.provider === "Azure" ? "◈" : "G"}</span><span className="provider-name">{alert.provider}</span></td><td className="time-cell">{alert.timestamp}<small>Today</small></td><td><StatusBadge status={alert.status} /></td><td><button className="row-arrow" aria-label={`Investigate ${alert.name}`}><ArrowRight size={16} /></button></td></tr>)}</tbody></table>
      {alerts.length === 0 && <div className="empty-state"><Search size={24} /><strong>No alerts match these filters</strong><span>Try a different search or clear the filters.</span></div>}</div>
      <div className="table-foot"><span>Showing {alerts.length} of {allAlerts.length} alerts</span><span>Last updated just now</span></div>
    </div>
    <div className="inbox-note"><span className="note-icon"><ShieldCheck size={17} /></span><p><strong>A note on prioritization</strong><br />Critical and high-severity alerts appear first. Severity is a starting point—not a verdict. Validate context before taking action.</p><button aria-label="More about prioritization"><ArrowUpRight size={15} /></button></div>
  </section>;
}

function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`severity-badge ${severity.toLowerCase()}`}><i />{severity}</span>;
}
function timeToMinutes(timestamp: string) {
  const match = timestamp.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0);
  return hour * 60 + Number(match[2]);
}
function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge ${status.toLowerCase()}`}><i />{status}</span>;
}

function Investigation({ alert, onBack, onNext }: { alert: Alert; onBack: () => void; onNext: () => void }) {
  return <section className="detail-view">
    <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to alert inbox</button>
    <div className="detail-title-row"><div><div className="alert-id-line">{alert.id} <span>·</span> Detected today at {alert.timestamp}</div><h2>{alert.name}</h2><p>{alert.summary}</p></div><div className="title-badges"><SeverityBadge severity={alert.severity} /><StatusBadge status={alert.status} /></div></div>
    <div className="investigation-grid"><div className="investigation-main">
      <div className="section-card impact-card"><div className="card-title"><span className="card-icon alert-icon"><AlertTriangle size={17} /></span><div><h3>Potential impact</h3><span>Why this alert matters</span></div></div><p>An unfamiliar user session may expose production resources. An access key was created shortly after a successful sign-in, which could enable persistent access if the activity is unauthorized.</p><div className="impact-callout"><ShieldAlert size={16} /><span><strong>Priority signal:</strong> production administrator + first-seen geography + new credential.</span></div></div>
      <div className="section-card"><div className="card-title"><span className="card-icon resource-icon"><Cloud size={17} /></span><div><h3>Affected resource</h3><span>Cloud asset and environment</span></div></div><div className="resource-grid"><div><small>IDENTITY</small><strong>prod-admin</strong><span>IAM user · AdministratorAccess</span></div><div><small>ACCOUNT</small><strong>4821-••••-9012</strong><span>AWS production</span></div><div><small>REGION</small><strong>us-east-1</strong><span>United States (N. Virginia)</span></div><div><small>RESOURCE</small><strong>IAM credentials</strong><span>Access key created</span></div></div></div>
      <div className="section-card timeline-card"><div className="card-title"><span className="card-icon evidence-icon"><Activity size={17} /></span><div><h3>Evidence & activity</h3><span>CloudTrail · chronological, latest first</span></div><button className="source-label">4 events <ChevronDown size={13} /></button></div><div className="timeline">{timeLine.map((event) => <div className="timeline-item" key={event.time}><div className="timeline-marker"><event.icon size={14} /></div><div className="timeline-copy"><div><strong>{event.title}</strong><time>{event.time}</time></div><p>{event.detail}</p></div></div>)}</div><div className="evidence-foot"><LockKeyhole size={13} /> Evidence is illustrative mock data for this prototype.</div></div>
    </div><aside className="investigation-aside"><div className="section-card resource-summary"><div className="aside-label">ALERT DETAILS</div><div className="summary-row"><span>Provider</span><strong><span className="provider-icon aws">a</span>AWS</strong></div><div className="summary-row"><span>First detected</span><strong>10:42 AM</strong></div><div className="summary-row"><span>Source IP</span><strong>198.51.100.24</strong></div><div className="summary-row"><span>Location</span><strong>Bucharest, RO</strong></div><div className="summary-row"><span>MITRE tactic</span><strong>Initial Access</strong></div><div className="confidence-line"><span>Confidence</span><strong>High</strong><span className="confidence-meter"><i /></span><small>Multiple signals align</small></div></div>
      <div className="section-card steps-card"><div className="card-title"><span className="card-icon steps-icon"><CheckCircle2 size={17} /></span><div><h3>Suggested checks</h3><span>Validate before deciding</span></div></div><ul><li>Confirm with the account owner whether the location is expected.</li><li>Review MFA device, session activity, and recent IAM changes.</li><li>Check for use of the newly created access key.</li></ul><p className="suggestion-note"><CircleHelp size={13} /> Suggestions are guidance—not automated actions.</p></div>
      <div className="aside-disclaimer"><ShieldCheck size={15} /><span>Evidence and recommendations are mock data. Verify in your cloud provider before responding.</span></div></aside></div>
    <div className="detail-actions"><button className="quiet-button" onClick={onBack}>Back to inbox</button><button className="primary-button" onClick={onNext}>Continue to resolution <ArrowRight size={16} /></button></div>
  </section>;
}

function Resolution(props: {
  alert: Alert; classification: Classification; setClassification: (value: Classification) => void; action: string; setAction: (value: string) => void; notes: string; setNotes: (value: string) => void; verified: boolean; setVerified: (value: boolean) => void; onBack: () => void; onResolve: () => void; onDismiss: () => void; onEscalate: () => void;
}) {
  const { alert, classification, setClassification, action, setAction, notes, setNotes, verified, setVerified, onBack, onResolve, onDismiss, onEscalate } = props;
  return <section className="detail-view resolution-view">
    <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to investigation</button>
    <div className="resolution-grid"><div className="resolution-form">
      <div className="section-card"><div className="card-title"><span className="card-icon classify-icon"><ShieldCheck size={17} /></span><div><h3>Classify this alert</h3><span>What best describes the activity?</span></div></div><div className="classification-options">{(["Genuine threat", "Benign activity", "Uncertain"] as const).map((value) => <button type="button" key={value} className={`classification-option ${classification === value ? "selected" : ""}`} onClick={() => setClassification(value)}><span className={`class-icon ${value === "Genuine threat" ? "genuine" : value === "Benign activity" ? "benign" : "uncertain"}`}>{value === "Genuine threat" ? <AlertTriangle size={16} /> : value === "Benign activity" ? <CheckCircle2 size={16} /> : <CircleHelp size={16} />}</span><span><strong>{value}</strong><small>{value === "Genuine threat" ? "Unauthorized or harmful activity" : value === "Benign activity" ? "Expected activity or false positive" : "Insufficient evidence to conclude"}</small></span><span className="radio-dot">{classification === value && <i />}</span></button>)}</div></div>
      <div className="section-card"><div className="card-title"><span className="card-icon action-icon"><Activity size={17} /></span><div><h3>Action taken</h3><span>Record what was done or agreed</span></div></div><label className="field-label" htmlFor="action-select">Response action <span>*</span></label><div className="field-select"><select id="action-select" value={action} onChange={(event) => setAction(event.target.value)}><option value="">Select an action...</option><option>Revoked active sessions</option><option>Disabled access key</option><option>Rotated credentials</option><option>Contacted account owner</option><option>Dismissed after review</option><option>Escalated to senior analyst</option><option>Other — details in notes</option></select><ChevronDown size={15} /></div></div>
      {classification === "Genuine threat" && <div className="section-card remediation-card"><div className="card-title"><span className="card-icon verify-icon"><CheckCircle2 size={17} /></span><div><h3>Verify remediation</h3><span>Required before closing a confirmed threat</span></div></div><label className="checkbox-row"><input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} /><span><strong>Containment verified</strong><small>Sessions revoked or credentials disabled; no unexpected access remains.</small></span></label><div className="remediation-hint"><LockKeyhole size={14} /> Verify these steps in AWS; the prototype does not make changes.</div></div>}
      <div className="section-card"><div className="card-title"><span className="card-icon notes-icon"><FileCheck2 size={17} /></span><div><h3>Resolution notes</h3><span>Capture evidence and decision context</span></div></div><label className="field-label" htmlFor="resolution-notes">Notes <span>*</span><em>{notes.length}/500 · at least 12 characters</em></label><textarea id="resolution-notes" className="notes-input" maxLength={500} placeholder="Summarize what you reviewed, evidence that informed your classification, and any follow-up..." value={notes} onChange={(event) => setNotes(event.target.value)} /><p className="field-help">Include the reason for your decision and any remaining follow-up.</p></div>
    </div><aside className="resolution-aside"><div className="section-card resolution-summary"><div className="aside-label">RESOLVING</div><div className="summary-alert"><span className={`severity-bar ${alert.severity.toLowerCase()}`} /><div><strong>{alert.name}</strong><small>{alert.id} · AWS production</small></div></div><div className="summary-row"><span>Severity</span><SeverityBadge severity={alert.severity} /></div><div className="summary-row"><span>Account</span><strong>prod-admin</strong></div><div className="summary-row"><span>Detected</span><strong>Today, {alert.timestamp}</strong></div><div className="response-note"><Shield size={15} /><span>Classification, action, and notes are stored in this browser only.</span></div></div><div className="section-card close-guidance"><h3>Before you close</h3><div><CheckCircle2 size={15} /><span>Choose a classification</span></div><div><CheckCircle2 size={15} /><span>Record your response action</span></div><div><CheckCircle2 size={15} /><span>Add decision context</span></div>{classification === "Genuine threat" && <div className={verified ? "" : "pending-check"}><CheckCircle2 size={15} /><span>Verify remediation</span></div>}</div></aside></div>
    <div className="detail-actions resolution-actions"><button className="quiet-button" onClick={onBack}><ArrowLeft size={15} /> Back to investigation</button><div className="resolution-buttons"><button className="outline-button" onClick={onEscalate}><ArrowUpRight size={15} /> Escalate</button><button className="outline-button dismiss-button" onClick={onDismiss}><X size={15} /> Dismiss</button><button className="primary-button" onClick={onResolve}><Check size={16} /> Resolve alert</button></div></div>
  </section>;
}

export default App;

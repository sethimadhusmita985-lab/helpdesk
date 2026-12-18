import React, { useEffect, useState } from 'react';
import { MODULES, classifyComplaint } from './aiClassifier';
import {
  loginStaff,
  submitComplaint,
  fetchStudentComplaints,
  fetchComplaintsForRole,
  markOpenedByStaff,
  submitStaffReport,
  adminUpdateStatus,
  submitStudentFeedback,
} from './api';
import './App.css';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin (All Modules + Status)', email: 'admin@college.edu', pass: 'admin123' },
  { label: 'Transport Module Head (All Transport)', email: 'transport@college.edu', pass: 'staff123' },
  { label: 'Bus Delay Officer (Sub-Module)', email: 'latebus@college.edu', pass: 'staff123' },
  { label: 'Bus Safety Officer (Sub-Module)', email: 'bussafety@college.edu', pass: 'staff123' },
  { label: 'Hostel Food Officer (Sub-Module)', email: 'hostelfood@college.edu', pass: 'staff123' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('student_submit'); // 'student_submit' | 'track' | 'staff_panel'
  const [staffUser, setStaffUser] = useState(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPasscode, setLoginPasscode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Student form state
  const [studentName, setStudentName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [selectedModule, setSelectedModule] = useState('Transportation');
  const [selectedSubModule, setSelectedSubModule] = useState(MODULES.Transportation[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [aiPrediction, setAiPrediction] = useState(null);

  // Tracking state
  const [trackRollNo, setTrackRollNo] = useState('');
  const [studentTickets, setStudentTickets] = useState([]);
  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  // Staff / Admin queue state
  const [queueTickets, setQueueTickets] = useState([]);
  const [reportDrafts, setReportDrafts] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});

  async function loadQueue(user = staffUser) {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const rows = await fetchComplaintsForRole(user);
      setQueueTickets(rows || []);
      const nextStatus = {};
      const nextNotes = {};
      const nextReports = {};
      for (const r of rows || []) {
        nextStatus[r.id] = r.status || 'Pending';
        nextNotes[r.id] = r.admin_note || '';
        nextReports[r.id] = r.staff_report || '';
      }
      setStatusDrafts(nextStatus);
      setNoteDrafts(nextNotes);
      setReportDrafts(nextReports);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === 'staff_panel' && staffUser) {
      loadQueue(staffUser);
    }
  }, [activeTab, staffUser]);

  function handleDescriptionChange(val) {
    setDescription(val);
    const pred = classifyComplaint(`${subject} ${val}`);
    setAiPrediction(pred);
    if (pred && MODULES[pred.module]) {
      setSelectedModule(pred.module);
      setSelectedSubModule(pred.subModule);
    }
  }

  async function handleStudentSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const created = await submitComplaint({
        student_name: studentName.trim(),
        roll_no: rollNo.trim(),
        category: selectedModule,
        sub_issue: selectedSubModule,
        subject: subject.trim(),
        description: description.trim(),
        status: 'Pending',
      });
      setSuccessMsg(`Complaint #${created.id} submitted under ${created.category} → ${created.sub_issue} (Pending).`);
      setSubject('');
      setDescription('');
      setAiPrediction(null);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTrackSearch(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const rows = await fetchStudentComplaints(trackRollNo);
      setStudentTickets(rows || []);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStaffLogin(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const user = await loginStaff(loginEmail, loginPasscode);
      setStaffUser(user);
      setSuccessMsg(`Signed in as ${user.name} (${user.role}).`);
      await loadQueue(user);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setStaffUser(null);
    setQueueTickets([]);
    setSuccessMsg('Logged out of Staff / Admin Portal.');
  }

  async function handleOpenTicket(ticket) {
    setLoading(true);
    setErrorMsg('');
    try {
      await markOpenedByStaff(ticket.id, `Opened by ${staffUser.name}`, staffUser);
      setSuccessMsg(`Ticket #${ticket.id} marked opened & Admin notified.`);
      await loadQueue(staffUser);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveReport(ticket) {
    setLoading(true);
    setErrorMsg('');
    try {
      await submitStaffReport(ticket.id, reportDrafts[ticket.id] || '', staffUser);
      setSuccessMsg(`Report saved for Ticket #${ticket.id}; Admin informed.`);
      await loadQueue(staffUser);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminStatusSave(ticket) {
    setLoading(true);
    setErrorMsg('');
    try {
      await adminUpdateStatus(
        ticket.id,
        statusDrafts[ticket.id],
        noteDrafts[ticket.id] || '',
        staffUser
      );
      setSuccessMsg(`Ticket #${ticket.id} status updated to ${statusDrafts[ticket.id]}.`);
      await loadQueue(staffUser);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleFeedbackSave(ticketId) {
    setLoading(true);
    setErrorMsg('');
    try {
      await submitStudentFeedback(ticketId, feedbackDrafts[ticketId] || '');
      setSuccessMsg(`Feedback saved for Ticket #${ticketId}.`);
      const rows = await fetchStudentComplaints(trackRollNo);
      setStudentTickets(rows || []);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: 20, fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ background: '#1d4ed8', color: '#fff', padding: 20, borderRadius: 10, marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>Student Help Desk</h1>
        <p style={{ margin: '6px 0 14px' }}>AI Routing + Role-Based Staff &amp; Super Admin Portal</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setActiveTab('student_submit')}>Submit Complaint</button>
          <button type="button" onClick={() => setActiveTab('track')}>Track Complaints</button>
          <button type="button" onClick={() => setActiveTab('staff_panel')}>
            {staffUser ? `Admin / Staff Panel (${staffUser.role})` : 'Staff / Admin Login'}
          </button>
        </div>
      </header>

      {errorMsg && <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 12 }}>{errorMsg}</div>}
      {successMsg && <div style={{ background: '#dcfce7', color: '#166534', padding: 12, borderRadius: 8, marginBottom: 12 }}>{successMsg}</div>}

      {activeTab === 'student_submit' && (
        <form onSubmit={handleStudentSubmit} style={{ display: 'grid', gap: 12, background: '#f8fafc', padding: 20, borderRadius: 10 }}>
          <h2>Submit Complaint</h2>
          <input placeholder="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
          <input placeholder="Roll Number" value={rollNo} onChange={(e) => setRollNo(e.target.value)} required />
          <input placeholder="Subject (e.g., Bus delayed)" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          <textarea placeholder="Describe the issue..." rows={4} value={description} onChange={(e) => handleDescriptionChange(e.target.value)} required />
          {aiPrediction && (
            <div style={{ fontSize: 14, color: '#1e3a8a' }}>
              AI Suggested: <strong>{aiPrediction.module}</strong> → <strong>{aiPrediction.subModule}</strong> ({aiPrediction.confidence}%)
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              value={selectedModule}
              onChange={(e) => {
                const mod = e.target.value;
                setSelectedModule(mod);
                setSelectedSubModule(MODULES[mod][0]);
              }}
            >
              {Object.keys(MODULES).map((mod) => (
                <option key={mod} value={mod}>{mod}</option>
              ))}
            </select>
            <select value={selectedSubModule} onChange={(e) => setSelectedSubModule(e.target.value)}>
              {(MODULES[selectedModule] || []).map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Complaint'}</button>
        </form>
      )}

      {activeTab === 'track' && (
        <div style={{ background: '#f8fafc', padding: 20, borderRadius: 10 }}>
          <h2>Track Submitted Complaints</h2>
          <form onSubmit={handleTrackSearch} style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <input placeholder="Enter Roll Number" value={trackRollNo} onChange={(e) => setTrackRollNo(e.target.value)} required />
            <button type="submit" disabled={loading}>Search</button>
          </form>
          {studentTickets.map((t) => (
            <div key={t.id} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 14, marginBottom: 12, background: '#fff' }}>
              <strong>#{t.id} — {t.subject}</strong> | Status: <strong>{t.status}</strong>
              <div>{t.category} → {t.sub_issue}</div>
              {t.admin_note && <div>Admin Note: {t.admin_note}</div>}
              {t.staff_report && <div>Staff Report: {t.staff_report}</div>}
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <input
                  placeholder="Add feedback..."
                  value={feedbackDrafts[t.id] ?? t.student_feedback ?? ''}
                  onChange={(e) => setFeedbackDrafts({ ...feedbackDrafts, [t.id]: e.target.value })}
                />
                <button type="button" onClick={() => handleFeedbackSave(t.id)}>Save Feedback</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'staff_panel' && !staffUser && (
        <form onSubmit={handleStaffLogin} style={{ display: 'grid', gap: 12, background: '#f8fafc', padding: 20, borderRadius: 10 }}>
          <h2>Staff / Super Admin Login</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setLoginEmail(acc.email);
                  setLoginPasscode(acc.pass);
                }}
              >
                {acc.label}
              </button>
            ))}
          </div>
          <input placeholder="Staff / Admin Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
          <input type="password" placeholder="Passcode" value={loginPasscode} onChange={(e) => setLoginPasscode(e.target.value)} required />
          <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      )}

      {activeTab === 'staff_panel' && staffUser && (
        <div style={{ background: '#f8fafc', padding: 20, borderRadius: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0 }}>
                {staffUser.role === 'admin'
                  ? 'Super Admin Control Room (All Modules)'
                  : `Staff Queue — ${staffUser.assigned_module}${staffUser.assigned_submodule ? ` / ${staffUser.assigned_submodule}` : ' (All Sub-Modules)'}`}
              </h2>
              <small>{staffUser.name} ({staffUser.email})</small>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => loadQueue(staffUser)}>Refresh</button>
              <button type="button" onClick={handleLogout}>Logout</button>
            </div>
          </div>

          {queueTickets.length === 0 && <p>No complaints in your assigned scope.</p>}

          {queueTickets.map((t) => (
            <div key={t.id} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 14, marginBottom: 12, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <strong>#{t.id} — {t.subject}</strong>
                <span>Status: <strong>{t.status}</strong></span>
              </div>
              <div>Student: {t.student_name} ({t.roll_no}) | {t.category} → {t.sub_issue}</div>
              <p style={{ margin: '8px 0' }}>{t.description}</p>
              <div style={{ fontSize: 13, color: '#475569' }}>
                Opened by staff: {t.opened_by_staff ? 'Yes' : 'No'} | Informed Admin: {t.informed_admin ? 'Yes' : 'No'}
                {t.solved_by ? ` | Solved by: ${t.solved_by}` : ''}
              </div>

              {/* Staff actions (available to assigned staff and admin) */}
              <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                <button type="button" onClick={() => handleOpenTicket(t)} disabled={loading}>
                  Mark Opened &amp; Inform Admin
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    style={{ flex: 1 }}
                    placeholder="Ground resolution / staff report..."
                    value={reportDrafts[t.id] ?? ''}
                    onChange={(e) => setReportDrafts({ ...reportDrafts, [t.id]: e.target.value })}
                  />
                  <button type="button" onClick={() => handleSaveReport(t)} disabled={loading}>
                    Submit Report to Admin
                  </button>
                </div>
              </div>

              {/* ONLY Super Admin can change status & admin_note */}
              {staffUser.role === 'admin' && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <select
                    value={statusDrafts[t.id] ?? t.status}
                    onChange={(e) => setStatusDrafts({ ...statusDrafts, [t.id]: e.target.value })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <input
                    style={{ flex: 1, minWidth: 200 }}
                    placeholder="Admin note..."
                    value={noteDrafts[t.id] ?? ''}
                    onChange={(e) => setNoteDrafts({ ...noteDrafts, [t.id]: e.target.value })}
                  />
                  <button type="button" onClick={() => handleAdminStatusSave(t)} disabled={loading}>
                    Update Status
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

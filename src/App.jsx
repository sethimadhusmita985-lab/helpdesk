import React, { useEffect, useMemo, useState } from 'react';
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

const ADMIN_ACCOUNT = {
  label: 'Super Admin',
  email: 'admin@college.edu',
  pass: 'admin123',
  portal: 'admin',
};

function buildModuleStaffAccounts(modulesObj) {
  const slugMap = {
    Academic: 'academic',
    Examination: 'exam',
    'Fees and Scholarship': 'fees',
    Hostel: 'hostel',
    Library: 'library',
    'Technical and IT': 'it',
    Transportation: 'transport',
    'Student Welfare and Personal Issues': 'welfare',
  };

  return Object.keys(modulesObj || {}).map((moduleName) => {
    const slug =
      slugMap[moduleName] ||
      moduleName.toLowerCase().replace(/[^a-z0-9]+/g, '');
    return {
      label: `${moduleName} Staff`,
      moduleName,
      email: `${slug}@college.edu`,
      pass: 'staff123',
      portal: 'staff',
    };
  });
}

export default function App() {
  const moduleNames = useMemo(() => Object.keys(MODULES || {}), []);
  const staffAccounts = useMemo(() => buildModuleStaffAccounts(MODULES), []);

  const [activeTab, setActiveTab] = useState('student_submit');
  const [sessionUser, setSessionUser] = useState(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPasscode, setLoginPasscode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [studentName, setStudentName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [selectedModule, setSelectedModule] = useState(moduleNames[0] || 'Academic');
  const [selectedSubModule, setSelectedSubModule] = useState(
    (MODULES[moduleNames[0]] && MODULES[moduleNames[0]][0]) || ''
  );
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [aiPrediction, setAiPrediction] = useState(null);

  const [trackRollNo, setTrackRollNo] = useState('');
  const [studentTickets, setStudentTickets] = useState([]);
  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  const [queueTickets, setQueueTickets] = useState([]);
  const [selectedQueueModule, setSelectedQueueModule] = useState('ALL');
  const [reportDrafts, setReportDrafts] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});

  const isAdminLoggedIn =
    sessionUser?.role === 'admin' && activeTab === 'admin_portal';
  const isStaffLoggedIn =
    sessionUser &&
    (sessionUser.role === 'module_staff' || sessionUser.role === 'submodule_staff') &&
    activeTab === 'staff_portal';

  async function loadQueue(user = sessionUser) {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const rows = await fetchComplaintsForRole(user);
      const list = rows || [];
      setQueueTickets(list);
      const nextStatus = {};
      const nextNotes = {};
      const nextReports = {};
      for (const r of list) {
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
    if ((isAdminLoggedIn || isStaffLoggedIn) && sessionUser) {
      loadQueue(sessionUser);
    }
  }, [activeTab, sessionUser]);

  function openPortal(portalTab) {
    setErrorMsg('');
    setSuccessMsg('');
    setLoginEmail('');
    setLoginPasscode('');
    setSelectedQueueModule('ALL');
    setActiveTab(portalTab);
  }

  function handleLogout() {
    setSessionUser(null);
    setQueueTickets([]);
    setSelectedQueueModule('ALL');
    setLoginEmail('');
    setLoginPasscode('');
    setSuccessMsg('Signed out.');
  }

  function handleDescriptionChange(val) {
    setDescription(val);
    const pred = classifyComplaint(`${subject} ${val}`);
    setAiPrediction(pred);
    if (pred && MODULES[pred.module]) {
      setSelectedModule(pred.module);
      setSelectedSubModule(MODULES[pred.module][0] || '');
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
      setSuccessMsg(`Complaint #${created.id} submitted (${created.category} -> ${created.sub_issue}, Pending).`);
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

  async function handlePortalLogin(e, requiredPortal) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const user = await loginStaff(loginEmail, loginPasscode);

      if (requiredPortal === 'admin' && user.role !== 'admin') {
        setSessionUser(null);
        setQueueTickets([]);
        throw new Error('Access denied: Only Super Admin can log into Admin Panel.');
      }

      if (requiredPortal === 'staff' && user.role === 'admin') {
        setSessionUser(null);
        setQueueTickets([]);
        throw new Error('Please use the Admin Panel login for Super Admin accounts.');
      }

      setSessionUser(user);
      setSelectedQueueModule(user.role === 'admin' ? 'ALL' : user.assigned_module || 'ALL');
      setSuccessMsg(`Welcome, ${user.name}.`);
      await loadQueue(user);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleOpenTicket(ticket) {
    setLoading(true);
    setErrorMsg('');
    try {
      await markOpenedByStaff(ticket.id, `Opened by ${sessionUser.name}`, sessionUser);
      setSuccessMsg(`Ticket #${ticket.id} marked opened & Admin notified.`);
      await loadQueue(sessionUser);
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
      await submitStaffReport(ticket.id, reportDrafts[ticket.id] || '', sessionUser);
      setSuccessMsg(`Report saved for Ticket #${ticket.id}; Admin informed.`);
      await loadQueue(sessionUser);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminStatusSave(ticket) {
    if (sessionUser?.role !== 'admin') {
      setErrorMsg('Only Super Admin can change ticket status.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await adminUpdateStatus(ticket.id, statusDrafts[ticket.id], noteDrafts[ticket.id] || '', sessionUser);
      setSuccessMsg(`Ticket #${ticket.id} updated to ${statusDrafts[ticket.id]}.`);
      await loadQueue(sessionUser);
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

  const showingLoginGate =
    (activeTab === 'admin_portal' && !isAdminLoggedIn) ||
    (activeTab === 'staff_portal' && !isStaffLoggedIn);

  const visibleQueueTickets =
    isAdminLoggedIn && selectedQueueModule !== 'ALL'
      ? queueTickets.filter((t) => t.category === selectedQueueModule)
      : queueTickets;

  return (
    <div style={{ maxWidth: 1020, margin: '0 auto', padding: 20, fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ background: '#1d4ed8', color: '#fff', padding: 20, borderRadius: 10, marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>Student Help Desk</h1>
        <p style={{ margin: '6px 0 14px' }}>Role-Gated Admin &amp; Module Staff Portals</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setActiveTab('student_submit')}>Submit Complaint</button>
          <button type="button" onClick={() => setActiveTab('track')}>Track Complaints</button>
          <button type="button" onClick={() => openPortal('staff_portal')}>Staff Panel</button>
          <button type="button" onClick={() => openPortal('admin_portal')}>Admin Panel</button>
        </div>
      </header>

      {errorMsg && <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 12 }}>{errorMsg}</div>}
      {successMsg && <div style={{ background: '#dcfce7', color: '#166534', padding: 12, borderRadius: 8, marginBottom: 12 }}>{successMsg}</div>}

      {activeTab === 'student_submit' && (
        <form onSubmit={handleStudentSubmit} style={{ display: 'grid', gap: 12, background: '#f8fafc', padding: 20, borderRadius: 10 }}>
          <h2>Submit Complaint</h2>
          <input placeholder="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
          <input placeholder="Roll Number" value={rollNo} onChange={(e) => setRollNo(e.target.value)} required />
          <input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          <textarea placeholder="Describe the issue..." rows={4} value={description} onChange={(e) => handleDescriptionChange(e.target.value)} required />
          {aiPrediction && (
            <div style={{ fontSize: 14, color: '#1e3a8a' }}>
              AI Suggested: <strong>{aiPrediction.module}</strong> -&gt; <strong>{aiPrediction.subModule}</strong> ({aiPrediction.confidence}%)
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              value={selectedModule}
              onChange={(e) => {
                const mod = e.target.value;
                setSelectedModule(mod);
                setSelectedSubModule((MODULES[mod] && MODULES[mod][0]) || '');
              }}
            >
              {moduleNames.map((mod) => (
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
              <strong>#{t.id} - {t.subject}</strong> | Status: <strong>{t.status}</strong>
              <div>{t.category} -&gt; {t.sub_issue}</div>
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

      {showingLoginGate && (
        <form
          onSubmit={(e) => handlePortalLogin(e, activeTab === 'admin_portal' ? 'admin' : 'staff')}
          style={{ display: 'grid', gap: 12, background: '#f8fafc', padding: 20, borderRadius: 10 }}
        >
          <h2>{activeTab === 'admin_portal' ? 'Super Admin Login' : 'Module Staff Login'}</h2>
          <p style={{ margin: 0, color: '#475569', fontSize: 14 }}>
            {activeTab === 'admin_portal'
              ? 'Sign in as Super Admin to view all departments and update complaint statuses.'
              : 'Select or enter your department staff account to view only your assigned module issues.'}
          </p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {activeTab === 'admin_portal' ? (
              <button
                type="button"
                onClick={() => {
                  setLoginEmail(ADMIN_ACCOUNT.email);
                  setLoginPasscode(ADMIN_ACCOUNT.pass);
                }}
              >
                Fill {ADMIN_ACCOUNT.label}
              </button>
            ) : (
              staffAccounts.map((acc) => (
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
              ))
            )}
          </div>

          <input
            type="email"
            placeholder={activeTab === 'admin_portal' ? 'Admin Email' : 'Staff Email'}
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password / Passcode"
            value={loginPasscode}
            onChange={(e) => setLoginPasscode(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Verifying...' : activeTab === 'admin_portal' ? 'Login to Admin Panel' : 'Login to Staff Panel'}
          </button>
        </form>
      )}

      {(isAdminLoggedIn || isStaffLoggedIn) && (
        <div style={{ background: '#f8fafc', padding: 20, borderRadius: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0 }}>
                {isAdminLoggedIn
                  ? 'Super Admin Control Room (All Modules)'
                  : `Staff Queue - ${sessionUser.assigned_module}${sessionUser.assigned_submodule ? ` / ${sessionUser.assigned_submodule}` : ''}`}
              </h2>
              <small>{sessionUser.name} ({sessionUser.email})</small>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {isAdminLoggedIn && (
                <select
                  value={selectedQueueModule}
                  onChange={(e) => setSelectedQueueModule(e.target.value)}
                >
                  <option value="ALL">All Modules</option>
                  {moduleNames.map((mod) => (
                    <option key={mod} value={mod}>{mod}</option>
                  ))}
                </select>
              )}
              <button type="button" onClick={() => loadQueue(sessionUser)}>Refresh</button>
              <button type="button" onClick={handleLogout}>Logout</button>
            </div>
          </div>

          {visibleQueueTickets.length === 0 && <p>No complaints in this module queue.</p>}

          {visibleQueueTickets.map((t) => (
            <div key={t.id} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 14, marginBottom: 12, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <strong>#{t.id} - {t.subject}</strong>
                <span>Status: <strong>{t.status}</strong></span>
              </div>
              <div>Student: {t.student_name} ({t.roll_no}) | {t.category} -&gt; {t.sub_issue}</div>
              <p style={{ margin: '8px 0' }}>{t.description}</p>
              <div style={{ fontSize: 13, color: '#475569' }}>
                Opened by staff: {t.opened_by_staff ? 'Yes' : 'No'} | Informed Admin: {t.informed_admin ? 'Yes' : 'No'}
                {t.solved_by ? ` | Solved by: ${t.solved_by}` : ''}
              </div>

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

              {isAdminLoggedIn && (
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

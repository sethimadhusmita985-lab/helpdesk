import React, { useState } from 'react';
import { MODULES, classifyComplaint } from './aiClassifier';
import {
  loginStaff,
  submitComplaint,
  fetchStudentComplaints,
  fetchComplaintsForRole,
  submitStaffReport,
  adminUpdateStatus,
  submitStudentFeedback,
} from './api';
import './App.css';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin (Sees All + Changes Status)', email: 'admin@college.edu', pass: 'admin123' },
  { label: 'Transport Module Head (All Transport)', email: 'transport@college.edu', pass: 'trans123' },
  { label: 'Late Bus Sub-Module Officer (Only Late Bus)', email: 'latebus@college.edu', pass: 'bus123' },
  { label: 'Hostel Food Sub-Module Officer (Only Food)', email: 'hostelfood@college.edu', pass: 'hostel123' },
];

export default function App() {
  // Navigation & RBAC Session
  const [activeTab, setActiveTab] = useState('student_submit');
  const [staffUser, setStaffUser] = useState(null); // null = Public/Student, object = Logged-in RBAC User

  // Alerts & Loading
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Student Submit Form State
  const [studentName, setStudentName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [selectedModule, setSelectedModule] = useState('Transportation');
  const [selectedSubModule, setSelectedSubModule] = useState(MODULES['Transportation'][0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [aiPrediction, setAiPrediction] = useState(null);

  // Student Private Tracking State
  const [trackRollNo, setTrackRollNo] = useState('');
  const [studentComplaints, setStudentComplaints] = useState([]);
  const [feedbackInputs, setFeedbackInputs] = useState({});

  // RBAC Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPasscode, setLoginPasscode] = useState('');

  // Staff / Admin Dashboard Complaints State
  const [roleComplaints, setRoleComplaints] = useState([]);
  const [staffReportInputs, setStaffReportInputs] = useState({});
  const [adminNoteInputs, setAdminNoteInputs] = useState({});
  const [adminStatusInputs, setAdminStatusInputs] = useState({});

  const clearAlerts = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  // AI Auto-Filtering as Student Types
  const handleTextChange = (newSubject, newDesc) => {
    setSubject(newSubject);
    setDescription(newDesc);
    const result = classifyComplaint(`${newSubject} ${newDesc}`);
    setAiPrediction(result);
    if (result) {
      setSelectedModule(result.module);
      setSelectedSubModule(result.subModule);
    }
  };

  const handleModuleChange = (mod) => {
    setSelectedModule(mod);
    setSelectedSubModule(MODULES[mod][0]);
  };

  // 1. Student Submit Complaint
  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!studentName.trim() || !rollNo.trim() || !description.trim()) {
      setErrorMsg('Please fill in Student Name, Roll Number, and Complaint Description.');
      return;
    }

    setLoading(true);
    try {
      await submitComplaint({
        student_name: studentName.trim(),
        roll_no: rollNo.trim(),
        category: selectedModule,
        sub_issue: selectedSubModule,
        subject: subject.trim() || selectedSubModule,
        description: description.trim(),
      });
      setSuccessMsg(
        `Complaint submitted! AI routed it privately to Module: "${selectedModule}" -> Sub-Module: "${selectedSubModule}".`
      );
      setTrackRollNo(rollNo.trim());
      setSubject('');
      setDescription('');
      setAiPrediction(null);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Student Track Own Complaints (Privacy Protected by Roll No)
  const handleFetchMyComplaints = async (e) => {
    if (e) e.preventDefault();
    clearAlerts();
    if (!trackRollNo.trim()) {
      setErrorMsg('Enter your Roll Number to view your private complaints.');
      return;
    }
    setLoading(true);
    try {
      const list = await fetchStudentComplaints(trackRollNo);
      setStudentComplaints(list);
      if (list.length === 0) {
        setErrorMsg(`No complaints found for Roll No: ${trackRollNo}`);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. Student Submit Feedback
  const handleFeedbackSubmit = async (id) => {
    clearAlerts();
    const text = (feedbackInputs[id] || '').trim();
    if (!text) {
      setErrorMsg('Please write your feedback before submitting.');
      return;
    }
    setLoading(true);
    try {
      await submitStudentFeedback(id, text);
      setSuccessMsg('Thank you! Your feedback has been recorded.');
      await handleFetchMyComplaints();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 4. RBAC Login (Admin / Module Staff / Sub-Module Staff)
  const handleStaffLogin = async (e) => {
    e.preventDefault();
    clearAlerts();
    setLoading(true);
    try {
      const user = await loginStaff(loginEmail, loginPasscode);
      setStaffUser(user);
      const rows = await fetchComplaintsForRole(user);
      setRoleComplaints(rows);
      setActiveTab('rbac_dashboard');
      setSuccessMsg(`Logged in as ${user.name} (${user.role.toUpperCase()})`);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const refreshRoleDashboard = async (user = staffUser) => {
    if (!user) return;
    setLoading(true);
    try {
      const rows = await fetchComplaintsForRole(user);
      setRoleComplaints(rows);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 5. Module / Sub-Module Staff: Solve & Inform Admin (NO Status Change)
  const handleInformAdmin = async (complaintId) => {
    clearAlerts();
    const report = (staffReportInputs[complaintId] || '').trim();
    if (!report) {
      setErrorMsg('Please enter what action you took before informing Admin.');
      return;
    }
    setLoading(true);
    try {
      await submitStaffReport(complaintId, report, staffUser);
      setSuccessMsg('Action logged and Admin has been informed! (Only Admin can change final status).');
      await refreshRoleDashboard();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 6. Super Admin ONLY: Change Complaint Status
  const handleAdminStatusChange = async (complaint) => {
    clearAlerts();
    const nextStatus = adminStatusInputs[complaint.id] || complaint.status;
    const note =
      adminNoteInputs[complaint.id] !== undefined
        ? adminNoteInputs[complaint.id]
        : complaint.admin_note || '';

    setLoading(true);
    try {
      await adminUpdateStatus(complaint.id, nextStatus, note, staffUser);
      setSuccessMsg(`Admin updated Complaint #${complaint.id} status to "${nextStatus}".`);
      await refreshRoleDashboard();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setStaffUser(null);
    setRoleComplaints([]);
    setActiveTab('student_submit');
    clearAlerts();
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <header
        style={{
          background: '#1e293b',
          color: '#fff',
          padding: '20px 24px',
          borderRadius: '12px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Student Help Desk — RBAC & AI Routing</h1>
          <p style={{ margin: '4px 0 0', color: '#cbd5e1', fontSize: '0.9rem' }}>
            Automated Module/Sub-Module Filtering & Role-Based Privacy Control
          </p>
        </div>

        {staffUser && (
          <div style={{ textAlign: 'right' }}>
            <span
              style={{
                background: staffUser.role === 'admin' ? '#dc2626' : '#0284c7',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 'bold',
              }}
            >
              {staffUser.role === 'admin'
                ? 'SUPER ADMIN'
                : staffUser.role === 'module_staff'
                ? `MODULE: ${staffUser.assigned_module}`
                : `SUB-MODULE: ${staffUser.assigned_submodule}`}
            </span>
            <div style={{ marginTop: '6px' }}>
              <button
                onClick={handleLogout}
                style={{
                  background: '#475569',
                  color: '#fff',
                  border: 'none',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Logout ({staffUser.name})
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          onClick={() => {
            clearAlerts();
            setActiveTab('student_submit');
          }}
          style={tabStyle(activeTab === 'student_submit')}
        >
          1. Submit Complaint (Student)
        </button>

        <button
          onClick={() => {
            clearAlerts();
            setActiveTab('student_track');
          }}
          style={tabStyle(activeTab === 'student_track')}
        >
          2. My Private Complaints
        </button>

        {!staffUser ? (
          <button
            onClick={() => {
              clearAlerts();
              setActiveTab('rbac_login');
            }}
            style={tabStyle(activeTab === 'rbac_login')}
          >
            3. Staff / Admin RBAC Login
          </button>
        ) : (
          <button
            onClick={() => {
              clearAlerts();
              setActiveTab('rbac_dashboard');
              refreshRoleDashboard();
            }}
            style={tabStyle(activeTab === 'rbac_dashboard')}
          >
            3. {staffUser.role === 'admin' ? 'Admin Control Room (All)' : 'My Assigned Desk'}
          </button>
        )}
      </nav>

      {/* Global Alerts */}
      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          {successMsg}
        </div>
      )}

      {/* TAB 1: STUDENT SUBMIT COMPLAINT */}
      {activeTab === 'student_submit' && (
        <form
          onSubmit={handleComplaintSubmit}
          style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}
        >
          <h2 style={{ marginTop: 0 }}>File a New Complaint</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Type your complaint below (e.g., <em>"Delay in bus"</em> or <em>"Bus overspeed"</em>). Our AI automatically filters it into the exact Sub-Module and Module.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={labelStyle}>Student Name *</label>
              <input
                type="text"
                placeholder="e.g., Rahul"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Roll Number *</label>
              <input
                type="text"
                placeholder="e.g., 2305101"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Complaint Subject / Short Issue *</label>
            <input
              type="text"
              placeholder="e.g., Delay in bus"
              value={subject}
              onChange={(e) => handleTextChange(e.target.value, description)}
              style={inputStyle}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Detailed Description *</label>
            <textarea
              rows={3}
              placeholder="Describe your issue in detail..."
              value={description}
              onChange={(e) => handleTextChange(subject, e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          {/* Live AI Filter Box */}
          {aiPrediction && (
            <div
              style={{
                background: '#eff6ff',
                border: '1px solid #93c5fd',
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '16px',
              }}
            >
              <strong>AI Auto-Filter Detected ({aiPrediction.confidence}% match):</strong>
              <div style={{ marginTop: '4px', fontSize: '0.92rem' }}>
                Module: <strong>{aiPrediction.module}</strong> &rarr; Sub-Module:{' '}
                <strong>{aiPrediction.subModule}</strong>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '4px' }}>
                Privacy Active: Only the officer assigned to this Sub-Module/Module and the Super Admin can view this ticket.
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div>
              <label style={labelStyle}>Module (Department)</label>
              <select
                value={selectedModule}
                onChange={(e) => handleModuleChange(e.target.value)}
                style={inputStyle}
              >
                {Object.keys(MODULES).map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Sub-Module (Specific Desk)</label>
              <select
                value={selectedSubModule}
                onChange={(e) => setSelectedSubModule(e.target.value)}
                style={inputStyle}
              >
                {MODULES[selectedModule].map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} style={primaryBtnStyle}>
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      )}

      {/* TAB 2: STUDENT PRIVATE TRACKING (NO STATUS CHANGE ACCESS) */}
      {activeTab === 'student_track' && (
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ marginTop: 0 }}>Track My Complaints (Private View)</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            For privacy, you can only view complaints linked to your own Roll Number. Only the Super Admin can update complaint status.
          </p>

          <form onSubmit={handleFetchMyComplaints} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="Enter your Roll Number (e.g., 2305101)"
              value={trackRollNo}
              onChange={(e) => setTrackRollNo(e.target.value)}
              style={{ ...inputStyle, maxWidth: '300px' }}
            />
            <button type="submit" disabled={loading} style={primaryBtnStyle}>
              {loading ? 'Loading...' : 'View My Tickets'}
            </button>
          </form>

          {studentComplaints.map((c) => (
            <div key={c.id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>
                  #{c.id} — {c.subject}
                </strong>
                <span style={badgeStyle(c.status)}>{c.status}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569', margin: '6px 0' }}>
                Module: <strong>{c.category}</strong> | Sub-Module: <strong>{c.sub_issue}</strong>
              </div>
              <p style={{ margin: '8px 0' }}>{c.description}</p>

              {c.informed_admin && c.status !== 'Resolved' && (
                <div style={{ background: '#fef9c3', padding: '8px 12px', borderRadius: '6px', fontSize: '0.88rem' }}>
                  Update: Assigned Sub-Module/Module officer has worked on this and informed the Admin for final approval.
                </div>
              )}

              {c.admin_note && (
                <div style={{ background: '#f1f5f9', padding: '8px 12px', borderRadius: '6px', marginTop: '8px', fontSize: '0.9rem' }}>
                  <strong>Admin Remark:</strong> {c.admin_note}
                </div>
              )}

              {c.status === 'Resolved' && (
                <div style={{ marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                  {c.student_feedback ? (
                    <div style={{ color: '#166534', fontSize: '0.9rem' }}>
                      <strong>Your Feedback:</strong> {c.student_feedback}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Share feedback on how your issue was resolved..."
                        value={feedbackInputs[c.id] || ''}
                        onChange={(e) => setFeedbackInputs({ ...feedbackInputs, [c.id]: e.target.value })}
                        style={inputStyle}
                      />
                      <button onClick={() => handleFeedbackSubmit(c.id)} style={primaryBtnStyle}>
                        Send Feedback
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3A: RBAC LOGIN */}
      {activeTab === 'rbac_login' && !staffUser && (
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ marginTop: 0 }}>Role-Based Access Control (RBAC) Login</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Authorized Staff can only view complaints in their assigned Module/Sub-Module and report solutions to Admin.{' '}
            <strong>Only Super Admin can change complaint statuses.</strong>
          </p>

          <form onSubmit={handleStaffLogin} style={{ maxWidth: '420px', marginBottom: '24px' }}>
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Official Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Passcode</label>
              <input
                type="password"
                value={loginPasscode}
                onChange={(e) => setLoginPasscode(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <button type="submit" disabled={loading} style={primaryBtnStyle}>
              {loading ? 'Verifying Role...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Role Switcher for Presentation */}
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px dashed #94a3b8' }}>
            <strong>Quick Demo Credentials (Click to auto-fill):</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setLoginEmail(acc.email);
                    setLoginPasscode(acc.pass);
                  }}
                  style={{
                    background: '#e2e8f0',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.82rem',
                  }}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3B: RBAC DASHBOARD (ADMIN VS MODULE STAFF VS SUB-MODULE STAFF) */}
      {activeTab === 'rbac_dashboard' && staffUser && (
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ margin: 0 }}>
                {staffUser.role === 'admin'
                  ? 'Super Admin Control Room — All Modules'
                  : `Assigned Desk: ${staffUser.assigned_submodule || staffUser.assigned_module}`}
              </h2>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                {staffUser.role === 'admin'
                  ? 'You have full visibility and exclusive authority to change complaint statuses.'
                  : 'Privacy Enforced: You can only view complaints assigned to your desk. Solve the issue and inform Admin.'}
              </p>
            </div>
            <button onClick={() => refreshRoleDashboard()} style={secondaryBtnStyle}>
              Refresh
            </button>
          </div>

          {roleComplaints.length === 0 ? (
            <p style={{ color: '#64748b' }}>No complaints currently assigned to your role.</p>
          ) : (
            roleComplaints.map((c) => (
              <div key={c.id} style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>
                    #{c.id} — {c.subject} (Student: {c.student_name}, Roll: {c.roll_no})
                  </strong>
                  <span style={badgeStyle(c.status)}>{c.status}</span>
                </div>

                <div style={{ fontSize: '0.85rem', color: '#334155', margin: '6px 0' }}>
                  Module: <strong>{c.category}</strong> &rarr; Sub-Module: <strong>{c.sub_issue}</strong>
                </div>

                <p style={{ margin: '8px 0' }}>{c.description}</p>

                {/* Show Staff Action Report if submitted */}
                {c.informed_admin && (
                  <div
                    style={{
                      background: '#ecfdf5',
                      border: '1px solid #6ee7b7',
                      padding: '10px 12px',
                      borderRadius: '6px',
                      marginBottom: '10px',
                      fontSize: '0.9rem',
                    }}
                  >
                    <strong>Staff Solved & Informed Admin ({c.solved_by}):</strong> {c.staff_report}
                  </div>
                )}

                {/* VIEW A: MODULE / SUB-MODULE STAFF CONTROLS (NO STATUS CHANGE) */}
                {staffUser.role !== 'admin' && (
                  <div style={{ marginTop: '10px', background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                    <label style={{ ...labelStyle, fontSize: '0.85rem' }}>
                      Resolution Action Taken (Will notify Admin — only Admin can change status):
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="e.g., Contacted bus depot; backup bus arranged for Route 4..."
                        value={
                          staffReportInputs[c.id] !== undefined
                            ? staffReportInputs[c.id]
                            : c.staff_report || ''
                        }
                        onChange={(e) =>
                          setStaffReportInputs({ ...staffReportInputs, [c.id]: e.target.value })
                        }
                        style={inputStyle}
                      />
                      <button
                        onClick={() => handleInformAdmin(c.id)}
                        disabled={loading}
                        style={primaryBtnStyle}
                      >
                        Solve & Inform Admin
                      </button>
                    </div>
                  </div>
                )}

                {/* VIEW B: SUPER ADMIN ONLY CONTROLS (EXCLUSIVE STATUS CHANGE) */}
                {staffUser.role === 'admin' && (
                  <div style={{ marginTop: '10px', background: '#f1f5f9', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr auto', gap: '10px', alignItems: 'center' }}>
                      <select
                        value={adminStatusInputs[c.id] || c.status}
                        onChange={(e) =>
                          setAdminStatusInputs({ ...adminStatusInputs, [c.id]: e.target.value })
                        }
                        style={inputStyle}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>

                      <input
                        type="text"
                        placeholder="Official Admin Remark to Student..."
                        value={
                          adminNoteInputs[c.id] !== undefined
                            ? adminNoteInputs[c.id]
                            : c.admin_note || ''
                        }
                        onChange={(e) =>
                          setAdminNoteInputs({ ...adminNoteInputs, [c.id]: e.target.value })
                        }
                        style={inputStyle}
                      />

                      <button
                        onClick={() => handleAdminStatusChange(c)}
                        disabled={loading}
                        style={{ ...primaryBtnStyle, background: '#16a34a' }}
                      >
                        Update Status
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// Inline Helper Styles
const labelStyle = { display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.9rem' };
const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.95rem',
  boxSizing: 'border-box',
};
const primaryBtnStyle = {
  background: '#2563eb',
  color: '#fff',
  border: 'none',
  padding: '10px 18px',
  borderRadius: '8px',
  fontWeight: '600',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
};
const secondaryBtnStyle = {
  background: '#e2e8f0',
  color: '#1e293b',
  border: 'none',
  padding: '8px 14px',
  borderRadius: '8px',
  fontWeight: '600',
  cursor: 'pointer',
};
const tabStyle = (active) => ({
  background: active ? '#2563eb' : '#e2e8f0',
  color: active ? '#fff' : '#1e293b',
  border: 'none',
  padding: '10px 16px',
  borderRadius: '8px',
  fontWeight: '600',
  cursor: 'pointer',
});
const cardStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: '10px',
  padding: '16px',
  marginBottom: '14px',
  background: '#ffffff',
};
const badgeStyle = (status) => ({
  padding: '4px 10px',
  borderRadius: '999px',
  fontSize: '0.8rem',
  fontWeight: 'bold',
  background: status === 'Resolved' ? '#dcfce7' : status === 'In Progress' ? '#dbeafe' : '#fef3c7',
  color: status === 'Resolved' ? '#166534' : status === 'In Progress' ? '#1e40af' : '#92400e',
});

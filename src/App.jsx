import { useEffect, useState } from 'react';
import {
  getComplaints,
  submitComplaint,
  resolveComplaint,
  submitFeedback,
} from './api';

const CATEGORIES = {
  Academic: [
    'Timetable / Class Clash',
    'Syllabus / Study Material',
    'Faculty / Attendance Query',
  ],
  Examination: [
    'Exam Form / Admit Card',
    'Result / Marks Discrepancy',
    'Re-evaluation / Backlog',
  ],
  'Fees and Scholarship': [
    'Tuition / Hostel Fee Receipt',
    'Scholarship Verification',
    'Fee Refund Request',
  ],
  Hostel: [
    'Room Maintenance / Furniture',
    'Mess Food Quality',
    'Water / Electricity / Wi-Fi',
  ],
  Library: [
    'Book Issue / Return Limit',
    'Late Fine / Lost Book',
    'Digital Resource Access',
  ],
  'Technical and IT': [
    'Student Portal / ERP Login',
    'College Email / Wi-Fi Issue',
    'Lab System / Software Issue',
  ],
  Transportation: [
    'Bus Pass / Route Issue',
    'Bus Timing / Delay',
    'Stop Change Request',
  ],
  'Student Welfare and Personal Issues': [
    'Counseling / Mental Wellness',
    'Medical / Emergency Support',
    'Anti-Ragging / General Welfare',
  ],
};

const categoryKeys = Object.keys(CATEGORIES);

export function App() {
  const [activeTab, setActiveTab] = useState('submit');
  const [studentId, setStudentId] = useState('102');
  const [category, setCategory] = useState(categoryKeys[0]);
  const [subIssue, setSubIssue] = useState(CATEGORIES[categoryKeys[0]][0]);
  const [description, setDescription] = useState('');

  const [complaints, setComplaints] = useState([]);
  const [adminNotes, setAdminNotes] = useState({});
  const [feedbackInputs, setFeedbackInputs] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAllComplaints = async () => {
    try {
      setErrorMsg('');
      const rows = await getComplaints();
      setComplaints(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  useEffect(() => {
    fetchAllComplaints();
  }, []);

  const handleCategoryChange = (e) => {
    const nextCat = e.target.value;
    setCategory(nextCat);
    setSubIssue(CATEGORIES[nextCat][0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErrorMsg('');
      setSuccessMsg('');
      setLoading(true);

      await submitComplaint({
        student_id: Number(studentId),
        category,
        sub_issue: subIssue,
        description: description.trim(),
      });

      setDescription('');
      setSuccessMsg('Complaint filed and saved.');
      await fetchAllComplaints();
      setActiveTab('track');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (complaintId) => {
    try {
      setErrorMsg('');
      setSuccessMsg('');
      const note = adminNotes[complaintId] || 'Resolved by Admin.';
      await resolveComplaint(complaintId, note);
      setSuccessMsg(`Complaint #${complaintId} resolved and student notified.`);
      await fetchAllComplaints();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSendFeedback = async (complaintId) => {
    const text = (feedbackInputs[complaintId] || '').trim();
    if (!text) {
      setErrorMsg('Please enter feedback before submitting.');
      return;
    }
    try {
      setErrorMsg('');
      setSuccessMsg('');
      await submitFeedback(complaintId, text);
      setSuccessMsg(`Feedback saved for Complaint #${complaintId}.`);
      await fetchAllComplaints();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #0f4c81, #008080)',
          color: '#fff',
          padding: '28px 20px',
          borderRadius: '14px',
          textAlign: 'center',
          marginBottom: '20px',
        }}
      >
        <h1 style={{ margin: '0 0 8px 0' }}>Student Help Desk</h1>
        <p style={{ margin: '0 0 18px 0', opacity: 0.9 }}>Your Problems, Our Responsibility</p>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              background: activeTab === 'submit' ? '#fff' : 'rgba(255,255,255,0.2)',
              color: activeTab === 'submit' ? '#0f4c81' : '#fff',
            }}
          >
            Submit Complaint
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('track')}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              background: activeTab === 'track' ? '#fff' : 'rgba(255,255,255,0.2)',
              color: activeTab === 'track' ? '#0f4c81' : '#fff',
            }}
          >
            Track Complaints ({resolvedCount} Resolved)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold',
              background: activeTab === 'admin' ? '#fff' : 'rgba(255,255,255,0.2)',
              color: activeTab === 'admin' ? '#0f4c81' : '#fff',
            }}
          >
            Admin Panel ({complaints.length})
          </button>
        </div>
      </div>

      {errorMsg && (
        <div style={{ padding: '12px', marginBottom: '16px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px' }}>
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div style={{ padding: '12px', marginBottom: '16px', background: '#dcfce7', color: '#166534', borderRadius: '8px' }}>
          {successMsg}
        </div>
      )}

      {activeTab === 'submit' && (
        <form
          onSubmit={handleSubmit}
          style={{ border: '1px solid #d1d5db', padding: '20px', borderRadius: '12px', background: '#fff' }}
        >
          <h2 style={{ marginTop: 0 }}>Submit Your Complaint</h2>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Student ID</label>
            <input
              type="number"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Category</label>
            <select
              value={category}
              onChange={handleCategoryChange}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            >
              {categoryKeys.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Sub-Issue</label>
            <select
              value={subIssue}
              onChange={(e) => setSubIssue(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            >
              {CATEGORIES[category].map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your issue..."
              required
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '12px 22px',
              background: '#0f4c81',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      )}

      {activeTab === 'track' && (
        <div>
          <h2>Track Submitted Complaints & Notifications</h2>
          {complaints.length === 0 ? (
            <p>No complaints submitted yet.</p>
          ) : (
            complaints.map((item) => (
              <div
                key={item.complaint_id}
                style={{
                  border: '1px solid #d1d5db',
                  borderRadius: '10px',
                  padding: '16px',
                  marginBottom: '14px',
                  background: '#fff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>
                    #{item.complaint_id} — {item.category} ({item.sub_issue})
                  </strong>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      background: item.status === 'Resolved' ? '#dcfce7' : '#fef3c7',
                      color: item.status === 'Resolved' ? '#166534' : '#92400e',
                    }}
                  >
                    {item.status}
                  </span>
                </div>

                <p style={{ margin: '8px 0' }}>{item.description}</p>
                <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#555' }}>
                  Student ID: {item.student_id} {item.student_name ? `(${item.student_name})` : ''}
                </p>

                {item.status === 'Resolved' && (
                  <div
                    style={{
                      marginTop: '10px',
                      padding: '12px',
                      background: '#eff6ff',
                      borderLeft: '4px solid #2563eb',
                      borderRadius: '6px',
                    }}
                  >
                    <p style={{ margin: '0 0 6px 0', fontWeight: 'bold', color: '#1e40af' }}>
                      Notification: Your complaint #{item.complaint_id} has been resolved!
                    </p>
                    {item.admin_note && (
                      <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>
                        <strong>Admin Remark:</strong> {item.admin_note}
                      </p>
                    )}

                    {item.student_feedback ? (
                      <p style={{ margin: 0, color: '#166534', fontWeight: 'bold' }}>
                        Your Feedback: "{item.student_feedback}"
                      </p>
                    ) : (
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                        <input
                          type="text"
                          placeholder="Write your feedback on the resolution..."
                          value={feedbackInputs[item.complaint_id] || ''}
                          onChange={(e) =>
                            setFeedbackInputs({ ...feedbackInputs, [item.complaint_id]: e.target.value })
                          }
                          style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSendFeedback(item.complaint_id)}
                          style={{
                            padding: '8px 14px',
                            background: '#166534',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          Submit Feedback
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'admin' && (
        <div>
          <h2>Admin Panel — View & Resolve Complaints</h2>
          {complaints.length === 0 ? (
            <p>No complaints in queue.</p>
          ) : (
            complaints.map((item) => (
              <div
                key={item.complaint_id}
                style={{
                  border: '1px solid #d1d5db',
                  borderRadius: '10px',
                  padding: '16px',
                  marginBottom: '14px',
                  background: '#fff',
                }}
              >
                <p style={{ margin: '0 0 6px 0' }}>
                  <strong>#{item.complaint_id}</strong> | Student ID: <strong>{item.student_id}</strong>{' '}
                  {item.student_name ? `(${item.student_name})` : ''} | Status: <strong>{item.status}</strong>
                </p>
                <p style={{ margin: '0 0 6px 0' }}>
                  <strong>{item.category}</strong> — {item.sub_issue}
                </p>
                <p style={{ margin: '0 0 10px 0' }}>{item.description}</p>

                {item.status !== 'Resolved' ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Optional resolution note for student..."
                      value={adminNotes[item.complaint_id] || ''}
                      onChange={(e) =>
                        setAdminNotes({ ...adminNotes, [item.complaint_id]: e.target.value })
                      }
                      style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                    />
                    <button
                      type="button"
                      onClick={() => handleResolve(item.complaint_id)}
                      style={{
                        padding: '8px 16px',
                        background: '#0f4c81',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                      }}
                    >
                      Mark Resolved & Notify Student
                    </button>
                  </div>
                ) : (
                  <div>
                    <p style={{ margin: '0 0 4px 0', color: '#166534' }}>
                      <strong>Resolved:</strong> {item.admin_note}
                    </p>
                    <p style={{ margin: 0, color: '#374151' }}>
                      <strong>Student Feedback:</strong> {item.student_feedback || 'Awaiting student feedback'}
                    </p>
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

export default App;

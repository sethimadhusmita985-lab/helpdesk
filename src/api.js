const API_BASE = '/api';

export async function fetchComplaints() {
  const response = await fetch(`${API_BASE}/complaints`);
  if (!response.ok) {
    throw new Error('Failed to fetch complaints from Neon');
  }
  const rows = await response.json();

  return rows.map((row) => ({
    ...row,
    studentName: row.student_name,
    rollNo: row.roll_no,
    subIssue: row.sub_issue,
    adminNote: row.admin_note,
    studentFeedback: row.student_feedback,
    createdAt: row.created_at
  }));
}

export const getComplaints = fetchComplaints;

export async function submitComplaint(complaintData) {
  const response = await fetch(`${API_BASE}/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaintData)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit complaint');
  }

  return response.json();
}

export const createComplaint = submitComplaint;

export async function updateComplaintStatus(id, status, extra = {}) {
  const response = await fetch(`${API_BASE}/complaints/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, ...extra })
  });

  if (!response.ok) {
    throw new Error('Failed to update complaint status');
  }

  return response.json();
}

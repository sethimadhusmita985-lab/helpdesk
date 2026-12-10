const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export async function getComplaints() {
  const res = await fetch(`${API_BASE_URL}/complaints`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load complaints');
  return data;
}

export async function submitComplaint(payload) {
  const res = await fetch(`${API_BASE_URL}/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit complaint');
  return data;
}

export async function resolveComplaint(complaintId, adminNote) {
  const res = await fetch(`${API_BASE_URL}/complaints/${complaintId}/resolve`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ admin_note: adminNote }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to resolve complaint');
  return data;
}

export async function submitFeedback(complaintId, feedback) {
  const res = await fetch(`${API_BASE_URL}/complaints/${complaintId}/feedback`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ feedback }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit feedback');
  return data;
}

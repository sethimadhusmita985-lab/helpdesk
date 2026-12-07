const SUPABASE_URL = "https://odbecapydukuzprsbzgl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_F8aGFOYkO4RJKOPtsIZtCw_-YY_uKXM";

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

export async function submitComplaint(complaintData) {
  const payload = {
    student_name: (complaintData.student_name || "").trim(),
    roll_number: (complaintData.roll_number || "").trim(),
    email: (complaintData.email || "").trim(),
    category: complaintData.category,
    sub_issue: complaintData.sub_issue ? complaintData.sub_issue.trim() : null,
    subject: (complaintData.subject || "").trim(),
    description: (complaintData.description || "").trim(),
  };

  const response = await fetch(`${SUPABASE_URL}/rest/v1/complaints`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to submit complaint: ${errorText}`);
  }

  return await response.json();
}

export async function getComplaintsByCategory(category) {
  const url = `${SUPABASE_URL}/rest/v1/complaints?category=eq.${encodeURIComponent(
    category
  )}&order=created_at.desc`;

  const response = await fetch(url, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch complaints: ${errorText}`);
  }

  return await response.json();
}
export async function getAllComplaints() {
  const url = `${SUPABASE_URL}/rest/v1/complaints?order=created_at.desc`;

  const response = await fetch(url, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to load all complaints: ${errorText}`);
  }

  return await response.json();
}

export async function updateComplaintStatus(id, status) {
  const url = `${SUPABASE_URL}/rest/v1/complaints?id=eq.${encodeURIComponent(id)}`;

  const response = await fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update status: ${errorText}`);
  }

  return await response.json();
}
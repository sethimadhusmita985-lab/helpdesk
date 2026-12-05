const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_ANON_KEY";

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

// Save a new complaint to Supabase
export async function submitComplaint(complaintData) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/complaints`, {
    method: "POST",
    headers,
    body: JSON.stringify(complaintData),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to submit complaint: ${errorText}`);
  }

  return await response.json();
}

// Fetch complaints by category from Supabase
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


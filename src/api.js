import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function getComplaints() {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw new Error(JSON.stringify(error));
  return data || [];
}

export async function submitComplaint(payload) {
  const row = {
    student_name: payload.student_name || null,
    roll_no: payload.roll_no ? String(payload.roll_no) : null,
    category: payload.category,
    sub_issue: payload.sub_issue || null,
    subject: payload.subject || payload.sub_issue || payload.category,
    description: payload.description,
    status: 'Pending',
  };

  const { data, error } = await supabase
    .from('complaints')
    .insert([row])
    .select();

  if (error) throw new Error(JSON.stringify(error));
  return data?.[0] || null;
}

export async function updateComplaintStatus(id, status, admin_note = '') {
  const updates = { status };
  if (admin_note) updates.admin_note = admin_note;

  const { data, error } = await supabase
    .from('complaints')
    .update(updates)
    .eq('id', id)
    .select();

  if (error) throw new Error(JSON.stringify(error));
  return data?.[0] || null;
}

export async function resolveComplaint(id, admin_note = 'Resolved by Admin.') {
  return updateComplaintStatus(id, 'Resolved', admin_note);
}

export async function submitFeedback(id, student_feedback) {
  const { data, error } = await supabase
    .from('complaints')
    .update({ student_feedback })
    .eq('id', id)
    .select();

  if (error) throw new Error(JSON.stringify(error));
  return data?.[0] || null;
}

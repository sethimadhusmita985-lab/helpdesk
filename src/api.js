import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getComplaints() {
  const { data, error } = await supabase
    .from('complaint')
    .select('*, student(student_name)')
    .order('complaint_id', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map((row) => ({
    ...row,
    student_name: row.student?.student_name || row.student_name || '',
  }));
}

export async function submitComplaint(payload) {
  const insertData = {
    student_id: Number(payload.student_id),
    category: payload.category,
    sub_issue: payload.sub_issue,
    description: payload.description,
    status: 'Pending',
    admin_note: '',
    student_feedback: '',
    student_notified: false,
  };

  const { data, error } = await supabase
    .from('complaint')
    .insert([insertData])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function resolveComplaint(complaintId, note) {
  const { data, error } = await supabase
    .from('complaint')
    .update({
      status: 'Resolved',
      admin_note: note || 'Resolved by Admin.',
      student_notified: true,
    })
    .eq('complaint_id', complaintId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function submitFeedback(complaintId, feedbackText) {
  const { data, error } = await supabase
    .from('complaint')
    .update({
      student_feedback: feedbackText,
    })
    .eq('complaint_id', complaintId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

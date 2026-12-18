import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function loginStaff(email, passcode) {
  const { data, error } = await supabase
    .from('staff_users')
    .select('id, name, email, passcode, role, assigned_module, assigned_submodule')
    .eq('email', email.trim().toLowerCase())
    .eq('passcode', passcode.trim())
    .single();

  if (error || !data) {
    throw new Error('Invalid Staff/Admin email or passcode.');
  }
  return data;
}

export async function submitComplaint(payload) {
  const { data, error } = await supabase
    .from('complaints')
    .insert([{ ...payload, status: 'Pending' }])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchStudentComplaints(rollNo) {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .eq('roll_no', rollNo.trim())
    .order('id', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

// RBAC Queue:
// - admin: ALL complaints
// - module_staff: ALL complaints in assigned_module (e.g., all Transportation issues)
// - submodule_staff: ONLY complaints matching assigned_module + assigned_submodule
export async function fetchComplaintsForRole(user) {
  let query = supabase.from('complaints').select('*');

  if (user.role === 'module_staff') {
    query = query.eq('category', user.assigned_module);
  } else if (user.role === 'submodule_staff') {
    query = query
      .eq('category', user.assigned_module)
      .eq('sub_issue', user.assigned_submodule);
  }

  const { data, error } = await query.order('id', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function markOpenedByStaff(complaintId, openedNote, staffUser) {
  if (!staffUser) throw new Error('Unauthorized.');

  const { data, error } = await supabase.rpc('staff_mark_opened', {
    p_complaint_id: complaintId,
    p_opened_note: openedNote || '',
    p_email: staffUser.email,
    p_passcode: staffUser.passcode,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function submitStaffReport(complaintId, staffReport, staffUser) {
  if (!staffUser) throw new Error('Unauthorized.');

  const { data, error } = await supabase.rpc('staff_submit_report', {
    p_complaint_id: complaintId,
    p_staff_report: staffReport,
    p_email: staffUser.email,
    p_passcode: staffUser.passcode,
  });

  if (error) throw new Error(error.message);
  return data;
}

// ONLY Super Admin can call this RPC to change status
export async function adminUpdateStatus(id, status, note, user) {
  if (!user || user.role !== 'admin') {
    throw new Error('ACCESS DENIED: Only Super Admin can change ticket status.');
  }

  const { data, error } = await supabase.rpc('admin_update_complaint_status', {
    p_id: id,
    p_status: status,
    p_admin_note: note || '',
    p_admin_email: user.email,
    p_admin_passcode: user.passcode,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function submitStudentFeedback(id, feedback) {
  const { data, error } = await supabase
    .from('complaints')
    .update({ student_feedback: feedback })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

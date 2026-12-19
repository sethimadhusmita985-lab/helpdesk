import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment variables.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

function normalizeModuleKey(value) {
  const clean = (value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+issues$/i, '')
    .replace(/&/g, 'and')
    .replace(/\s+/g, ' ');

  if (clean === 'transport' || clean === 'transportation') return 'transportation';
  if (clean === 'exam' || clean === 'examination') return 'examination';
  if (clean === 'fees' || clean === 'fees and scholarship') return 'fees and scholarship';
  if (clean === 'hostel') return 'hostel';
  if (clean === 'library') return 'library';
  if (clean === 'it' || clean === 'technical' || clean === 'technical and it') return 'technical and it';
  if (clean === 'academic' || clean === 'academics') return 'academic';
  if (clean.includes('welfare')) return 'student welfare and personal issues';
  return clean;
}

/**
 * Authenticates Admin or Module Staff against public.staff_users
 */
export async function loginStaff(email, passcode) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = (passcode || '').trim();

  if (!cleanEmail || !cleanPass) {
    throw new Error('Please enter both email and passcode.');
  }

  const { data, error } = await supabase
    .from('staff_users')
    .select('id, name, email, role, assigned_module, assigned_submodule')
    .ilike('email', cleanEmail)
    .eq('passcode', cleanPass)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Unable to verify credentials.');
  }

  if (!data) {
    throw new Error('Invalid Staff/Admin email or passcode.');
  }

  return data;
}

/**
 * Submits a new student complaint into public.complaints
 */
export async function submitComplaint(payload) {
  const row = {
    student_name: (payload.student_name || '').trim(),
    roll_no: (payload.roll_no || '').trim(),
    category: payload.category,
    sub_issue: payload.sub_issue,
    subject: (payload.subject || '').trim(),
    description: (payload.description || '').trim(),
    status: 'Pending',
    opened_by_staff: false,
    informed_admin: false,
  };

  const { data, error } = await supabase
    .from('complaints')
    .insert([row])
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to submit complaint.');
  }

  return data;
}

/**
 * Fetches all complaints submitted by a specific student roll number
 */
export async function fetchStudentComplaints(rollNo) {
  const cleanRoll = (rollNo || '').trim();
  if (!cleanRoll) return [];

  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .eq('roll_no', cleanRoll)
    .order('id', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to fetch student complaints.');
  }

  return data || [];
}

/**
 * Fetches complaints isolated by user role (Super Admin sees all; Staff sees only their module/sub-module)
 */
export async function fetchComplaintsForRole(user) {
  if (!user) return [];

  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to fetch role complaints.');
  }

  const rows = data || [];
  if (user.role === 'admin') return rows;

  const targetModule = normalizeModuleKey(user.assigned_module);
  const targetSub = (user.assigned_submodule || '').trim().toLowerCase();

  return rows.filter((row) => {
    const rowMod = normalizeModuleKey(row.category);
    const rowSub = (row.sub_issue || '').trim().toLowerCase();
    if (targetModule && rowMod !== targetModule) return false;
    if (targetSub && rowSub !== targetSub) return false;
    return true;
  });
}

/**
 * Staff marks a complaint as opened and notifies the Admin
 */
export async function markOpenedByStaff(ticketId, note, user) {
  const { data, error } = await supabase
    .from('complaints')
    .update({
      opened_by_staff: true,
      informed_admin: true,
      staff_opened_note: note || `Opened by ${user?.name || 'Staff'}`,
    })
    .eq('id', ticketId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to mark ticket as opened.');
  }

  return data;
}

/**
 * Staff submits a ground resolution / action report to the Admin
 */
export async function submitStaffReport(ticketId, reportText, user) {
  const cleanReport = (reportText || '').trim();
  if (!cleanReport) {
    throw new Error('Please write a report before sending it to Admin.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({
      staff_report: cleanReport,
      opened_by_staff: true,
      informed_admin: true,
      solved_by: user?.name || user?.email || 'Module Staff',
    })
    .eq('id', ticketId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to submit staff report.');
  }

  return data;
}

/**
 * Super Admin updates complaint status (Pending -> In Progress -> Resolved) and admin note via RPC
 */
export async function adminUpdateStatus(ticketId, newStatus, adminNote, user) {
  if (!user || user.role !== 'admin') {
    throw new Error('RBAC VIOLATION: Only Super Admin can update complaint status.');
  }

  const { data, error } = await supabase.rpc('admin_update_complaint_status', {
    p_ticket_id: ticketId,
    p_status: newStatus,
    p_admin_note: (adminNote || '').trim(),
    p_actor_email: user.email,
  });

  if (error) {
    throw new Error(error.message || 'Failed to update complaint status.');
  }

  return data;
}

/**
 * Student saves feedback on their submitted complaint
 */
export async function submitStudentFeedback(ticketId, feedbackText) {
  const { data, error } = await supabase
    .from('complaints')
    .update({
      student_feedback: (feedbackText || '').trim(),
    })
    .eq('id', ticketId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to save student feedback.');
  }

  return data;
}

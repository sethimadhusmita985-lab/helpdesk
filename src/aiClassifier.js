// src/api.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 1. Authenticate Admin or Module/Sub-Module Staff
export async function loginStaff(email, passcode) {
  const { data, error } = await supabase
    .from('staff_users')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .eq('passcode', passcode.trim())
    .single();

  if (error || !data) {
    throw new Error('Invalid Staff/Admin email or passcode.');
  }
  return data;
}

// 2. Submit a new complaint (Student)
export async function submitComplaint(payload) {
  const { data, error } = await supabase
    .from('complaints')
    .insert([
      {
        student_name: payload.student_name,
        roll_no: payload.roll_no,
        category: payload.category,
        sub_issue: payload.sub_issue,
        subject: payload.subject,
        description: payload.description,
        status: 'Pending',
        admin_note: '',
        staff_report: '',
        informed_admin: false,
        solved_by: '',
        student_feedback: '',
      },
    ])
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

// 3. Fetch complaints for a specific Student (Privacy: only their roll_no)
export async function fetchStudentComplaints(rollNo) {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .eq('roll_no', rollNo.trim())
    .order('id', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

// 4. Fetch complaints based on RBAC Role (Admin vs Module Staff vs Sub-Module Staff)
export async function fetchComplaintsForRole(user) {
  let query = supabase.from('complaints').select('*').order('id', { ascending: false });

  if (user.role === 'module_staff') {
    // Can ONLY see complaints in their assigned module (e.g., Transportation)
    query = query.eq('category', user.assigned_module);
  } else if (user.role === 'submodule_staff') {
    // Can ONLY see complaints in their exact sub-module (e.g., Late Bus / Delay in Bus)
    query = query
      .eq('category', user.assigned_module)
      .eq('sub_issue', user.assigned_submodule);
  }
  // If user.role === 'admin', no filter is applied -> Admin sees ALL complaints

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

// 5. Staff Action: Solve issue on ground & Inform Admin (CANNOT change official status)
export async function submitStaffReport(complaintId, staffReport, staffUser) {
  if (staffUser.role !== 'module_staff' && staffUser.role !== 'submodule_staff') {
    throw new Error('Unauthorized: Only assigned Module/Sub-Module staff can submit staff reports.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({
      staff_report: staffReport,
      informed_admin: true,
      solved_by: `${staffUser.name} (${staffUser.assigned_submodule || staffUser.assigned_module})`,
    })
    .eq('id', complaintId)
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

// 6. Admin-ONLY Action: Change final status (Pending / In Progress / Resolved)
export async function adminUpdateStatus(complaintId, newStatus, adminNote, currentUser) {
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('ACCESS DENIED: Only Super Admin has permission to change complaint status.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({
      status: newStatus,
      admin_note: adminNote,
    })
    .eq('id', complaintId)
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

// 7. Student Action: Submit feedback after Admin marks complaint Resolved
export async function submitStudentFeedback(complaintId, feedback) {
  const { data, error } = await supabase
    .from('complaints')
    .update({ student_feedback: feedback })
    .eq('id', complaintId)
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

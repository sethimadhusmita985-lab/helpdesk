// Staff opens complaint & notifies Admin so Admin can move status: Pending -> In Progress
export async function markOpenedByStaff(complaintId, openedNote, staffUser) {
  if (!staffUser || (staffUser.role !== 'module_staff' && staffUser.role !== 'submodule_staff')) {
    throw new Error('Unauthorized: Only assigned staff can mark a complaint opened.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({
      opened_by_staff: true,
      staff_opened_note:
        openedNote ||
        `Opened by ${staffUser.name} (${staffUser.assigned_submodule || staffUser.assigned_module})`,
    })
    .eq('id', complaintId)
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

// Staff solves complaint & notifies Admin so Admin can move status: In Progress -> Resolved
export async function submitStaffReport(complaintId, staffReport, staffUser) {
  if (!staffUser || (staffUser.role !== 'module_staff' && staffUser.role !== 'submodule_staff')) {
    throw new Error('Unauthorized: Only assigned staff can submit resolution reports.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({
      opened_by_staff: true,
      staff_report: staffReport,
      informed_admin: true,
      solved_by: `${staffUser.name} (${staffUser.assigned_submodule || staffUser.assigned_module})`,
    })
    .eq('id', complaintId)
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

// Fetch tickets scoped strictly by user role (RBAC)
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

// Only Super Admin can update official ticket status (Pending -> In Progress -> Resolved)
export async function adminUpdateStatus(id, status, note, user) {
  if (!user || user.role !== 'admin') {
    throw new Error('ACCESS DENIED: Only Super Admin can change ticket status.');
  }

  const { data, error } = await supabase
    .from('complaints')
    .update({ status, admin_note: note })
    .eq('id', id)
    .select();

  if (error) throw new Error(error.message);
  return data[0];
}

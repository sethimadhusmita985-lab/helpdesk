import { createClient } from '@supabase/supabase-js';

// Uses Vercel/Vite env vars if set, or paste your Supabase URL & Anon Key directly between the quotes
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const TABLE_NAME = 'complaints'; // Change to 'complaint' if your Supabase table is singular

export async function fetchComplaints() {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Fetch error:', error);
    throw error;
  }
  return data || [];
}

export const getComplaints = fetchComplaints;

export async function submitComplaint(complaintData) {
  const payload = {
    student_name: complaintData.student_name || complaintData.studentName,
    roll_no: complaintData.roll_no || complaintData.rollNo,
    category: complaintData.category,
    sub_issue: complaintData.sub_issue || complaintData.subIssue,
    subject: complaintData.subject,
    description: complaintData.description,
    status: complaintData.status || 'Pending'
  };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('Insert error:', error);
    throw error;
  }
  return data;
}

export const createComplaint = submitComplaint;

export async function updateComplaintStatus(id, newStatus) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({ status: newStatus })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Status update error:', error);
    throw error;
  }
  return data;
}

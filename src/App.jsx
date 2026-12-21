import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import "./App.css";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const STAFF_MODULES_ROW_1 = [
  { key: "transportation", label: "Transportation Staff", email: "transport@college.edu", icon: "bus" },
  { key: "hostel", label: "Hostel Staff", email: "hostel@college.edu", icon: "bed" },
  { key: "academic", label: "Academic Staff", email: "academic@college.edu", icon: "cap" },
  { key: "examination", label: "Examination Staff", email: "exam@college.edu", icon: "clipboard" },
  { key: "fees", label: "Fees and Scholarship Staff", email: "fees@college.edu", icon: "coins" },
];

const STAFF_MODULES_ROW_2 = [
  { key: "library", label: "Library Staff", email: "library@college.edu", icon: "book" },
  { key: "technical", label: "Technical and IT Staff", email: "it@

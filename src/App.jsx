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
  { key: "technical", label: "Technical and IT Staff", email: "it@college.edu", icon: "monitor" },
  { key: "welfare", label: "Student Welfare and Personal Issues Staff", email: "welfare@college.edu", icon: "welfare" },
];

function ModuleIcon({ type }) {
  const props = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (type) {
    case "bus":
      return (
        <svg {...props}>
          <rect x="4" y="3" width="16" height="14" rx="3" />
          <path d="M4 11h16M8 17v2M16 17v2M7 14h.01M17 14h.01" />
        </svg>
      );
    case "bed":
      return (
        <svg {...props}>
          <path d="M3 7v11M3 14h18M21 18v-5a3 3 0 0 0-3-3H9v4" />
          <circle cx="6.5" cy="10.5" r="1.5" />
        </svg>
      );
    case "cap":
      return (
        <svg {...props}>
          <path d="M2 10l10-5 10 5-10 5-10-5z" />
          <path d="M6 12v5c3 2 9 2 12 0v-5M22 10v6" />
        </svg>
      );
    case "clipboard":
      return (
        <svg {...props}>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 4h6v3H9zM9 11h6M9 15h4" />
        </svg>
      );
    case "coins":
      return (
        <svg {...props}>
          <ellipse cx="12" cy="7" rx="6" ry="2.5" />
          <path d="M6 7v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7" />
          <path d="M6 12v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M2 6h6a4 4 0 0 1 4 4v10a3 3 0 0 0-3-3H2z" />
          <path d="M22 6h-6a4 4 0 0 0-4 4v10a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case "monitor":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </svg>
      );
    case "welfare":
    default:
      return (
        <svg {...props}>
          <path d="M12 13s-4-2.4-4-5a2.2 2.2 0 0 1 4-1.2A2.2 2.2 0 0 1 16 8c0 2.6-4 5-4 5z" />
          <path d="M4 14c2 0 3 2 5 2h6c2 0 3-2 5-2M6 19h12" />
        </svg>
      );
  }
}

export function normalizeModuleKey(value = "") {
  const v = String(value).toLowerCase().trim();
  if (v.includes("transport") || v.includes("bus

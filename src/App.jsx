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
  if (v.includes("transport") || v.includes("bus")) return "transportation";
  if (v.includes("hostel") || v.includes("mess") || v.includes("room")) return "hostel";
  if (v.includes("academ") || v.includes("timetable") || v.includes("attend")) return "academic";
  if (v.includes("exam")) return "examination";
  if (v.includes("fee") || v.includes("scholar")) return "fees";
  if (v.includes("librar") || v.includes("book")) return "library";
  if (v.includes("tech") || v.includes("it") || v.includes("wifi") || v.includes("portal")) return "technical";
  if (v.includes("welfare") || v.includes("personal") || v.includes("counsel")) return "welfare";
  return v || "academic";
}

function classifyComplaintText(text = "") {
  const t = text.toLowerCase();
  if (t.includes("bus") || t.includes("late") || t.includes("transport")) {
    return { category: "transportation", subIssue: "Late Bus / Delay in Bus" };
  }
  if (t.includes("mess") || t.includes("food") || t.includes("hostel") || t.includes("room")) {
    return { category: "hostel", subIssue: "Mess / Room Maintenance" };
  }
  if (t.includes("fee") || t.includes("scholarship") || t.includes("receipt")) {
    return { category: "fees", subIssue: "Fee / Scholarship Query" };
  }
  if (t.includes("exam") || t.includes("admit") || t.includes("marks")) {
    return { category: "examination", subIssue: "Exam Schedule / Evaluation" };
  }
  if (t.includes("book") || t.includes("library")) {
    return { category: "library", subIssue: "Book Availability / Fine" };
  }
  if (t.includes("wifi") || t.includes("login") || t.includes("portal") || t.includes("projector")) {
    return { category: "technical", subIssue: "Network / Portal Issue" };
  }
  if (t.includes("ragging") || t.includes("welfare") || t.includes("counsel")) {
    return { category: "welfare", subIssue: "Student Welfare Support" };
  }
  return { category: "academic", subIssue: "Timetable / Attendance" };
}

function getSupabaseHost() {
  if (!supabaseUrl) return "MISSING VITE_SUPABASE_URL";
  try {
    return new URL(supabaseUrl).host;
  } catch {
    return "INVALID VITE_SUPABASE_URL";
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState("staff");
  const [selectedModule, setSelectedModule] = useState("academic");
  const [staffEmail, setStaffEmail] = useState("fees@college.edu");
  const [staffPassword, setStaffPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [adminEmail, setAdminEmail] = useState("admin@college.edu");
  const [adminPassword, setAdminPassword] = useState("");

  const [sessionUser, setSessionUser] = useState(null);
  const [localPortalRole, setLocalPortalRole] = useState(null);
  const [staffProfile, setStaffProfile] = useState(null);
  const [staffRoster, setStaffRoster] = useState([]);
  const [complaints, setComplaints] = useState([]);

  const [trackRollNo, setTrackRollNo] = useState("");
  const [formData, setFormData] = useState({
    roll_no: "",
    student_name: "",
    subject: "",
    description: "",
  });
  const [staffReportDrafts, setStaffReportDrafts] = useState({});
  const [adminNoteDrafts, setAdminNoteDrafts] = useState({});

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isStaffLoggedIn =
    Boolean(sessionUser) || localPortalRole === "staff" || localPortalRole === "admin";
  const isSuperAdmin =
    (sessionUser?.email || "").toLowerCase() === "admin@college.edu" ||
    staffProfile?.role === "admin" ||
    localPortalRole === "admin";

  useEffect(() => {
    fetchComplaints();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const user = data?.session?.user || null;
      setSessionUser(user);
      if (user?.email) loadStaffProfile(user.email);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user || null;
      setSessionUser(user);
      if (user?.email) {
        loadStaffProfile(user.email);
      } else {
        setStaffProfile(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  async function loadStaffProfile(email) {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("staff_users")
      .select("*")
      .ilike("email", email)
      .maybeSingle();

    if (!error && data) {
      setStaffProfile(data);
      if (data.role === "admin") fetchStaffRoster();
    }
  }

  async function fetchComplaints() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) setComplaints(data);
  }

  async function fetchStaffRoster() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("staff_users")
      .select("*")
      .order("email", { ascending: true });

    if (!error && Array.isArray(data)) setStaffRoster(data);
  }

  function handleSelectModule(mod) {
    setSelectedModule(mod.key);
    setStaffEmail(mod.email);
    setErrorMessage("");
  }

  async function handleStaffLogin(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    const email = staffEmail.trim();
    if (!supabase) {
      setLocalPortalRole("staff");
      setStaffProfile({ email, assigned_module: selectedModule, permissions_status: "active" });
      setStatusMessage("Opened " + selectedModule + " Staff workspace.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: staffPassword,
    });
    setLoading(false);

    if (error) {
      setErrorMessage(error.message + " (" + getSupabaseHost() + ")");
      return;
    }

    setSessionUser(data.user);
    setLocalPortalRole("staff");
    await loadStaffProfile(data.user.email);
    setStatusMessage("Signed in to " + email);
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    const email = adminEmail.trim();
    if (!supabase) {
      setLocalPortalRole("admin");
      setStatusMessage("Opened Super Admin Control Room.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: adminPassword,
    });
    setLoading(false);

    if (error) {
      setErrorMessage(error.message + " (" + getSupabaseHost() + ")");
      return;
    }

    setSessionUser(data.user);
    setLocalPortalRole("admin");
    await loadStaffProfile(data.user.email);
    await fetchStaffRoster();
    setStatusMessage("Super Admin authenticated.");
  }

  async function handleSignOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSessionUser(null);
    setLocalPortalRole(null);
    setStaffProfile(null);
    setStaffRoster([]);
    setStatusMessage("Signed out.");
  }

  async function handleBackToLogin() {
    await handleSignOut();
    setActiveTab("staff");
  }

  async function handleSubmitComplaint(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");
    if (!supabase) {
      setErrorMessage("Supabase environment variables are not configured.");
      return;
    }

    const routed = classifyComplaintText(formData.subject + " " + formData.description);
    setLoading(true);
    const { error } = await supabase.from("complaints").insert([
      {
        roll_no: formData.roll_no.trim(),
        student_name: formData.student_name.trim(),
        subject: formData.subject.trim(),
        description: formData.description.trim(),
        category: routed.category,
        sub_issue: routed.subIssue,
        status: "Pending",
      },
    ]);
    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setFormData({ roll_no: "", student_name: "", subject: "", description: "" });
    setStatusMessage("Complaint routed to " + routed.category + " (" + routed.subIssue + ").");
    fetchComplaints();
  }

  async function handleSaveStaffReport(complaintId) {
    if (!supabase) return;
    const reportText = staffReportDrafts[complaintId] || "";
    const { error } = await supabase
      .from("complaints")
      .update({ staff_report: reportText, updated_at: new Date().toISOString() })
      .eq("id", complaintId);

    if (error) setErrorMessage(error.message);
    else {
      setStatusMessage("Staff report saved.");
      fetchComplaints();
    }
  }

  async function handleAdminStatusUpdate(complaintId, newStatus) {
    if (!supabase) return;
    setErrorMessage("");
    setStatusMessage("");
    const note = adminNoteDrafts[complaintId] ?? null;

    const updatePayload = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };
    if (note !== null && note !== "") {
      updatePayload.admin_note = note;
    }

    const { error } = await supabase
      .from("complaints")
      .update(updatePayload)
      .eq("id", complaintId);

    if (error) {
      setErrorMessage(error.message);
    } else {
      setStatusMessage("Status updated to " + newStatus + ".");
      fetchComplaints();
    }
  }

  async function handleToggleStaffPermission(staffRow) {
    if (!supabase) return;
    const nextStatus = staffRow.permissions_status === "active" ? "revoked" : "active";
    const { error } = await supabase
      .from("staff_users")
      .update({
        permissions_status: nextStatus,
        updated_by_admin: sessionUser?.email || "admin@college.edu",
        updated_at: new Date().toISOString(),
      })
      .eq("id", staffRow.id);

    if (error) setErrorMessage(error.message);
    else {
      setStatusMessage(staffRow.email + " marked " + nextStatus + ".");
      fetchStaffRoster();
    }
  }

  const scopedStaffComplaints = useMemo(() => {
    const activeKey = normalizeModuleKey(staffProfile?.assigned_module || selectedModule);
    return complaints.filter((c) => normalizeModuleKey(c.category) === activeKey);
  }, [complaints, staffProfile, selectedModule]);

  const trackedComplaints = useMemo(() => {
    const q = trackRollNo.trim().toLowerCase();
    if (!q) return complaints;
    return complaints.filter((c) => (c.roll_no || "").toLowerCase().includes(q));
  }, [complaints, trackRollNo]);

  return (
    <div className="app-root">
      <div className="decor-wave" aria-hidden="true" />
      <div className="decor-left" aria-hidden="true" />
      <div className="decor-right" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <ModuleIcon type="cap" />
          <span>Student Help Desk</span>
        </div>

        <nav className="nav-pills" aria-label="Primary Portals">
          <button
            type="button"
            className={activeTab === "submit" ? "nav-pill active" : "nav-pill"}
            onClick={() => setActiveTab("submit")}
          >
            Submit Complaint
          </button>
          <button
            type="button"
            className={activeTab === "track" ? "nav-pill active" : "nav-pill"}
            onClick={() => setActiveTab("track")}
          >
            Track Complaints
          </button>
          <button
            type="button"
            className={activeTab === "staff" ? "nav-pill active" : "nav-pill"}
            onClick={() => setActiveTab("staff")}
          >
            Staff Panel
          </button>
          <button
            type="button"
            className={activeTab === "admin" ? "nav-pill active" : "nav-pill"}
            onClick={() => setActiveTab("admin")}
          >
            Admin Panel
          </button>
        </nav>

        <div className="topbar-actions">
          {sessionUser || localPortalRole ? (
            <button type="button" className="nav-pill" onClick={handleSignOut}>
              Logout
            </button>
          ) : (
            <span className="session-chip">Guest</span>
          )}
        </div>
      </header>

      <section className="hero">
        <h1>
          <span className="hero-headset" aria-hidden="true" />
          Student <span>Help Desk</span>
        </h1>
        <p>Role-Gated Admin &amp; Module Staff Portals</p>
      </section>

      <main className="auth-shell">
        {(statusMessage || errorMessage) && (
          <div className={errorMessage ? "alert alert-error" : "alert alert-ok"}>
            {errorMessage || statusMessage}
          </div>
        )}

        {activeTab === "submit" && (
          <section className="auth-card">
            <div className="auth-header">
              <div className="auth-badge">
                <ModuleIcon type="clipboard" />
              </div>
              <h2>Submit Complaint</h2>
              <p>AI routing automatically assigns your ticket to the right module desk.</p>
            </div>

            <form className="field-stack" onSubmit={handleSubmitComplaint}>
              <input
                className="input-box"
                type="text"
                placeholder="Roll Number (e.g., 2570110)"
                value={formData.roll_no}
                onChange={(e) => setFormData({ ...formData, roll_no: e.target.value })}
                required
              />
              <input
                className="input-box"
                type="text"
                placeholder="Student Name"
                value={formData.student_name}
                onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                required
              />
              <input
                className="input-box"
                type="text"
                placeholder="Subject (e.g., Bus delayed near campus)"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
              <textarea
                className="input-box"
                rows={4}
                placeholder="Describe the issue clearly..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
              <button className="primary-cta" type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Submit Complaint"}
              </button>
            </form>
          </section>
        )}

        {activeTab === "track" && (
          <section className="auth-card">
            <div className="auth-header">
              <div className="auth-badge">
                <ModuleIcon type="book" />
              </div>
              <h2>Track Complaints</h2>
              <p>Check live status across Pending, In Progress, and Resolved.</p>
            </div>

            <input
              className="input-box"
              type="text"
              placeholder="Filter by Roll Number..."
              value={trackRollNo}
              onChange={(e) => setTrackRollNo(e.target.value)}
            />

            <div className="ticket-list">
              {trackedComplaints.length === 0 ? (
                <p className="muted-center">No matching complaints found.</p>
              ) : (
                trackedComplaints.map((item) => (
                  <article className="ticket-row" key={item.id}>
                    <div>
                      <strong>{item.subject || "Complaint"}</strong>
                      <div className="ticket-meta">
                        Roll: {item.roll_no} | {item.category} / {item.sub_issue || "General"}
                      </div>
                      {item.admin_note && (
                        <div className="ticket-note">Admin Note: {item.admin_note}</div>
                      )}
                    </div>
                    <span
                      className={"status-badge status-" + item.status.toLowerCase().replace(/\s+/g, "-")}
                    >
                      {item.status}
                    </span>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {activeTab === "staff" && (
          <section className="auth-card">
            <div className="auth-header">
              <div className="auth-header-row">
                <div className="auth-badge">
                  <ModuleIcon type="welfare" />
                </div>
                <h2>Module Staff Login</h2>
              </div>
              <p>
                Select or enter your department staff account to open your dedicated module workspace.
              </p>
              <div className="ticket-meta">Auth host: {getSupabaseHost()}</div>
            </div>

            <div className="staff-grid-top" role="group" aria-label="Primary Staff Modules">
              {STAFF_MODULES_ROW_1.map((mod) => (
                <button
                  key={mod.key}
                  type="button"
                  className={selectedModule === mod.key ? "staff-tile selected" : "staff-tile"}
                  onClick={() => handleSelectModule(mod)}
                >
                  <span className="tile-icon">
                    <ModuleIcon type={mod.icon} />
                  </span>
                  <span>{mod.label}</span>
                </button>
              ))}
            </div>

            <div className="staff-grid-bottom" role="group" aria-label="Additional Staff Modules">
              {STAFF_MODULES_ROW_2.map((mod) => (
                <button
                  key={mod.key}
                  type="button"
                  className={
                    selectedModule === mod.key
                      ? "staff-tile staff-tile-wide selected"
                      : "staff-tile staff-tile-wide"
                  }
                  onClick={() => handleSelectModule(mod)}
                >
                  <span className="tile-icon">
                    <ModuleIcon type={mod.icon} />
                  </span>
                  <span>{mod.label}</span>
                </button>
              ))}
            </div>

            {!isStaffLoggedIn ? (
              <form className="field-stack" onSubmit={handleStaffLogin}>
                <div className="input-icon-wrap">
                  <span className="field-icon" aria-hidden="true">@</span>
                  <input
                    className="input-box input-with-icon"
                    type="email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="fees@college.edu"
                    required
                  />
                </div>

                <div className="input-icon-wrap">
                  <span className="field-icon" aria-hidden="true">*</span>
                  <input
                    className="input-box input-with-icon input-with-eye"
                    type={showPassword ? "text" : "password"}
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder="Password"
                    required
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <button className="primary-cta" type="submit" disabled={loading}>
                  {loading ? "Signing in..." : "-> Login to Staff Panel"}
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    setLocalPortalRole("staff");
                    setStaffProfile({
                      email: staffEmail.trim(),
                      assigned_module: selectedModule,
                      permissions_status: "active",
                    });
                    setStatusMessage("Opened " + selectedModule + " Staff workspace.");
                  }}
                >
                  Open Staff Workspace (Demo / Viva)
                </button>
              </form>
            ) : (
              <div className="workspace-box">
                <div className="workspace-banner workspace-toolbar">
                  <div>
                    <strong>Logged in:</strong> {sessionUser?.email || staffEmail} |{" "}
                    <strong>Module:</strong> {staffProfile?.assigned_module || selectedModule} |{" "}
                    <strong>Access:</strong> {staffProfile?.permissions_status || "active"}
                  </div>
                  <div className="action-row">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={handleBackToLogin}
                    >
                      &lt;- Back
                    </button>
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={handleSignOut}
                    >
                      Logout
                    </button>
                  </div>
                </div>

                {staffProfile?.permissions_status === "revoked" ? (
                  <div className="alert alert-error">
                    Your staff permissions have been revoked by the Super Admin.
                  </div>
                ) : (
                  <div className="ticket-list">
                    {scopedStaffComplaints.length === 0 ? (
                      <p className="muted-center">No complaints assigned to this module.</p>
                    ) : (
                      scopedStaffComplaints.map((item) => (
                        <article className="ticket-row" key={item.id}>
                          <div className="ticket-body">
                            <strong>{item.subject || "Complaint"}</strong>
                            <div className="ticket-meta">
                              Roll: {item.roll_no} | Status: {item.status}
                            </div>
                            <p>{item.description}</p>
                            <textarea
                              className="input-box"
                              rows={2}
                              placeholder="Write resolution report for Super Admin..."
                              value={staffReportDrafts[item.id] ?? item.staff_report ?? ""}
                              onChange={(e) =>
                                setStaffReportDrafts({
                                  ...staffReportDrafts,
                                  [item.id]: e.target.value,
                                })
                              }
                            />
                            <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => handleSaveStaffReport(item.id)}
                            >
                              Save Report
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {activeTab === "admin" && (
          <section className="auth-card">
            <div className="auth-header">
              <div className="auth-badge">
                <ModuleIcon type="monitor" />
              </div>
              <h2>Super Admin Control Room</h2>
              <p>Global ticket queue, dynamic RBAC role management, and status updates.</p>
              <div className="ticket-meta">Auth host: {getSupabaseHost()}</div>
            </div>

            {!isSuperAdmin ? (
              <form className="field-stack" onSubmit={handleAdminLogin}>
                <input
                  className="input-box"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@college.edu"
                  required
                />
                <input
                  className="input-box"
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Super Admin password"
                  required
                />
                <button className="primary-cta" type="submit" disabled={loading}>
                  {loading ? "Verifying..." : "Login to Admin Panel"}
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    setLocalPortalRole("admin");
                    fetchStaffRoster();
                    setStatusMessage("Opened Super Admin Control Room.");
                  }}
                >
                  Open Admin Workspace (Demo / Viva)
                </button>
              </form>
            ) : (
              <div className="workspace-box">
                <div className="workspace-banner workspace-toolbar">
                  <div>
                    <strong>Admin:</strong> {sessionUser?.email || adminEmail}
                  </div>
                  <div className="action-row">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => setActiveTab("staff")}
                    >
                      &lt;- Back
                    </button>
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={handleSignOut}
                    >
                      Logout
                    </button>
                  </div>
                </div>

                <h3>Staff Permissions Governance</h3>
                <div className="roster-list">
                  {staffRoster.map((row) => (
                    <div className="roster-row" key={row.id}>
                      <div>
                        <strong>{row.name}</strong> ({row.email}) -{" "}
                        <span>{row.assigned_module}</span>
                      </div>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => handleToggleStaffPermission(row)}
                      >
                        {row.permissions_status === "active" ? "Revoke Access" : "Grant Access"}
                      </button>
                    </div>
                  ))}
                </div>

                <h3>All Complaints Queue</h3>
                <div className="ticket-list">
                  {complaints.map((item) => (
                    <article className="ticket-row" key={item.id}>
                      <div className="ticket-body">
                        <strong>{item.subject || "Complaint"}</strong>
                        <div className="ticket-meta">
                          Roll: {item.roll_no} | {item.category} | Current: {item.status}
                        </div>
                        {item.staff_report && (
                          <div className="ticket-note">Staff Report: {item.staff_report}</div>
                        )}
                        <input
                          className="input-box"
                          type="text"
                          placeholder="Optional Super Admin note..."
                          value={adminNoteDrafts[item.id] ?? item.admin_note ?? ""}
                          onChange={(e) =>
                            setAdminNoteDrafts({
                              ...adminNoteDrafts,
                              [item.id]: e.target.value,
                            })
                          }
                        />
                        <div className="action-row">
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => handleAdminStatusUpdate(item.id, "Pending")}
                          >
                            Pending
                          </button>
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => handleAdminStatusUpdate(item.id, "In Progress")}
                          >
                            In Progress
                          </button>
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => handleAdminStatusUpdate(item.id, "Resolved")}
                          >
                            Resolved
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

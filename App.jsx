import { useState, useEffect } from "react";
import "./App.css";
import {
  submitComplaint,
  getComplaintsByCategory,
  getAllComplaints,
  updateComplaintStatus,
} from "./api";
import { predictComplaintRoute } from "./aiClassifier";

const CATEGORIES = [
  {
    title: "Academic Issues",
    description: "Problems related to teaching, classes, attendance, and marks.",
    icon: "📚",
    subIssues: [
      "Problems related to teaching and academics.",
      "Teachers not completing the syllabus.",
      "Classes not conducted regularly.",
      "Faculty not available during scheduled classes.",
      "Problems understanding course subjects.",
      "Incorrect attendance records.",
      "Internal marks not updated.",
      "Assignment submission problems.",
      "Timetable-related issues.",
      "Lab classes not conducted.",
      "Discrimination or unfair treatment in academics.",
    ],
  },
  {
    title: "Examination Issues",
    description: "Admit cards, exam forms, results, revaluation, and back papers.",
    icon: "📝",
    subIssues: [
      "Admit card not generated.",
      "Examination form submission problems.",
      "Incorrect marks in results.",
      "Revaluation application problems.",
      "Practical examination issues.",
      "Examination timetable conflicts.",
      "Back paper registration problems.",
      "Result not published.",
      "Mistakes in student examination details.",
      "Examination fee payment problems.",
    ],
  },
  {
    title: "Fees and Scholarship Issues",
    description: "Tuition payments, fee receipts, scholarships, and loan documents.",
    icon: "💳",
    subIssues: [
      "Tuition fee payment failure.",
      "Scholarship not received.",
      "Excess fee charged.",
      "Fee receipt not generated.",
      "Scholarship application problems.",
      "Education loan documentation issues.",
    ],
  },
  {
    title: "Hostel Issues",
    description: "Room maintenance, food quality, water, electricity, and Wi-Fi.",
    icon: "🏠",
    subIssues: [
      "Water supply problems.",
      "Electricity problems.",
      "Poor food quality.",
      "Unclean rooms.",
      "Wi-Fi not working.",
      "Washroom maintenance problems.",
      "Hostel security issues.",
      "Room allocation problems.",
      "Maintenance complaints.",
      "Harassment or inappropriate behaviour.",
    ],
  },
  {
    title: "Library Issues",
    description: "Library cards, book availability, fines, and reading room access.",
    icon: "📖",
    subIssues: [
      "Library card not generated.",
      "Books unavailable.",
      "Incorrect fine charged.",
      "Library opening hours problems.",
      "Online library access issues.",
      "Damaged books.",
      "Reading room facilities problems.",
    ],
  },
  {
    title: "Technical and IT Issues",
    description: "College Wi-Fi, student portal, labs, software, and email access.",
    icon: "💻",
    subIssues: [
      "College Wi-Fi not working.",
      "Student portal login problems.",
      "Password reset problems.",
      "Online assignment submission errors.",
      "Computer laboratory systems not working.",
      "Software installation problems.",
      "College website not opening.",
      "Online fee payment gateway errors.",
      "Student email account problems.",
      "Attendance portal errors.",
    ],
  },
  {
    title: "Transportation Issues",
    description: "Campus buses, routes, bus passes, and transit maintenance.",
    icon: "🚌",
    subIssues: [
      "Bus arriving late.",
      "Bus route problems.",
      "Bus pass not generated.",
      "Transportation fee issues.",
      "Driver behaviour complaints.",
      "Bus maintenance problems.",
    ],
  },
  {
    title: "Student Welfare and Personal Issues",
    description: "Counselling, safety, anti-ragging, wellness, and support.",
    icon: "🤝",
    subIssues: [
      "Ragging complaints.",
      "Bullying complaints.",
      "Harassment complaints.",
      "Mental stress and academic pressure.",
      "Discrimination complaints.",
      "Safety concerns.",
      "Counselling assistance requests.",
      "Accessibility and disability support.",
    ],
  },
];

function App() {
  // Pages: "home" | "submit" | "track" | "category"
  const [activePage, setActivePage] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchRoll, setSearchRoll] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [aiPrediction, setAiPrediction] = useState(null);
  const [manualCategoryOverride, setManualCategoryOverride] = useState(false);

  const [formData, setFormData] = useState({
    student_name: "",
    roll_number: "",
    email: "",
    category: "Academic Issues",
    sub_issue: "",
    subject: "",
    description: "",
  });

  const activeCategoryObj = CATEGORIES.find(
    (cat) => cat.title === selectedCategory
  );

  useEffect(() => {
    if (activePage === "track") {
      loadAllComplaintsList();
    }
  }, [activePage]);

  async function loadAllComplaintsList() {
    setLoading(true);
    setMessage("");
    try {
      const data = await getAllComplaints();
      setAllComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  function navigateTo(pageName) {
    setActivePage(pageName);
    setMessage("");
    if (pageName !== "category") {
      setSelectedCategory(null);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function runAiRouting(nextSubject, nextDescription, forceApply = false) {
    const prediction = predictComplaintRoute(nextSubject, nextDescription);
    setAiPrediction(prediction);

    if (prediction && (!manualCategoryOverride || forceApply)) {
      setFormData((prev) => ({
        ...prev,
        category: prediction.category,
        sub_issue: prediction.subIssue,
      }));
    }
  }

  async function handleOpenIssuePage(categoryTitle) {
    setSelectedCategory(categoryTitle);
    setActivePage("category");
    setMessage("");
    setLoading(true);
    setComplaints([]);
    window.scrollTo({ top: 0, behavior: "smooth" });

    try {
      const data = await getComplaintsByCategory(categoryTitle);
      setComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubIssueClick(subIssueText) {
    const cleanText = subIssueText.replace(/\.$/, "");
    setManualCategoryOverride(true);
    setFormData((prev) => ({
      ...prev,
      category: selectedCategory || "Academic Issues",
      sub_issue: cleanText,
      subject: cleanText,
    }));
    setActivePage("submit");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: value,
        ...(name === "category" ? { sub_issue: "" } : {}),
      };

      if (name === "category") {
        setManualCategoryOverride(true);
      }

      if (name === "subject" || name === "description") {
        const nextSubject = name === "subject" ? value : prev.subject;
        const nextDescription = name === "description" ? value : prev.description;
        const prediction = predictComplaintRoute(nextSubject, nextDescription);
        setAiPrediction(prediction);

        if (prediction && !manualCategoryOverride) {
          updated.category = prediction.category;
          updated.sub_issue = prediction.subIssue;
        }
      }

      return updated;
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setMessage("Submitting complaint...");
    window.scrollTo({ top: 0, behavior: "smooth" });

    const finalPrediction = predictComplaintRoute(
      formData.subject,
      formData.description
    );

    const dataToSave = {
      ...formData,
      category:
        manualCategoryOverride || !finalPrediction
          ? formData.category
          : finalPrediction.category,
      sub_issue:
        formData.sub_issue || (finalPrediction ? finalPrediction.subIssue : ""),
    };

    try {
      await submitComplaint(dataToSave);
      setMessage(
        `Complaint saved under "${dataToSave.category}"${
          dataToSave.sub_issue ? ` → "${dataToSave.sub_issue}"` : ""
        }!`
      );
      setAiPrediction(null);
      setManualCategoryOverride(false);
      setFormData({
        student_name: "",
        roll_number: "",
        email: "",
        category: dataToSave.category,
        sub_issue: "",
        subject: "",
        description: "",
      });
      setActivePage("track");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    try {
      await updateComplaintStatus(id, nextStatus);
      setAllComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
      );
      setMessage(`Updated complaint #${id} status to "${nextStatus}".`);
    } catch (err) {
      setMessage(err.message);
    }
  }

  const filteredAllComplaints = allComplaints.filter((item) => {
    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;
    const query = searchRoll.trim().toLowerCase();
    const matchesQuery =
      !query ||
      (item.roll_number || "").toLowerCase().includes(query) ||
      (item.student_name || "").toLowerCase().includes(query) ||
      (item.subject || "").toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="container">
      <header>
        <h1>Student Help Desk</h1>
        <p>Your Problems, Our Responsibility</p>
        <nav className="page-nav">
          <button
            type="button"
            className={activePage === "home" ? "nav-btn active" : "nav-btn"}
            onClick={() => navigateTo("home")}
          >
            🏠 Home & Categories
          </button>
          <button
            type="button"
            className={activePage === "submit" ? "nav-btn active" : "nav-btn"}
            onClick={() => {
              setManualCategoryOverride(false);
              setAiPrediction(null);
              navigateTo("submit");
            }}
          >
            ✍️ Submit Complaint
          </button>
          <button
            type="button"
            className={activePage === "track" ? "nav-btn active" : "nav-btn"}
            onClick={() => navigateTo("track")}
          >
            📋 Track Complaints
          </button>
        </nav>
      </header>

      {message && <p className="status-message">{message}</p>}

      {/* PAGE 1: HOME & ALL 8 CATEGORIES */}
      {activePage === "home" && (
        <>
          <section className="hero-card">
            <h2>Welcome to Student Help Desk</h2>
            <p>
              Select an issue category below to view specific sub-issues, submit a
              complaint with AI smart routing, or track submitted cases.
            </p>
            <div className="hero-actions">
              <button type="button" onClick={() => navigateTo("submit")}>
                Submit Your Complaint
              </button>
              <button
                type="button"
                className="outline-hero-btn"
                onClick={() => navigateTo("track")}
              >
                Track Submitted Complaints
              </button>
            </div>
          </section>

          <section className="categories-section">
            <h2>How Can We Help You?</h2>
            <div className="category-grid">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.title}
                  className="category-card"
                  onClick={() => handleOpenIssuePage(cat.title)}
                >
                  <span className="card-icon">{cat.icon}</span>
                  <h3>{cat.title}</h3>
                  <p>{cat.description}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* PAGE 2: SUBMIT COMPLAINT PAGE */}
      {activePage === "submit" && (
        <section className="page-section">
          <div className="detail-top-bar">
            <button
              type="button"
              className="back-btn"
              onClick={() => navigateTo("home")}
            >
              ← Back to Home
            </button>
          </div>

          <div className="form-card">
            <h2>Submit a New Complaint</h2>
            <p className="page-subtitle">
              AI automatically detects the right category and sub-issue box as you
              type.
            </p>
            <form onSubmit={handleFormSubmit} className="styled-form">
              <input
                type="text"
                name="student_name"
                placeholder="Student Name"
                value={formData.student_name}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="roll_number"
                placeholder="Roll Number"
                value={formData.roll_number}
                onChange={handleInputChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="College Email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="subject"
                placeholder="Complaint Subject (e.g., Hostel mess food is bad)"
                value={formData.subject}
                onChange={handleInputChange}
                required
              />
              <textarea
                name="description"
                placeholder="Describe your issue in detail — AI will route it automatically..."
                rows="4"
                value={formData.description}
                onChange={handleInputChange}
                required
              />

              {aiPrediction && (
                <div className="ai-route-box">
                  <div>
                    <strong>AI Detected Complaint Box:</strong>{" "}
                    {aiPrediction.category} →{" "}
                    <span>{aiPrediction.subIssue}</span>{" "}
                    <small>({aiPrediction.confidence}% match)</small>
                  </div>
                  {manualCategoryOverride && (
                    <button
                      type="button"
                      className="ai-apply-btn"
                      onClick={() => {
                        setManualCategoryOverride(false);
                        runAiRouting(
                          formData.subject,
                          formData.description,
                          true
                        );
                      }}
                    >
                      Use AI Routing
                    </button>
                  )}
                </div>
              )}

              <label className="field-label">Assigned Category Box</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.title} value={cat.title}>
                    {cat.title}
                  </option>
                ))}
              </select>

              <label className="field-label">Specific Issue Box (Sub-Issue)</label>
              <input
                type="text"
                name="sub_issue"
                placeholder="Auto-selected by AI or choose from category list"
                value={formData.sub_issue}
                onChange={handleInputChange}
              />

              <button type="submit" className="submit-btn">
                Send Complaint
              </button>
            </form>
          </div>
        </section>
      )}

      {/* PAGE 3: TRACK ALL COMPLAINTS PAGE */}
      {activePage === "track" && (
        <section className="page-section">
          <div className="detail-top-bar">
            <button
              type="button"
              className="back-btn"
              onClick={() => navigateTo("home")}
            >
              ← Back to Home
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigateTo("submit")}
            >
              + New Complaint
            </button>
          </div>

          <div className="recorded-box">
            <h2>Track Submitted Complaints</h2>
            <p className="page-subtitle">
              Filter by category or search by roll number, student name, or
              subject.
            </p>

            <div className="filter-bar">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="All">All Categories ({allComplaints.length})</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.title} value={cat.title}>
                    {cat.title}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Search roll no, name, or topic..."
                value={searchRoll}
                onChange={(e) => setSearchRoll(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading complaints...</p>
            ) : filteredAllComplaints.length === 0 ? (
              <p>No matching complaints found.</p>
            ) : (
              <div className="complaints-list">
                {filteredAllComplaints.map((item) => (
                  <div key={item.id} className="complaint-item">
                    <div className="item-header">
                      <strong>{item.subject}</strong>
                      <span className={`status-tag ${item.status || "Pending"}`}>
                        {item.status || "Pending"}
                      </span>
                    </div>
                    <div className="subissue-badge">
                      {item.category}
                      {item.sub_issue ? ` → ${item.sub_issue}` : ""}
                    </div>
                    <p>{item.description}</p>
                    <div className="item-footer">
                      <small>
                        Submitted by: {item.student_name} ({item.roll_number})
                      </small>
                      <select
                        className="status-select"
                        value={item.status || "Pending"}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* PAGE 4: SINGLE CATEGORY DETAIL & SUB-ISSUES PAGE */}
      {activePage === "category" && activeCategoryObj && (
        <section className="detail-page">
          <div className="detail-top-bar">
            <button
              type="button"
              className="back-btn"
              onClick={() => navigateTo("home")}
            >
              ← Back to All Issues
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setManualCategoryOverride(true);
                setFormData((prev) => ({
                  ...prev,
                  category: activeCategoryObj.title,
                  sub_issue: "",
                  subject: "",
                }));
                setActivePage("submit");
              }}
            >
              Submit Complaint
            </button>
          </div>

          <div className="detail-header">
            <span className="detail-icon">{activeCategoryObj.icon}</span>
            <div>
              <h2>{activeCategoryObj.title}</h2>
              <p>{activeCategoryObj.description}</p>
            </div>
          </div>

          <div className="subissues-box">
            <h3>Select a Specific Issue</h3>
            <p className="subissues-note">
              Click any bulleted item below to open the Submit Complaint page with
              that issue pre-selected:
            </p>
            <ul className="subissues-bullet-list">
              {activeCategoryObj.subIssues.map((issue) => (
                <li
                  key={issue}
                  className="subissue-bullet-item"
                  onClick={() => handleSubIssueClick(issue)}
                >
                  {issue}
                </li>
              ))}
            </ul>
          </div>

          <div className="recorded-box">
            <h3>Recorded Complaints ({activeCategoryObj.title})</h3>
            {loading ? (
              <p>Loading complaints...</p>
            ) : complaints.length === 0 ? (
              <p>No complaints recorded under {activeCategoryObj.title} yet.</p>
            ) : (
              <div className="complaints-list">
                {complaints.map((item) => (
                  <div key={item.id} className="complaint-item">
                    <div className="item-header">
                      <strong>{item.subject}</strong>
                      <span className={`status-tag ${item.status || "Pending"}`}>
                        {item.status || "Pending"}
                      </span>
                    </div>
                    {item.sub_issue && (
                      <div className="subissue-badge">
                        Issue Type: {item.sub_issue}
                      </div>
                    )}
                    <p>{item.description}</p>
                    <small>
                      Submitted by: {item.student_name} ({item.roll_number})
                    </small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
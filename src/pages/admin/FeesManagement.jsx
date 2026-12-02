import { useEffect, useState } from "react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";
import "./FeesManagement.css";

function FeesManagement() {
    console.log("FEES MANAGEMENT COMPONENT RENDERED");
  const navigate = useNavigate();

  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [semesters, setSemesters] = useState([]);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const initialForm = {
    studentId: "",
    semesterId: "",
    totalAmount: "",
    paidAmount: "",
    dueDate: "",
  };

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [feesRes, studentsRes, semestersRes] = await Promise.all([
        api.get("/fees"),
        api.get("/students"),
        api.get("/semesters"),
      ]);

      setFees(Array.isArray(feesRes.data) ? feesRes.data : []);
      setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
      setSemesters(
        Array.isArray(semestersRes.data) ? semestersRes.data : []
      );
    } catch (err) {
      console.error("Fees management loading error:", err);
      setError(
        "Unable to load fee data. Check your backend APIs and permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const total = Number(form.totalAmount);
    const paid = Number(form.paidAmount);

    if (!form.studentId || !form.semesterId) {
      setError("Please select a student and semester.");
      return;
    }

    if (
      form.totalAmount === "" ||
      form.paidAmount === "" ||
      !Number.isFinite(total) ||
      !Number.isFinite(paid) ||
      total < 0 ||
      paid < 0
    ) {
      setError("Enter valid fee amounts.");
      return;
    }

    if (paid > total) {
      setError("Paid amount cannot be greater than total amount.");
      return;
    }

    const payload = {
      student: { id: Number(form.studentId) },
      semester: { id: Number(form.semesterId) },
      totalAmount: total,
      paidAmount: paid,
      remainingAmount: total - paid,
      dueDate: form.dueDate || null,
    };

    try {
      if (editingId) {
        await api.put(`/fees/${editingId}`, payload);
        setMessage("Fee record updated successfully.");
      } else {
        await api.post("/fees", payload);
        setMessage("Fee record created successfully.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      console.error("Saving fee error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to save fee record. Please check the entered details."
      );
    }
  };

  const handleEdit = (fee) => {
    setEditingId(fee.id);

    setForm({
      studentId: String(fee.student?.id ?? ""),
      semesterId: String(fee.semester?.id ?? ""),
      totalAmount: String(fee.totalAmount ?? ""),
      paidAmount: String(fee.paidAmount ?? ""),
      dueDate: fee.dueDate || "",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (fee) => {
    const confirmed = window.confirm(
      `Delete fee record #${fee.id}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/fees/${fee.id}`);
      setFees((prev) => prev.filter((item) => item.id !== fee.id));
      setMessage("Fee record deleted successfully.");

      if (editingId === fee.id) {
        resetForm();
      }
    } catch (err) {
      console.error("Deleting fee error:", err);
      setError("Unable to delete this fee record.");
    }
  };

  const formatAmount = (amount) =>
    `₹${Number(amount ?? 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatus = (fee) => {
    const total = Number(fee.totalAmount ?? 0);
    const paid = Number(fee.paidAmount ?? 0);

    if (total > 0 && paid >= total) return "PAID";
    if (paid > 0) return "PARTIAL";
    return "PENDING";
  };

  const totalFees = fees.reduce(
    (sum, fee) => sum + Number(fee.totalAmount ?? 0),
    0
  );

  const totalPaid = fees.reduce(
    (sum, fee) => sum + Number(fee.paidAmount ?? 0),
    0
  );

  const totalPending = fees.reduce(
    (sum, fee) => sum + Number(fee.remainingAmount ?? 0),
    0
  );

  return (
    <div className="admin-dashboard fees-management-page">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <div className="admin-logo-icon">C</div>
          <div>
            <h2>College</h2>
            <span>Management System</span>
          </div>
        </div>

        <nav className="admin-nav">
          <p className="admin-nav-title">MAIN</p>

          <button className="admin-nav-item" onClick={() => navigate("/admin")}>
            <span className="admin-nav-icon">▦</span>
            Dashboard
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/students")}
          >
            <span className="admin-nav-icon">👨‍🎓</span>
            Students
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/teachers")}
          >
            <span className="admin-nav-icon">👨‍🏫</span>
            Teachers
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/subjects")}
          >
            <span className="admin-nav-icon">📚</span>
            Subjects
          </button>

          <p className="admin-nav-title">ACADEMICS</p>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/timetable")}
          >
            <span className="admin-nav-icon">🗓️</span>
            Timetable
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/schedule")}
          >
            <span className="admin-nav-icon">🕐</span>
            Schedule
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/classrooms")}
          >
            <span className="admin-nav-icon">🏫</span>
            Classrooms
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate("/admin/exam-schedule")}
          >
            <span className="admin-nav-icon">📝</span>
            Exam Schedule
          </button>

          <button
            className="admin-nav-item active"
            onClick={() => navigate("/admin/fees")}
          >
            <span className="admin-nav-icon">💳</span>
            Fees Management
          </button>

          <p className="admin-nav-title">SYSTEM</p>

          <button
            className="admin-nav-item admin-logout"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("role");
              navigate("/login");
            }}
          >
            <span className="admin-nav-icon">↪</span>
            Logout
          </button>
        </nav>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-small-label">ADMIN PANEL</p>
            <h1>Fees Management</h1>
          </div>

          <div className="admin-user">
            <div className="admin-user-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Admin</span>
            </div>
          </div>
        </header>

        <section className="fees-welcome">
          <div>
            <p className="admin-small-label">FINANCE & RECORDS</p>
            <h2>Manage Student Fees</h2>
            <p>
              Create fee records, update payments and monitor outstanding
              amounts.
            </p>
          </div>
        </section>

        {message && <div className="fees-alert fees-alert-success">{message}</div>}
        {error && <div className="fees-alert fees-alert-error">{error}</div>}

        <section className="fees-stats-grid">
          <div className="fees-stat-card">
            <span>Total Fee Amount</span>
            <h2>{formatAmount(totalFees)}</h2>
          </div>

          <div className="fees-stat-card">
            <span>Total Collected</span>
            <h2>{formatAmount(totalPaid)}</h2>
          </div>

          <div className="fees-stat-card">
            <span>Total Outstanding</span>
            <h2>{formatAmount(totalPending)}</h2>
          </div>

          <div className="fees-stat-card">
            <span>Fee Records</span>
            <h2>{fees.length}</h2>
          </div>
        </section>

        <section className="fees-panel">
          <div className="fees-panel-heading">
            <div>
              <p className="admin-small-label">FEE RECORD</p>
              <h2>{editingId ? "Edit Fee Record" : "Add Fee Record"}</h2>
            </div>
          </div>

          <form className="fees-form" onSubmit={handleSubmit}>
            <label>
              Student
              <select
                name="studentId"
                value={form.studentId}
                onChange={handleChange}
                required
              >
                <option value="">Select student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} — {student.enrollmentNo}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Semester
              <select
                name="semesterId"
                value={form.semesterId}
                onChange={handleChange}
                required
              >
                <option value="">Select semester</option>
                {semesters.map((semester) => (
                  <option key={semester.id} value={semester.id}>
                    Semester {semester.semesterNumber} —{" "}
                    {semester.academicYear}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Total Fee (₹)
              <input
                type="number"
                name="totalAmount"
                min="0"
                step="0.01"
                value={form.totalAmount}
                onChange={handleChange}
                placeholder="Enter total fee"
                required
              />
            </label>

            <label>
              Paid Amount (₹)
              <input
                type="number"
                name="paidAmount"
                min="0"
                step="0.01"
                value={form.paidAmount}
                onChange={handleChange}
                placeholder="Enter paid amount"
                required
              />
            </label>

            <label>
              Due Date
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </label>

            <div className="fees-form-summary">
              <span>Remaining Amount</span>
              <strong>
                {formatAmount(
                  Math.max(
                    0,
                    Number(form.totalAmount || 0) -
                      Number(form.paidAmount || 0)
                  )
                )}
              </strong>
            </div>

            <div className="fees-form-actions">
              <button type="submit" className="fees-primary-button">
                {editingId ? "Update Fee Record" : "Save Fee Record"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="fees-secondary-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="fees-panel">
          <div className="fees-panel-heading">
            <div>
              <p className="admin-small-label">FINANCIAL OVERVIEW</p>
              <h2>All Fee Records</h2>
            </div>

            <button
              type="button"
              className="fees-secondary-button"
              onClick={loadData}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="fees-empty-state">Loading fee records...</div>
          ) : fees.length === 0 ? (
            <div className="fees-empty-state">
              <span>💳</span>
              <h3>No fee records yet</h3>
              <p>Add a fee record using the form above.</p>
            </div>
          ) : (
            <div className="fees-table-wrapper">
              <table className="fees-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Semester</th>
                    <th>Total Fee</th>
                    <th>Paid</th>
                    <th>Remaining</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {fees.map((fee) => {
                    const status = getStatus(fee);

                    return (
                      <tr key={fee.id}>
                        <td>
                          <strong>{fee.student?.name || "Unknown student"}</strong>
                          <small>{fee.student?.enrollmentNo || "—"}</small>
                        </td>

                        <td>
                          {fee.semester?.semesterNumber
                            ? `Semester ${fee.semester.semesterNumber}`
                            : "—"}
                          <small>{fee.semester?.academicYear || ""}</small>
                        </td>

                        <td>{formatAmount(fee.totalAmount)}</td>
                        <td className="fees-paid-cell">
                          {formatAmount(fee.paidAmount)}
                        </td>
                        <td className="fees-remaining-cell">
                          {formatAmount(fee.remainingAmount)}
                        </td>
                        <td>{formatDate(fee.dueDate)}</td>

                        <td>
                          <span className={`fees-status fees-status-${status.toLowerCase()}`}>
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="fees-row-actions">
                            <button
                              type="button"
                              className="fees-edit-button"
                              onClick={() => handleEdit(fee)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="fees-delete-button"
                              onClick={() => handleDelete(fee)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default FeesManagement;
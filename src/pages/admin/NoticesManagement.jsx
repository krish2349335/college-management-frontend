import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AdminDashboard.css";
import "./NoticesManagement.css";

export default function NoticesManagement() {
  const navigate = useNavigate();

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const initialForm = {
    title: "",
    description: "",
    targetType: "ALL",
    targetId: "",
    attachmentUrl: "",
  };

  const [form, setForm] = useState(initialForm);

  // ================= FETCH NOTICES =================

  const fetchNotices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notices");

      setNotices(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Fetch notices error:", err);

      setError(
        err.response?.data?.message ||
          "Notices load nahi ho sake. Backend check karo."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  // ================= FORM HANDLING =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "targetType" && value === "ALL"
        ? { targetId: "" }
        : {}),
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setSelectedFile(null);

    const input = document.getElementById("noticeAttachment");

    if (input) {
      input.value = "";
    }

    setError("");
  };

  // ================= CREATE / UPDATE =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Notice title enter karo.");
      return;
    }

    if (!form.description.trim()) {
      setError("Notice description enter karo.");
      return;
    }

    if (form.targetType !== "ALL" && !form.targetId) {
      setError("Selected target ki ID enter karo.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      targetType: form.targetType,
      targetId:
        form.targetType === "ALL"
          ? null
          : Number(form.targetId),
      attachmentUrl: form.attachmentUrl.trim() || null,
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        if (selectedFile) {
          setError(
            "Existing notice edit karte waqt naya attachment upload nahi kar sakte."
          );
          return;
        }

        await api.put(`/notices/${editingId}`, payload);

        setSuccess("Notice successfully update ho gaya.");
      } else if (selectedFile) {
        const formData = new FormData();

        formData.append("title", payload.title);
        formData.append("description", payload.description);
        formData.append("targetType", payload.targetType);
        formData.append("file", selectedFile);

        if (payload.targetId !== null) {
          formData.append(
            "targetId",
            String(payload.targetId)
          );
        }

        await api.post("/notices/upload", formData);

        setSuccess(
          "Notice aur attachment successfully upload ho gaye."
        );
      } else {
        await api.post("/notices", {
          ...payload,
          createdAt: new Date().toISOString(),
        });

        setSuccess("Notice successfully publish ho gaya.");
      }

      resetForm();
      await fetchNotices();
    } catch (err) {
      console.error("Save notice error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Notice save nahi ho saka."
      );
    } finally {
      setSaving(false);
    }
  };

  // ================= EDIT NOTICE =================

  const handleEdit = (notice) => {
    setEditingId(notice.id);

    setForm({
      title: notice.title || "",
      description: notice.description || "",
      targetType: notice.targetType || "ALL",
      targetId:
        notice.targetId !== null &&
        notice.targetId !== undefined
          ? String(notice.targetId)
          : "",
      attachmentUrl: notice.attachmentUrl || "",
    });

    setSelectedFile(null);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ================= DELETE NOTICE =================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Kya tum sach mein ye notice delete karna chahte ho?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/notices/${id}`);

      setSuccess("Notice successfully delete ho gaya.");

      if (editingId === id) {
        resetForm();
      }

      await fetchNotices();
    } catch (err) {
      console.error("Delete notice error:", err);

      setError(
        err.response?.data?.message ||
          "Notice delete nahi ho saka."
      );
    }
  };

  // ================= HELPERS =================

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTargetLabel = (notice) => {
    if (!notice.targetType || notice.targetType === "ALL") {
      return "Everyone";
    }

    if (notice.targetId != null) {
      return `${notice.targetType} #${notice.targetId}`;
    }

    return notice.targetType;
  };

  // ================= UI =================

  return (
    <div className="admin-dashboard">
      {/* SIDEBAR */}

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

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin")}
          >
            <span className="admin-nav-icon">▦</span>
            Dashboard
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/students")}
          >
            <span className="admin-nav-icon">👨‍🎓</span>
            Students
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/teachers")}
          >
            <span className="admin-nav-icon">👨‍🏫</span>
            Teachers
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/subjects")}
          >
            <span className="admin-nav-icon">📚</span>
            Subjects
          </button>

          <p className="admin-nav-title">ACADEMICS</p>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/timetable")}
          >
            <span className="admin-nav-icon">🗓️</span>
            Timetable
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/schedule")}
          >
            <span className="admin-nav-icon">🕐</span>
            Schedule
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/classrooms")}
          >
            <span className="admin-nav-icon">🏫</span>
            Classrooms
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/exam-schedule")}
          >
            <span className="admin-nav-icon">📝</span>
            Exam Schedule
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/fees")}
          >
            <span className="admin-nav-icon">💳</span>
            Fees Management
          </button>

          <p className="admin-nav-title">COMMUNICATION</p>

          <button
            type="button"
            className="admin-nav-item active"
            onClick={() => navigate("/admin/notices")}
          >
            <span className="admin-nav-icon">📢</span>
            Notices
          </button>

          <p className="admin-nav-title">SYSTEM</p>

          <button
            type="button"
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

      {/* MAIN CONTENT */}

      <main className="admin-main">
        {/* HEADER */}

        <header className="admin-topbar">
          <div>
            <p className="admin-small-label">ADMIN PANEL</p>
            <h1>Notice Management</h1>
            <p>Manage college announcements in one place.</p>
          </div>

          <button
            type="button"
            className="notices-secondary-button"
            onClick={fetchNotices}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {/* WELCOME */}

        <section className="notices-welcome">
          <p className="admin-small-label">
            COLLEGE COMMUNICATION
          </p>

          <h2>Notice Management</h2>

          <p>
            Publish important announcements for students and
            teachers. Manage notices, select the target audience
            and attach supporting documents.
          </p>
        </section>

        {/* ALERTS */}

        {error && (
          <div className="notices-alert notices-alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="notices-alert notices-alert-success">
            {success}
          </div>
        )}

        {/* CREATE NOTICE FORM */}

        <section className="notices-panel">
          <div className="notices-panel-heading">
            <div>
              <p className="admin-small-label">
                NOTICE EDITOR
              </p>

              <h2>
                {editingId !== null
                  ? "Edit Notice"
                  : "Create New Notice"}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="notices-form">
              <label className="notices-full-width">
                Notice Title *
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter notice title"
                  maxLength={200}
                  required
                />
              </label>

              <label className="notices-full-width">
                Notice Description *
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write complete notice details..."
                  rows={5}
                  required
                />
              </label>

              <label>
                Publish To *
                <select
                  name="targetType"
                  value={form.targetType}
                  onChange={handleChange}
                  required
                >
                  <option value="ALL">Everyone</option>
                  <option value="BRANCH">Specific Branch</option>
                  <option value="SECTION">Specific Section</option>
                  <option value="STUDENT">Specific Student</option>
                  <option value="TEACHER">Specific Teacher</option>
                </select>
              </label>

              {form.targetType !== "ALL" && (
                <label>
                  {form.targetType} ID *
                  <input
                    type="number"
                    name="targetId"
                    value={form.targetId}
                    onChange={handleChange}
                    placeholder={`Enter ${form.targetType.toLowerCase()} ID`}
                    min="1"
                    required
                  />

                  <small>
                    Database mein saved ID enter karo.
                  </small>
                </label>
              )}

              <label className="notices-full-width">
                Attachment URL (Optional)
                <input
                  type="url"
                  name="attachmentUrl"
                  value={form.attachmentUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/notice.pdf"
                  disabled={editingId !== null}
                />
              </label>

              {editingId === null && (
                <label className="notices-full-width">
                  Upload Attachment (Optional)
                  <input
                    id="noticeAttachment"
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                    onChange={(e) =>
                      setSelectedFile(e.target.files?.[0] || null)
                    }
                  />

                  <small>
                    PDF, PNG, JPG, DOC aur DOCX files.
                  </small>

                  {selectedFile && (
                    <small>
                      Selected file: {selectedFile.name}
                    </small>
                  )}
                </label>
              )}
            </div>

            <div className="notices-form-actions">
              <button
                type="submit"
                className="notices-primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update Notice"
                  : "Publish Notice"}
              </button>

              <button
                type="button"
                className="notices-secondary-button"
                onClick={resetForm}
                disabled={saving}
              >
                Clear Form
              </button>
            </div>
          </form>
        </section>

        {/* NOTICE LIST */}

        <section className="notices-panel">
          <div className="notices-panel-heading">
            <div>
              <p className="admin-small-label">
                COMMUNICATION HISTORY
              </p>

              <h2>Published Notices</h2>
            </div>

            <span className="notices-target-badge">
              Total: {notices.length}
            </span>
          </div>

          {loading ? (
            <div className="notices-empty-state">
              <h3>Loading notices...</h3>
              <p>Please wait while notices are fetched.</p>
            </div>
          ) : notices.length === 0 ? (
            <div className="notices-empty-state">
              <span>📢</span>

              <h3>No Notices Yet</h3>

              <p>
                Abhi koi notice publish nahi hua hai. Upar form
                ka use karke pehla notice publish karo.
              </p>
            </div>
          ) : (
            <div className="notices-table-wrapper">
              <table className="notices-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Notice Details</th>
                    <th>Target Audience</th>
                    <th>Published At</th>
                    <th>Attachment</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {notices.map((notice) => (
                    <tr key={notice.id}>
                      <td>#{notice.id}</td>

                      <td>
                        <strong>{notice.title}</strong>

                        <small>
                          {notice.description}
                        </small>
                      </td>

                      <td>
                        <span className="notices-target-badge">
                          {getTargetLabel(notice)}
                        </span>
                      </td>

                      <td>{formatDate(notice.createdAt)}</td>

                      <td>
                        {notice.attachmentUrl ? (
                          <a
                            href={notice.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Attachment
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        <div className="notices-row-actions">
                          <button
                            type="button"
                            className="notices-edit-button"
                            onClick={() => handleEdit(notice)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="notices-delete-button"
                            onClick={() => handleDelete(notice.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
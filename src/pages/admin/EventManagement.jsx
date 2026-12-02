import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AdminDashboard.css";
import "./EventManagement.css";

export default function EventManagement() {
  const navigate = useNavigate();

  const initialForm = {
    title: "",
    description: "",
    eventDate: "",
    startTime: "",
    endTime: "",
    venue: "",
    registrationUrl: "",
    imageUrl: "",
  };

  const [form, setForm] = useState(initialForm);
  const [events, setEvents] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ================= FETCH EVENTS =================

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/events");

      setEvents(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Fetch events error:", err);

      setError(
        err.response?.data?.message ||
          "Events load nahi ho sake. Backend check karo."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // ================= FORM CHANGE =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ================= RESET FORM =================

  const resetForm = () => {
    setForm(initialForm);
    setSelectedFile(null);
    setEditingId(null);

    const fileInput = document.getElementById("eventImage");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // ================= CREATE / UPDATE EVENT =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Event title enter karo.");
      return;
    }

    if (!form.eventDate) {
      setError("Event date select karo.");
      return;
    }

    if (
      form.startTime &&
      form.endTime &&
      form.endTime < form.startTime
    ) {
      setError("End time, start time ke baad hona chahiye.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      eventDate: form.eventDate,
      startTime: form.startTime || null,
      endTime: form.endTime || null,
      venue: form.venue.trim() || null,
      registrationUrl: form.registrationUrl.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        // Update existing event
        if (selectedFile) {
          setError(
            "Existing event edit karte waqt naya image upload abhi supported nahi hai. Pehle event update karo."
          );
          return;
        }

        await api.put(`/events/${editingId}`, payload);

        setSuccess("Event successfully update ho gaya.");
      } else if (selectedFile) {
        // Create event with image
        const formData = new FormData();

        formData.append("title", payload.title);
        formData.append(
          "eventDate",
          payload.eventDate
        );
        formData.append("file", selectedFile);

        if (payload.description) {
          formData.append(
            "description",
            payload.description
          );
        }

        if (payload.startTime) {
          formData.append(
            "startTime",
            payload.startTime
          );
        }

        if (payload.endTime) {
          formData.append(
            "endTime",
            payload.endTime
          );
        }

        if (payload.venue) {
          formData.append("venue", payload.venue);
        }

        if (payload.registrationUrl) {
          formData.append(
            "registrationUrl",
            payload.registrationUrl
          );
        }

        await api.post("/events/upload", formData);

        setSuccess("Event aur poster successfully publish ho gaye.");
      } else {
        // Create event without image
        await api.post("/events", payload);

        setSuccess("Event successfully create ho gaya.");
      }

      resetForm();
      await fetchEvents();
    } catch (err) {
      console.error("Save event error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Event save nahi ho saka."
      );
    } finally {
      setSaving(false);
    }
  };

  // ================= EDIT EVENT =================

  const handleEdit = (event) => {
    setEditingId(event.id);

    setForm({
      title: event.title || "",
      description: event.description || "",
      eventDate: event.eventDate || "",
      startTime: event.startTime?.slice(0, 5) || "",
      endTime: event.endTime?.slice(0, 5) || "",
      venue: event.venue || "",
      registrationUrl: event.registrationUrl || "",
      imageUrl: event.imageUrl || "",
    });

    setSelectedFile(null);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ================= DELETE EVENT =================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Kya tum sach mein ye event delete karna chahte ho?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/events/${id}`);

      setSuccess("Event successfully delete ho gaya.");

      if (editingId === id) {
        resetForm();
      }

      await fetchEvents();
    } catch (err) {
      console.error("Delete event error:", err);

      setError(
        err.response?.data?.message ||
          "Event delete nahi ho saka."
      );
    }
  };

  // ================= HELPERS =================

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";

    const date = new Date(`${dateValue}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (timeValue) => {
    if (!timeValue) return "—";

    const parts = timeValue.split(":");

    if (parts.length < 2) return timeValue;

    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return timeValue;
    }

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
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
            className="admin-nav-item"
            onClick={() => navigate("/admin/notices")}
          >
            <span className="admin-nav-icon">📢</span>
            Notices
          </button>

          <button
            type="button"
            className="admin-nav-item active"
            onClick={() => navigate("/admin/events")}
          >
            <span className="admin-nav-icon">📅</span>
            Events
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
        <header className="admin-topbar">
          <div>
            <p className="admin-small-label">ADMIN PANEL</p>
            <h1>Event Management</h1>
            <p>Manage college events and activities.</p>
          </div>

          <button
            type="button"
            className="notices-secondary-button"
            onClick={fetchEvents}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {/* WELCOME */}

        <section className="notices-welcome">
          <p className="admin-small-label">
            COLLEGE ACTIVITIES
          </p>

          <h2>Event Management</h2>

          <p>
            Create college events, publish event posters,
            manage schedules and share registration links.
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

        {/* EVENT FORM */}

        <section className="notices-panel">
          <div className="notices-panel-heading">
            <div>
              <p className="admin-small-label">EVENT EDITOR</p>

              <h2>
                {editingId !== null
                  ? "Edit Event"
                  : "Create New Event"}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="notices-form">
              <label className="notices-full-width">
                Event Title *
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Annual Tech Fest 2026"
                  maxLength={200}
                  required
                />
              </label>

              <label className="notices-full-width">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter event details..."
                  rows={4}
                />
              </label>

              <label>
                Event Date *
                <input
                  type="date"
                  name="eventDate"
                  value={form.eventDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Venue
                <input
                  type="text"
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  placeholder="e.g. College Auditorium"
                />
              </label>

              <label>
                Start Time
                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                />
              </label>

              <label>
                End Time
                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                />
              </label>

              <label className="notices-full-width">
                Registration URL
                <input
                  type="url"
                  name="registrationUrl"
                  value={form.registrationUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/register"
                />
              </label>

              <label className="notices-full-width">
                Event Poster / Image URL
                <input
                  type="url"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/event-poster.jpg"
                  disabled={editingId !== null}
                />
              </label>

              {editingId === null && (
                <label className="notices-full-width">
                  Upload Event Poster (Optional)
                  <input
                    id="eventImage"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setSelectedFile(
                        e.target.files?.[0] || null
                      )
                    }
                  />

                  <small>
                    Image upload karne par backend storage service
                    use hogi.
                  </small>

                  {selectedFile && (
                    <small>
                      Selected: {selectedFile.name}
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
                  ? "Update Event"
                  : "Publish Event"}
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

        {/* EVENTS TABLE */}

        <section className="notices-panel">
          <div className="notices-panel-heading">
            <div>
              <p className="admin-small-label">
                EVENT DIRECTORY
              </p>

              <h2>All Events</h2>
            </div>

            <span className="notices-target-badge">
              Total: {events.length}
            </span>
          </div>

          {loading ? (
            <div className="notices-empty-state">
              <h3>Loading events...</h3>
            </div>
          ) : events.length === 0 ? (
            <div className="notices-empty-state">
              <span>📅</span>

              <h3>No Events Yet</h3>

              <p>
                Pehla college event create karne ke liye upar
                wala form use karo.
              </p>
            </div>
          ) : (
            <div className="notices-table-wrapper">
              <table className="notices-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Event Details</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Venue</th>
                    <th>Poster</th>
                    <th>Registration</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td>#{event.id}</td>

                      <td>
                        <strong>{event.title}</strong>

                        <small>
                          {event.description || "No description"}
                        </small>
                      </td>

                      <td>{formatDate(event.eventDate)}</td>

                      <td>
                        {formatTime(event.startTime)}
                        {" – "}
                        {formatTime(event.endTime)}
                      </td>

                      <td>{event.venue || "—"}</td>

                      <td>
                        {event.imageUrl ? (
                          <a
                            href={event.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Poster
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        {event.registrationUrl ? (
                          <a
                            href={event.registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Register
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
                            onClick={() => handleEdit(event)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="notices-delete-button"
                            onClick={() =>
                              handleDelete(event.id)
                            }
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
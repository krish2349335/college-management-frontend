import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./TeacherManagement.css";

function TeacherManagement() {
  const navigate = useNavigate();

  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    email: "",
    phone: "",
    designation: "",
    sittingPlace: "",
    departmentId: "",
  });

  useEffect(() => {
    fetchTeachers();
    fetchDepartments();
  }, []);

  // ==============================
  // FETCH TEACHERS
  // ==============================

  const fetchTeachers = async () => {
    try {
      setLoading(true);

      const response = await api.get("/teachers");

      setTeachers(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching teachers:", err);
      setError("Unable to load teachers.");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // FETCH DEPARTMENTS
  // ==============================

  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");

      setDepartments(response.data);
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };

  // ==============================
  // OPEN ADD FORM
  // ==============================

  const handleAddTeacher = () => {
    setEditingTeacher(null);

    setForm({
      employeeId: "",
      name: "",
      email: "",
      phone: "",
      designation: "",
      sittingPlace: "",
      departmentId: "",
    });

    setShowForm(true);
  };

  // ==============================
  // OPEN EDIT FORM
  // ==============================

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);

    setForm({
      employeeId: teacher.employeeId || "",
      name: teacher.name || "",
      email: teacher.email || "",
      phone: teacher.phone || "",
      designation: teacher.designation || "",
      sittingPlace: teacher.sittingPlace || "",
      departmentId: teacher.department?.id || "",
    });

    setShowForm(true);
  };

  // ==============================
  // FORM CHANGE
  // ==============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==============================
  // SAVE TEACHER
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const department = departments.find(
        (item) =>
          String(item.id) === String(form.departmentId)
      );

      if (!department) {
        alert("Please select a department.");
        return;
      }

      const teacherData = {
        employeeId: form.employeeId,
        name: form.name,
        email: form.email,
        phone: form.phone,
        designation: form.designation,
        sittingPlace: form.sittingPlace,
        department: department,

        // Keep existing user relationship while editing
        ...(editingTeacher?.user
          ? { user: editingTeacher.user }
          : {}),
      };

      let response;

      if (editingTeacher) {
        response = await api.put(
          `/teachers/${editingTeacher.id}`,
          teacherData
        );

        setTeachers((prev) =>
          prev.map((teacher) =>
            teacher.id === editingTeacher.id
              ? response.data
              : teacher
          )
        );

        alert("Teacher updated successfully.");
      } else {
        response = await api.post(
          "/teachers",
          teacherData
        );

        setTeachers((prev) => [
          ...prev,
          response.data,
        ]);

        alert("Teacher added successfully.");
      }

      setShowForm(false);
      setEditingTeacher(null);
    } catch (err) {
      console.error("Error saving teacher:", err);

      if (err.response?.status === 403) {
        alert(
          "You are not authorized to manage teachers."
        );
      } else {
        alert(
          err.response?.data?.message ||
            "Unable to save teacher."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // DELETE TEACHER
  // ==============================

  const handleDelete = async (
    teacherId,
    teacherName
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${
        teacherName || "this teacher"
      }?\n\nThis action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/teachers/${teacherId}`);

      setTeachers((prev) =>
        prev.filter(
          (teacher) => teacher.id !== teacherId
        )
      );

      alert("Teacher deleted successfully.");
    } catch (err) {
      console.error("Error deleting teacher:", err);

      if (err.response?.status === 403) {
        alert(
          "You are not authorized to delete this teacher."
        );
      } else {
        alert("Unable to delete teacher.");
      }
    }
  };

  // ==============================
  // FILTER
  // ==============================

  const filteredTeachers = teachers.filter(
    (teacher) => {
      const value = search
        .toLowerCase()
        .trim();

      const matchesSearch =
        !value ||
        teacher.name
          ?.toLowerCase()
          .includes(value) ||
        teacher.employeeId
          ?.toLowerCase()
          .includes(value) ||
        teacher.email
          ?.toLowerCase()
          .includes(value);

      const matchesDepartment =
        !departmentFilter ||
        String(teacher.department?.id) ===
          String(departmentFilter);

      return (
        matchesSearch &&
        matchesDepartment
      );
    }
  );

  return (
    <div className="teacher-management-page">

      {/* HEADER */}

      <div className="teacher-management-header">

        <div>
          <p className="admin-page-label">
            ADMINISTRATION
          </p>

          <h1>Teacher Management</h1>

          <p className="teacher-management-subtitle">
            Add, edit and manage teacher information.
          </p>
        </div>

        <div className="teacher-header-actions">

          <button
            className="teacher-back-button"
            onClick={() => navigate("/admin")}
          >
            ← Admin Dashboard
          </button>

          <button
            className="teacher-add-button"
            onClick={handleAddTeacher}
          >
            + Add Teacher
          </button>

        </div>

      </div>

      {/* FILTERS */}

      <div className="teacher-filter-card">

        <div className="teacher-search-box">
          <label>Search Teacher</label>

          <input
            type="text"
            placeholder="Search by name, employee ID or email..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>

        <div className="teacher-filter-box">
          <label>Department</label>

          <select
            value={departmentFilter}
            onChange={(e) =>
              setDepartmentFilter(e.target.value)
            }
          >
            <option value="">
              All Departments
            </option>

            {departments.map((department) => (
              <option
                key={department.id}
                value={department.id}
              >
                {department.name}
              </option>
            ))}
          </select>
        </div>

        <button
          className="teacher-clear-button"
          onClick={() => {
            setSearch("");
            setDepartmentFilter("");
          }}
        >
          Clear Filters
        </button>

      </div>

      {/* COUNT */}

      <div className="teacher-list-header">

        <div>
          <h2>Teachers</h2>

          <p>
            Showing {filteredTeachers.length} of{" "}
            {teachers.length} teachers
          </p>
        </div>

      </div>

      {/* LOADING */}

      {loading && (
        <div className="teacher-message">
          Loading teachers...
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="teacher-error">
          {error}
        </div>
      )}

      {/* EMPTY */}

      {!loading &&
        !error &&
        filteredTeachers.length === 0 && (
          <div className="teacher-empty">

            <div className="teacher-empty-icon">
              👨‍🏫
            </div>

            <h2>No Teachers Found</h2>

            <p>
              No teachers match your search or filter.
            </p>

          </div>
        )}

      {/* TABLE */}

      {!loading &&
        !error &&
        filteredTeachers.length > 0 && (
          <div className="teacher-table-container">

            <table className="teacher-table">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employee ID</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Sitting Place</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredTeachers.map(
                  (teacher) => (
                    <tr key={teacher.id}>

                      <td>
                        <div className="teacher-name-cell">

                          <div className="teacher-avatar">
                            {teacher.name
                              ? teacher.name
                                  .charAt(0)
                                  .toUpperCase()
                              : "T"}
                          </div>

                          <strong>
                            {teacher.name ||
                              "Not available"}
                          </strong>

                        </div>
                      </td>

                      <td>
                        {teacher.employeeId ||
                          "Not available"}
                      </td>

                      <td>
                        {teacher.email ||
                          "Not available"}
                      </td>

                      <td>
                        {teacher.phone ||
                          "Not provided"}
                      </td>

                      <td>
                        {teacher.designation ||
                          "Not assigned"}
                      </td>

                      <td>
                        {teacher.department?.name ||
                          "Not assigned"}
                      </td>

                      <td>
                        {teacher.sittingPlace ||
                          "Not assigned"}
                      </td>

                      <td>
                        <div className="teacher-action-buttons">

                          <button
                            className="teacher-edit-button"
                            onClick={() =>
                              handleEdit(teacher)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="teacher-delete-button"
                            onClick={() =>
                              handleDelete(
                                teacher.id,
                                teacher.name
                              )
                            }
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="teacher-modal-overlay"
          onClick={() => {
            if (!saving) {
              setShowForm(false);
            }
          }}
        >

          <div
            className="teacher-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="teacher-modal-header">

              <div>
                <p>ADMINISTRATION</p>

                <h2>
                  {editingTeacher
                    ? "Edit Teacher"
                    : "Add Teacher"}
                </h2>
              </div>

              <button
                className="teacher-modal-close"
                onClick={() =>
                  setShowForm(false)
                }
                disabled={saving}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="teacher-form-field">
                <label>Teacher Name</label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="teacher-form-field">
                <label>Employee ID</label>

                <input
                  type="text"
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="teacher-form-field">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="teacher-form-field">
                <label>Phone</label>

                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="teacher-form-field">
                <label>Designation</label>

                <input
                  type="text"
                  name="designation"
                  placeholder="e.g. Assistant Professor"
                  value={form.designation}
                  onChange={handleChange}
                />
              </div>

              <div className="teacher-form-field">
                <label>Department</label>

                <select
                  name="departmentId"
                  value={form.departmentId}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select Department
                  </option>

                  {departments.map(
                    (department) => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="teacher-form-field">
                <label>Sitting Place</label>

                <input
                  type="text"
                  name="sittingPlace"
                  placeholder="e.g. VIB - Room 204"
                  value={form.sittingPlace}
                  onChange={handleChange}
                />

                <small>
                  Teacher's office / sitting location.
                </small>
              </div>

              <div className="teacher-modal-actions">

                <button
                  type="button"
                  className="teacher-cancel-button"
                  onClick={() =>
                    setShowForm(false)
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="teacher-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingTeacher
                    ? "Save Changes"
                    : "Add Teacher"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default TeacherManagement;
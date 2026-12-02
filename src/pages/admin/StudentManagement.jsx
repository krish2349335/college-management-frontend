import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./StudentManagement.css";

function StudentManagement() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");

  // Edit modal
  const [editingStudent, setEditingStudent] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    enrollmentNo: "",
    email: "",
    phone: "",
    branchId: "",
    semesterId: "",
    sectionId: "",
  });

  const [saving, setSaving] = useState(false);

  // ==============================
  // INITIAL LOAD
  // ==============================

  useEffect(() => {
    fetchStudents();
    fetchBranches();
    fetchSemesters();
    fetchSections();
  }, []);

  // ==============================
  // FETCH STUDENTS
  // ==============================

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/students");

      setStudents(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching students:", err);
      setError("Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // FETCH BRANCHES
  // ==============================

  const fetchBranches = async () => {
    try {
      const response = await api.get("/branches");
      setBranches(response.data);
    } catch (err) {
      console.error("Error fetching branches:", err);
    }
  };

  // ==============================
  // FETCH SEMESTERS
  // ==============================

  const fetchSemesters = async () => {
    try {
      const response = await api.get("/semesters");
      setSemesters(response.data);
    } catch (err) {
      console.error("Error fetching semesters:", err);
    }
  };

  // ==============================
  // FETCH SECTIONS
  // ==============================

  const fetchSections = async () => {
    try {
      const response = await api.get("/sections");
      setSections(response.data);
    } catch (err) {
      console.error("Error fetching sections:", err);
    }
  };

  // ==============================
  // OPEN EDIT MODAL
  // ==============================

  const handleEdit = (student) => {
    setEditingStudent(student);

    setEditForm({
      name: student.name || "",
      enrollmentNo: student.enrollmentNo || "",
      email: student.email || "",
      phone: student.phone || "",
      branchId: student.branch?.id || "",
      semesterId: student.semester?.id || "",
      sectionId: student.section?.id || "",
    });
  };

  // ==============================
  // HANDLE EDIT INPUT
  // ==============================

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==============================
  // SAVE EDIT
  // ==============================

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editingStudent) {
      return;
    }

    try {
      setSaving(true);

      const selectedBranch = branches.find(
        (branch) =>
          String(branch.id) === String(editForm.branchId)
      );

      const selectedSemester = semesters.find(
        (semester) =>
          String(semester.id) === String(editForm.semesterId)
      );

      const selectedSection = sections.find(
        (section) =>
          String(section.id) === String(editForm.sectionId)
      );

      if (!selectedBranch) {
        alert("Please select a valid branch.");
        return;
      }

      if (!selectedSemester) {
        alert("Please select a valid semester.");
        return;
      }

      if (!selectedSection) {
        alert("Please select a valid section.");
        return;
      }

      const updatedStudent = {
        enrollmentNo: editForm.enrollmentNo,
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone,

        profilePhotoUrl:
          editingStudent.profilePhotoUrl || null,

        branch: selectedBranch,
        semester: selectedSemester,
        section: selectedSection,
      };

      const response = await api.put(
        `/students/${editingStudent.id}`,
        updatedStudent
      );

      setStudents((prevStudents) =>
        prevStudents.map((student) =>
          student.id === editingStudent.id
            ? response.data
            : student
        )
      );

      setEditingStudent(null);

      alert("Student details updated successfully.");
    } catch (err) {
      console.error("Error updating student:", err);

      if (err.response?.status === 403) {
        alert("You are not authorized to update this student.");
      } else {
        alert(
          err.response?.data?.message ||
            "Unable to update student."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // DELETE STUDENT
  // ==============================

  const handleDelete = async (studentId, studentName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${
        studentName || "this student"
      }?\n\nThis action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/students/${studentId}`);

      setStudents((prevStudents) =>
        prevStudents.filter(
          (student) => student.id !== studentId
        )
      );

      alert("Student deleted successfully.");
    } catch (err) {
      console.error("Error deleting student:", err);

      if (err.response?.status === 403) {
        alert("You are not authorized to delete this student.");
      } else if (err.response?.status === 404) {
        alert("Student not found.");
      } else {
        alert("Unable to delete student.");
      }
    }
  };

  // ==============================
  // FILTER STUDENTS
  // ==============================

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        student.name?.toLowerCase().includes(searchValue) ||
        student.enrollmentNo
          ?.toLowerCase()
          .includes(searchValue) ||
        student.email
          ?.toLowerCase()
          .includes(searchValue);

      const matchesBranch =
        !branchFilter ||
        String(student.branch?.id) === String(branchFilter);

      const matchesSemester =
        !semesterFilter ||
        String(student.semester?.id) ===
          String(semesterFilter);

      const matchesSection =
        !sectionFilter ||
        String(student.section?.id) === String(sectionFilter);

      return (
        matchesSearch &&
        matchesBranch &&
        matchesSemester &&
        matchesSection
      );
    });
  }, [
    students,
    search,
    branchFilter,
    semesterFilter,
    sectionFilter,
  ]);

  // ==============================
  // CLEAR FILTERS
  // ==============================

  const clearFilters = () => {
    setSearch("");
    setBranchFilter("");
    setSemesterFilter("");
    setSectionFilter("");
  };

  // ==============================
  // CLOSE EDIT MODAL
  // ==============================

  const closeEditModal = () => {
    if (saving) {
      return;
    }

    setEditingStudent(null);
  };

  return (
    <div className="student-management-page">

      {/* HEADER */}

      <div className="student-management-header">

        <div>
          <p className="admin-page-label">
            ADMINISTRATION
          </p>

          <h1>Student Management</h1>

          <p className="student-management-subtitle">
            View and manage registered student information.
          </p>
        </div>

        <button
          className="student-back-button"
          onClick={() => navigate("/admin")}
        >
          ← Admin Dashboard
        </button>

      </div>

      {/* FILTERS */}

      <div className="student-filter-card">

        <div className="student-search-box">
          <label>Search Student</label>

          <input
            type="text"
            placeholder="Search by name, enrollment or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="student-filter-box">
          <label>Branch</label>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="">All Branches</option>

            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>

        <div className="student-filter-box">
          <label>Semester</label>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
          >
            <option value="">All Semesters</option>

            {[...semesters]
              .sort(
                (a, b) =>
                  a.semesterNumber - b.semesterNumber
              )
              .map((semester) => (
                <option key={semester.id} value={semester.id}>
                  Semester {semester.semesterNumber}
                </option>
              ))}
          </select>
        </div>

        <div className="student-filter-box">
          <label>Section</label>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
          >
            <option value="">All Sections</option>

            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </div>

        <button
          className="clear-filter-button"
          onClick={clearFilters}
        >
          Clear Filters
        </button>

      </div>

      {/* LIST HEADER */}

      <div className="student-list-header">

        <div>
          <h2>Registered Students</h2>

          <p>
            Showing {filteredStudents.length} of{" "}
            {students.length} students
          </p>
        </div>

      </div>

      {/* LOADING */}

      {loading && (
        <div className="student-management-message">
          Loading students...
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="student-management-error">
          {error}
        </div>
      )}

      {/* EMPTY */}

      {!loading &&
        !error &&
        filteredStudents.length === 0 && (
          <div className="student-management-empty">

            <div className="student-empty-icon">
              🎓
            </div>

            <h2>No Students Found</h2>

            <p>
              No students match the selected search or filters.
            </p>

          </div>
        )}

      {/* TABLE */}

      {!loading &&
        !error &&
        filteredStudents.length > 0 && (
          <div className="student-table-container">

            <table className="student-table">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Enrollment No.</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Branch</th>
                  <th>Semester</th>
                  <th>Section</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredStudents.map((student) => (
                  <tr key={student.id}>

                    <td>
                      <div className="student-name-cell">

                        <div className="student-avatar">
                          {student.name
                            ? student.name
                                .charAt(0)
                                .toUpperCase()
                            : "S"}
                        </div>

                        <strong>
                          {student.name || "Not available"}
                        </strong>

                      </div>
                    </td>

                    <td>
                      {student.enrollmentNo ||
                        "Not available"}
                    </td>

                    <td>
                      {student.email ||
                        "Not available"}
                    </td>

                    <td>
                      {student.phone ||
                        "Not provided"}
                    </td>

                    <td>
                      {student.branch?.name ||
                        "Not assigned"}
                    </td>

                    <td>
                      {student.semester?.semesterNumber
                        ? `Semester ${student.semester.semesterNumber}`
                        : "Not assigned"}
                    </td>

                    <td>
                      {student.section?.name ||
                        "Not assigned"}
                    </td>

                    <td>
                      <div className="student-action-buttons">

                        <button
                          className="student-edit-button"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="student-delete-button"
                          onClick={() =>
                            handleDelete(
                              student.id,
                              student.name
                            )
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

      {/* EDIT MODAL */}

      {editingStudent && (
        <div
          className="student-edit-overlay"
          onClick={closeEditModal}
        >

          <div
            className="student-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="student-edit-header">

              <div>
                <p>ADMINISTRATION</p>
                <h2>Edit Student</h2>
              </div>

              <button
                className="student-modal-close"
                onClick={closeEditModal}
                disabled={saving}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSaveEdit}>

              <div className="student-edit-field">
                <label>Student Name</label>

                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="student-edit-field">
                <label>Enrollment Number</label>

                <input
                  type="text"
                  name="enrollmentNo"
                  value={editForm.enrollmentNo}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="student-edit-field">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="student-edit-field">
                <label>Phone</label>

                <input
                  type="text"
                  name="phone"
                  value={editForm.phone}
                  onChange={handleEditChange}
                />
              </div>

              <div className="student-edit-field">
                <label>Branch</label>

                <select
                  name="branchId"
                  value={editForm.branchId}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">
                    Select Branch
                  </option>

                  {branches.map((branch) => (
                    <option
                      key={branch.id}
                      value={branch.id}
                    >
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="student-edit-field">
                <label>Semester</label>

                <select
                  name="semesterId"
                  value={editForm.semesterId}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">
                    Select Semester
                  </option>

                  {[...semesters]
                    .sort(
                      (a, b) =>
                        a.semesterNumber -
                        b.semesterNumber
                    )
                    .map((semester) => (
                      <option
                        key={semester.id}
                        value={semester.id}
                      >
                        Semester {semester.semesterNumber}
                      </option>
                    ))}
                </select>
              </div>

              <div className="student-edit-field">
                <label>Section</label>

                <select
                  name="sectionId"
                  value={editForm.sectionId}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">
                    Select Section
                  </option>

                  {sections.map((section) => (
                    <option
                      key={section.id}
                      value={section.id}
                    >
                      {section.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="student-edit-actions">

                <button
                  type="button"
                  className="student-cancel-button"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="student-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default StudentManagement;
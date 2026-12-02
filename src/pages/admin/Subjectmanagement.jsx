import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./SubjectManagement.css";

function SubjectManagement() {
  const navigate = useNavigate();

  // =========================
  // DATA
  // =========================

  const [subjects, setSubjects] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [teachers, setTeachers] = useState([]);

  // =========================
  // UI STATES
  // =========================

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [saving, setSaving] = useState(false);

  // =========================
  // FILTERS
  // =========================

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");

  // =========================
  // FORM
  // =========================

  const [form, setForm] = useState({
    name: "",
    code: "",
    credits: "",
    branchId: "",
    semesterId: "",
    sectionId: "",
    teacherId: "",
  });

  // =========================
  // FETCH ALL DATA
  // =========================

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        subjectsResponse,
        branchesResponse,
        semestersResponse,
        sectionsResponse,
        teachersResponse,
      ] = await Promise.all([
        api.get("/subjects"),
        api.get("/branches"),
        api.get("/semesters"),
        api.get("/sections"),
        api.get("/teachers"),
      ]);

      setSubjects(subjectsResponse.data || []);
      setBranches(branchesResponse.data || []);
      setSemesters(semestersResponse.data || []);
      setSections(sectionsResponse.data || []);
      setTeachers(teachersResponse.data || []);

      console.log("Subjects:", subjectsResponse.data);
      console.log("Branches:", branchesResponse.data);
      console.log("Semesters:", semestersResponse.data);
      console.log("Sections:", sectionsResponse.data);
      console.log("Teachers:", teachersResponse.data);

    } catch (err) {
      console.error("Failed to load subject data:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load subject management data."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FORM CHANGE
  // =========================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================
  // SECTIONS FOR SELECTED
  // BRANCH + SEMESTER
  // =========================

  const getAvailableSections = () => {
    if (!form.branchId || !form.semesterId) {
      return [];
    }

    return sections.filter((section) => {
      return (
        Number(section.branch?.id) === Number(form.branchId) &&
        Number(section.semester?.id) === Number(form.semesterId)
      );
    });
  };

  // =========================
  // OPEN ADD FORM
  // =========================

  const openAddForm = () => {
    setEditingSubject(null);

    setForm({
      name: "",
      code: "",
      credits: "",
      branchId: "",
      semesterId: "",
      sectionId: "",
      teacherId: "",
    });

    setError("");
    setShowForm(true);
  };

  // =========================
  // OPEN EDIT FORM
  // =========================

  const openEditForm = (subject) => {
    setEditingSubject(subject);

    setForm({
      name: subject.name || "",
      code: subject.code || "",
      credits: subject.credits ?? "",
      branchId: subject.branch?.id
        ? String(subject.branch.id)
        : "",
      semesterId: subject.semester?.id
        ? String(subject.semester.id)
        : "",
      sectionId: subject.section?.id
        ? String(subject.section.id)
        : "",
      teacherId: subject.teacher?.id
        ? String(subject.teacher.id)
        : "",
    });

    setError("");
    setShowForm(true);
  };

  // =========================
  // CLOSE FORM
  // =========================

  const closeForm = () => {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingSubject(null);

    setForm({
      name: "",
      code: "",
      credits: "",
      branchId: "",
      semesterId: "",
      sectionId: "",
      teacherId: "",
    });
  };

  // =========================
  // SAVE SUBJECT
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      // Validation
      if (!form.name.trim()) {
        setError("Subject name is required.");
        setSaving(false);
        return;
      }

      if (!form.code.trim()) {
        setError("Subject code is required.");
        setSaving(false);
        return;
      }

      if (!form.branchId) {
        setError("Please select a branch.");
        setSaving(false);
        return;
      }

      if (!form.semesterId) {
        setError("Please select a semester.");
        setSaving(false);
        return;
      }

      if (!form.sectionId) {
        setError("Please select a section.");
        setSaving(false);
        return;
      }

      // Find objects
      const selectedBranch = branches.find(
        (branch) =>
          Number(branch.id) === Number(form.branchId)
      );

      const selectedSemester = semesters.find(
        (semester) =>
          Number(semester.id) === Number(form.semesterId)
      );

      const selectedSection = sections.find(
        (section) =>
          Number(section.id) === Number(form.sectionId)
      );

      const selectedTeacher = teachers.find(
        (teacher) =>
          Number(teacher.id) === Number(form.teacherId)
      );

      if (!selectedBranch) {
        setError("Selected branch not found.");
        setSaving(false);
        return;
      }

      if (!selectedSemester) {
        setError("Selected semester not found.");
        setSaving(false);
        return;
      }

      if (!selectedSection) {
        setError("Selected section not found.");
        setSaving(false);
        return;
      }

      // =========================
      // SUBJECT OBJECT
      // =========================

      const subjectData = {
        name: form.name.trim(),
        code: form.code.trim(),

        credits: form.credits
          ? Number(form.credits)
          : null,

        branch: selectedBranch,

        semester: selectedSemester,

        // IMPORTANT
        section: selectedSection,

        teacher: selectedTeacher || null,
      };

      console.log(
        "Sending Subject:",
        subjectData
      );

      // =========================
      // ADD
      // =========================

      if (!editingSubject) {
        await api.post(
          "/subjects",
          subjectData
        );
      }

      // =========================
      // UPDATE
      // =========================

      else {
        await api.put(
          `/subjects/${editingSubject.id}`,
          subjectData
        );
      }

      // Refresh
      await loadData();

      // Close
      setShowForm(false);
      setEditingSubject(null);

      setForm({
        name: "",
        code: "",
        credits: "",
        branchId: "",
        semesterId: "",
        sectionId: "",
        teacherId: "",
      });

    } catch (err) {
      console.error(
        "Subject save error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to save subject."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // DELETE
  // =========================

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this subject?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setError("");

      await api.delete(
        `/subjects/${id}`
      );

      await loadData();

    } catch (err) {
      console.error(
        "Delete subject error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to delete subject."
      );
    }
  };

  // =========================
  // SECTION FILTER
  // =========================

  const filteredSections = sections.filter(
    (section) => {

      const branchMatch =
        !branchFilter ||
        Number(section.branch?.id) ===
          Number(branchFilter);

      const semesterMatch =
        !semesterFilter ||
        Number(section.semester?.id) ===
          Number(semesterFilter);

      return (
        branchMatch &&
        semesterMatch
      );
    }
  );

  // =========================
  // SUBJECT FILTER
  // =========================

  const filteredSubjects = subjects.filter(
    (subject) => {

      const searchValue =
        search.toLowerCase().trim();

      const searchMatch =
        !searchValue ||
        subject.name
          ?.toLowerCase()
          .includes(searchValue) ||
        subject.code
          ?.toLowerCase()
          .includes(searchValue);

      const branchMatch =
        !branchFilter ||
        Number(subject.branch?.id) ===
          Number(branchFilter);

      const semesterMatch =
        !semesterFilter ||
        Number(subject.semester?.id) ===
          Number(semesterFilter);

      const sectionMatch =
        !sectionFilter ||
        Number(subject.section?.id) ===
          Number(sectionFilter);

      return (
        searchMatch &&
        branchMatch &&
        semesterMatch &&
        sectionMatch
      );
    }
  );

  // =========================
  // JSX
  // =========================

  return (
    <div className="subject-management-page">

      {/* ==================================
          HEADER
      ================================== */}

      <div className="subject-page-header">

        <div>

          <button
            className="back-button"
            onClick={() =>
              navigate("/admin")
            }
          >
            ← Back to Dashboard
          </button>

          <p className="page-label">
            ADMINISTRATION
          </p>

          <h1>
            Subject Management
          </h1>

          <p className="page-description">
            Add, edit, search and manage
            college subjects.
          </p>

        </div>

        <button
          className="add-subject-button"
          onClick={openAddForm}
        >
          + Add Subject
        </button>

      </div>


      {/* ==================================
          ERROR
      ================================== */}

      {error && (
        <div className="subject-error">

          <span>
            {error}
          </span>

          <button
            onClick={() =>
              setError("")
            }
          >
            ×
          </button>

        </div>
      )}


      {/* ==================================
          FILTERS
      ================================== */}

      <div className="subject-filters">

        {/* SEARCH */}

        <div className="filter-group search-group">

          <label>
            Search
          </label>

          <input
            type="text"
            placeholder="Search subject name or code..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>


        {/* BRANCH */}

        <div className="filter-group">

          <label>
            Branch
          </label>

          <select
            value={branchFilter}
            onChange={(e) => {
              setBranchFilter(
                e.target.value
              );
              setSectionFilter("");
            }}
          >

            <option value="">
              All Branches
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


        {/* SEMESTER */}

        <div className="filter-group">

          <label>
            Semester
          </label>

          <select
            value={semesterFilter}
            onChange={(e) => {
              setSemesterFilter(
                e.target.value
              );
              setSectionFilter("");
            }}
          >

            <option value="">
              All Semesters
            </option>

            {semesters.map((semester) => (

              <option
                key={semester.id}
                value={semester.id}
              >
                Semester{" "}
                {semester.semesterNumber}
              </option>

            ))}

          </select>

        </div>


        {/* SECTION FILTER */}

        <div className="filter-group">

          <label>
            Section
          </label>

          <select
            value={sectionFilter}
            onChange={(e) =>
              setSectionFilter(
                e.target.value
              )
            }
          >

            <option value="">
              All Sections
            </option>

            {filteredSections.map(
              (section) => (

                <option
                  key={section.id}
                  value={section.id}
                >
                  {section.name}
                </option>

              )
            )}

          </select>

        </div>

      </div>


      {/* ==================================
          SUBJECT TABLE
      ================================== */}

      <div className="subject-table-card">

        <div className="table-header">

          <div>

            <h2>
              Subjects
            </h2>

            <p>
              {filteredSubjects.length} subject
              {filteredSubjects.length !== 1
                ? "s"
                : ""}{" "}
              found
            </p>

          </div>

        </div>


        {loading ? (

          <div className="subject-loading">
            Loading subjects...
          </div>

        ) : filteredSubjects.length === 0 ? (

          <div className="subject-empty">

            <div className="empty-icon">
              📚
            </div>

            <h3>
              No subjects found
            </h3>

            <p>
              Add a subject or change
              your filters.
            </p>

          </div>

        ) : (

          <div className="subject-table-wrapper">

            <table className="subject-table">

              <thead>

                <tr>

                  <th>
                    Subject
                  </th>

                  <th>
                    Code
                  </th>

                  <th>
                    Credits
                  </th>

                  <th>
                    Branch
                  </th>

                  <th>
                    Semester
                  </th>

                  <th>
                    Section
                  </th>

                  <th>
                    Teacher
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredSubjects.map(
                  (subject) => (

                    <tr
                      key={subject.id}
                    >

                      <td>
                        <strong>
                          {subject.name}
                        </strong>
                      </td>


                      <td>

                        <span className="subject-code">
                          {subject.code}
                        </span>

                      </td>


                      <td>
                        {subject.credits || "-"}
                      </td>


                      <td>
                        {subject.branch?.name ||
                          "-"}
                      </td>


                      <td>
                        {subject.semester
                          ? `Semester ${subject.semester.semesterNumber}`
                          : "-"}
                      </td>


                      {/* SECTION */}

                      <td>
                        {subject.section?.name ||
                          "-"}
                      </td>


                      {/* TEACHER */}

                      <td>

                        {subject.teacher?.name || (
                          <span className="not-assigned">
                            Not Assigned
                          </span>
                        )}

                      </td>


                      {/* ACTIONS */}

                      <td>

                        <div className="table-actions">

                          <button
                            className="edit-button"
                            onClick={() =>
                              openEditForm(
                                subject
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() =>
                              handleDelete(
                                subject.id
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

      </div>


      {/* ==================================
          ADD / EDIT MODAL
      ================================== */}

      {showForm && (

        <div
          className="subject-modal-overlay"
          onClick={closeForm}
        >

          <div
            className="subject-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="modal-header">

              <div>

                <p className="modal-label">
                  ADMINISTRATION
                </p>

                <h2>
                  {editingSubject
                    ? "Edit Subject"
                    : "Add Subject"}
                </h2>

              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
              >
                ×
              </button>

            </div>


            {/* =================================
                FORM
            ================================= */}

            <form onSubmit={handleSubmit}>

              {/* SUBJECT NAME */}

              <div className="form-group">

                <label>
                  Subject Name
                </label>

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Data Structures"
                  value={form.name}
                  onChange={handleFormChange}
                  required
                />

              </div>


              {/* SUBJECT CODE */}

              <div className="form-group">

                <label>
                  Subject Code
                </label>

                <input
                  type="text"
                  name="code"
                  placeholder="e.g. CS301"
                  value={form.code}
                  onChange={handleFormChange}
                  required
                />

              </div>


              {/* CREDITS */}

              <div className="form-group">

                <label>
                  Credits
                </label>

                <input
                  type="number"
                  name="credits"
                  placeholder="e.g. 4"
                  min="1"
                  max="10"
                  value={form.credits}
                  onChange={handleFormChange}
                />

              </div>


              {/* BRANCH */}

              <div className="form-group">

                <label>
                  Branch
                </label>

                <select
                  name="branchId"
                  value={form.branchId}
                  onChange={(e) => {

                    setForm((previous) => ({
                      ...previous,
                      branchId:
                        e.target.value,

                      // Reset dependent fields
                      semesterId: "",
                      sectionId: "",
                    }));

                  }}
                  required
                >

                  <option value="">
                    Select Branch
                  </option>

                  {branches.map(
                    (branch) => (

                      <option
                        key={branch.id}
                        value={branch.id}
                      >
                        {branch.name}
                      </option>

                    )
                  )}

                </select>

              </div>


              {/* SEMESTER */}

              <div className="form-group">

                <label>
                  Semester
                </label>

                <select
                  name="semesterId"
                  value={form.semesterId}
                  onChange={(e) => {

                    setForm((previous) => ({
                      ...previous,

                      semesterId:
                        e.target.value,

                      // Reset section
                      sectionId: "",
                    }));

                  }}
                  required
                >

                  <option value="">
                    Select Semester
                  </option>

                  {semesters.map(
                    (semester) => (

                      <option
                        key={semester.id}
                        value={semester.id}
                      >
                        Semester{" "}
                        {semester.semesterNumber}
                      </option>

                    )
                  )}

                </select>

              </div>


              {/* =================================
                  SECTION — IMPORTANT
              ================================= */}

              <div className="form-group">

                <label>
                  Section
                </label>

                <select
                  name="sectionId"
                  value={form.sectionId}
                  onChange={handleFormChange}
                  disabled={
                    !form.branchId ||
                    !form.semesterId
                  }
                  required
                >

                  <option value="">
                    {!form.branchId
                      ? "Select Branch First"
                      : !form.semesterId
                      ? "Select Semester First"
                      : "Select Section"}
                  </option>


                  {getAvailableSections().map(
                    (section) => (

                      <option
                        key={section.id}
                        value={section.id}
                      >
                        {section.name}
                      </option>

                    )
                  )}

                </select>


                {/* HELP TEXT */}

                {!form.branchId && (
                  <small className="field-help">
                    Select a branch first.
                  </small>
                )}

                {form.branchId &&
                  !form.semesterId && (
                    <small className="field-help">
                      Select a semester to see
                      available sections.
                    </small>
                  )}

                {form.branchId &&
                  form.semesterId &&
                  getAvailableSections()
                    .length === 0 && (
                    <small className="field-help">
                      No sections found for
                      this branch and semester.
                    </small>
                  )}

              </div>


              {/* TEACHER */}

              <div className="form-group">

                <label>
                  Teacher
                </label>

                <select
                  name="teacherId"
                  value={form.teacherId}
                  onChange={handleFormChange}
                >

                  <option value="">
                    No Teacher Assigned
                  </option>

                  {teachers.map(
                    (teacher) => (

                      <option
                        key={teacher.id}
                        value={teacher.id}
                      >
                        {teacher.name}
                      </option>

                    )
                  )}

                </select>

                <small className="field-help">
                  Teacher assignment is optional.
                </small>

              </div>


              {/* FOOTER */}

              <div className="modal-footer">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingSubject
                    ? "Update Subject"
                    : "Add Subject"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default SubjectManagement;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import "./AdminDashboard.css";
import "./ScheduleManagement.css";


function ScheduleManagement() {

  const navigate = useNavigate();

  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [scheduleEntries, setScheduleEntries] = useState([]);

  const [formData, setFormData] = useState({
    day: "",
    startTime: "",
    endTime: "",
    subjectId: "",
    teacherId: "",
    classroomId: "",
    sectionId: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  /* ================= NAVIGATION ================= */

  const goTo = (path) => {
    navigate(path);
  };


  /* ================= LOGOUT ================= */

  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login");

  };


  /* ================= LOAD DATA ================= */

  useEffect(() => {
    loadData();
  }, []);


  const loadData = async () => {

    try {

      const [
        sectionRes,
        subjectRes,
        teacherRes,
        classroomRes,
        scheduleRes
      ] = await Promise.all([

        api.get("/sections"),
        api.get("/subjects"),
        api.get("/teachers"),
        api.get("/classrooms"),
        api.get("/schedule-entries"),

      ]);

      setSections(sectionRes.data || []);
      setSubjects(subjectRes.data || []);
      setTeachers(teacherRes.data || []);
      setClassrooms(classroomRes.data || []);
      setScheduleEntries(scheduleRes.data || []);

    } catch (err) {

      console.error(
        "Schedule data error:",
        err
      );

      setError(
        "Unable to load schedule data."
      );

    }

  };


  /* ================= HANDLE CHANGE ================= */

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

  };


  /* ================= CREATE SCHEDULE ================= */

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {

      const scheduleData = {

        day: formData.day,

        startTime: formData.startTime,

        endTime: formData.endTime,

        subject: {
          id: Number(formData.subjectId),
        },

        teacher: formData.teacherId
          ? {
              id: Number(formData.teacherId),
            }
          : null,

        classroom: formData.classroomId
          ? {
              id: Number(formData.classroomId),
            }
          : null,

        section: {
          id: Number(formData.sectionId),
        },

      };


      await api.post(
        "/schedule-entries",
        scheduleData
      );


      setSuccess(
        "Schedule entry added successfully."
      );


      setFormData({
        day: "",
        startTime: "",
        endTime: "",
        subjectId: "",
        teacherId: "",
        classroomId: "",
        sectionId: "",
      });


      loadData();

    } catch (err) {

      console.error(
        "Create schedule error:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to create schedule entry."
      );

    } finally {

      setLoading(false);

    }

  };


  /* ================= DELETE ================= */

  const handleDelete = async (id) => {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this schedule?"
      );

    if (!confirmDelete) {
      return;
    }

    try {

      await api.delete(
        `/schedule-entries/${id}`
      );

      setSuccess(
        "Schedule deleted successfully."
      );

      loadData();

    } catch (err) {

      console.error(
        "Delete schedule error:",
        err
      );

      setError(
        "Unable to delete schedule."
      );

    }

  };


  return (

    <div className="admin-dashboard">


      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="admin-sidebar">


        {/* LOGO */}

        <div className="admin-logo">

          <div className="admin-logo-icon">
            C
          </div>

          <div>

            <h2>
              College
            </h2>

            <span>
              Management System
            </span>

          </div>

        </div>


        {/* NAVIGATION */}

        <nav className="admin-nav">


          <p className="admin-nav-title">
            MAIN
          </p>


          {/* DASHBOARD */}

          <button
            className="admin-nav-item"
            onClick={() =>
              goTo("/admin")
            }
          >

            <span className="admin-nav-icon">
              ▦
            </span>

            Dashboard

          </button>


          {/* STUDENTS */}

          <button
            className="admin-nav-item"
            onClick={() =>
              goTo("/admin/students")
            }
          >

            <span className="admin-nav-icon">
              👨‍🎓
            </span>

            Students

          </button>


          {/* TEACHERS */}

          <button
            className="admin-nav-item"
            onClick={() =>
              goTo("/admin/teachers")
            }
          >

            <span className="admin-nav-icon">
              👨‍🏫
            </span>

            Teachers

          </button>


          {/* SUBJECTS */}

          <button
            className="admin-nav-item"
            onClick={() =>
              goTo("/admin/subjects")
            }
          >

            <span className="admin-nav-icon">
              📚
            </span>

            Subjects

          </button>


          {/* ACADEMICS */}

          <p className="admin-nav-title">
            ACADEMICS
          </p>


          {/* TIMETABLE */}

          <button
            className="admin-nav-item"
            onClick={() =>
              goTo("/admin/timetable")
            }
          >

            <span className="admin-nav-icon">
              🗓️
            </span>

            Timetable

          </button>


          {/* SCHEDULE - ACTIVE */}

          <button
            className="admin-nav-item active"
            onClick={() =>
              goTo("/admin/schedule")
            }
          >

            <span className="admin-nav-icon">
              🕐
            </span>

            Schedule

          </button>


          {/* CLASSROOM */}

          <button
            className="admin-nav-item"
            onClick={() =>
              goTo("/admin/classrooms")
            }
          >

            <span className="admin-nav-icon">
              🏫
            </span>

            Classrooms

          </button>


          {/* EXAM SCHEDULE */}

          <button
            className="admin-nav-item"
            onClick={() =>
              alert(
                "Exam Schedule Management coming soon."
              )
            }
          >

            <span className="admin-nav-icon">
              📝
            </span>

            Exam Schedule

          </button>


          {/* FEES */}

          <button
            className="admin-nav-item"
            onClick={() =>
              alert(
                "Fee Management coming soon."
              )
            }
          >

            <span className="admin-nav-icon">
              💳
            </span>

            Fees

          </button>


          {/* COMMUNICATION */}

          <p className="admin-nav-title">
            COMMUNICATION
          </p>


          {/* NOTICES */}

          <button
            className="admin-nav-item"
            onClick={() =>
              alert(
                "Notice Management coming soon."
              )
            }
          >

            <span className="admin-nav-icon">
              📢
            </span>

            Notices

          </button>


          {/* EVENTS */}

          <button
            className="admin-nav-item"
            onClick={() =>
              alert(
                "Event Management coming soon."
              )
            }
          >

            <span className="admin-nav-icon">
              📅
            </span>

            Events

          </button>


          {/* SYSTEM */}

          <p className="admin-nav-title">
            SYSTEM
          </p>


          {/* LOGOUT */}

          <button
            className="admin-nav-item admin-logout"
            onClick={handleLogout}
          >

            <span className="admin-nav-icon">
              ↪
            </span>

            Logout

          </button>


        </nav>

      </aside>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="admin-main">


        {/* ================= TOP HEADER ================= */}

        <header className="admin-topbar">

          <div>

            <p className="admin-small-label">
              ADMIN PANEL
            </p>

            <h1>
              Schedule Management
            </h1>

          </div>


          <div className="admin-user">

            <div className="admin-user-avatar">
              A
            </div>

            <div>

              <strong>
                Administrator
              </strong>

              <span>
                Admin
              </span>

            </div>

          </div>

        </header>


        {/* ================= PAGE CONTENT ================= */}

        <div className="admin-page">


          {/* PAGE HEADER */}

          <div className="admin-page-header">

            <div>

              <h1>
                Schedule Management
              </h1>

              <p>
                Add and manage daily class schedules
              </p>

            </div>

          </div>


          {/* ================= MESSAGES ================= */}

          {error && (

            <div className="auth-error">
              {error}
            </div>

          )}


          {success && (

            <div className="auth-success">
              {success}
            </div>

          )}


          {/* ================= ADD SCHEDULE ================= */}

          <div className="admin-card">

            <h2>
              Add Schedule
            </h2>


            <form
              className="admin-form"
              onSubmit={handleSubmit}
            >


              {/* SECTION */}

              <div className="form-group">

                <label>
                  Section
                </label>

                <select
                  name="sectionId"
                  value={formData.sectionId}
                  onChange={handleChange}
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
                      {" - "}
                      {section.branch?.code || ""}
                      {" - Sem "}
                      {section.semester?.semesterNumber || ""}

                    </option>

                  ))}

                </select>

              </div>


              {/* DAY */}

              <div className="form-group">

                <label>
                  Day
                </label>

                <select
                  name="day"
                  value={formData.day}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Day
                  </option>

                  <option value="MONDAY">
                    Monday
                  </option>

                  <option value="TUESDAY">
                    Tuesday
                  </option>

                  <option value="WEDNESDAY">
                    Wednesday
                  </option>

                  <option value="THURSDAY">
                    Thursday
                  </option>

                  <option value="FRIDAY">
                    Friday
                  </option>

                  <option value="SATURDAY">
                    Saturday
                  </option>

                </select>

              </div>


              {/* SUBJECT */}

              <div className="form-group">

                <label>
                  Subject
                </label>

                <select
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Subject
                  </option>

                  {subjects.map((subject) => (

                    <option
                      key={subject.id}
                      value={subject.id}
                    >

                      {subject.name}
                      {" ("}
                      {subject.code}
                      {")"}

                    </option>

                  ))}

                </select>

              </div>


              {/* TEACHER */}

              <div className="form-group">

                <label>
                  Teacher
                </label>

                <select
                  name="teacherId"
                  value={formData.teacherId}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Teacher
                  </option>

                  {teachers.map((teacher) => (

                    <option
                      key={teacher.id}
                      value={teacher.id}
                    >
                      {teacher.name}
                    </option>

                  ))}

                </select>

              </div>


              {/* CLASSROOM */}

              <div className="form-group">

                <label>
                  Classroom
                </label>

                <select
                  name="classroomId"
                  value={formData.classroomId}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Classroom
                  </option>

                  {classrooms.map((classroom) => (

                    <option
                      key={classroom.id}
                      value={classroom.id}
                    >

                      {classroom.roomNumber}
                      {" - "}
                      {classroom.block}

                    </option>

                  ))}

                </select>

              </div>


              {/* START TIME */}

              <div className="form-group">

                <label>
                  Start Time
                </label>

                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* END TIME */}

              <div className="form-group">

                <label>
                  End Time
                </label>

                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* SUBMIT */}

              <button
                type="submit"
                className="admin-primary-button"
                disabled={loading}
              >

                {loading
                  ? "Saving..."
                  : "Add Schedule"}

              </button>

            </form>

          </div>


          {/* ================= EXISTING SCHEDULES ================= */}

          <div className="admin-card">

            <div className="admin-card-header">

              <div>

                <h2>
                  Existing Schedules
                </h2>

                <p>
                  All scheduled classes
                </p>

              </div>

            </div>


            {scheduleEntries.length === 0 ? (

              <div className="admin-empty">
                No schedule entries found.
              </div>

            ) : (

              <div className="admin-table-wrapper">

                <table className="admin-table">

                  <thead>

                    <tr>

                      <th>
                        Day
                      </th>

                      <th>
                        Time
                      </th>

                      <th>
                        Subject
                      </th>

                      <th>
                        Teacher
                      </th>

                      <th>
                        Room
                      </th>

                      <th>
                        Section
                      </th>

                      <th>
                        Action
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {scheduleEntries.map(
                      (entry) => (

                        <tr key={entry.id}>

                          <td>
                            {entry.day}
                          </td>

                          <td>
                            {entry.startTime?.substring(
                              0,
                              5
                            )}
                            {" - "}
                            {entry.endTime?.substring(
                              0,
                              5
                            )}
                          </td>

                          <td>
                            {entry.subject?.name ||
                              "N/A"}
                          </td>

                          <td>
                            {entry.teacher?.name ||
                              "Not assigned"}
                          </td>

                          <td>
                            {entry.classroom
                              ?.roomNumber ||
                              "Not assigned"}
                          </td>

                          <td>
                            {entry.section?.name ||
                              "N/A"}
                          </td>

                          <td>

                            <button
                              className="admin-delete-button"
                              onClick={() =>
                                handleDelete(
                                  entry.id
                                )
                              }
                            >
                              Delete
                            </button>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </div>


        </div>

      </main>

    </div>

  );
}

export default ScheduleManagement;
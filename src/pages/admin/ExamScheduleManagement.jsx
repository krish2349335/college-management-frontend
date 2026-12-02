import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import "./AdminDashboard.css";
import "./ExamScheduleManagement.css";


function ExamScheduleManagement() {

  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [examSchedules, setExamSchedules] = useState([]);

  const [branchId, setBranchId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [examType, setExamType] = useState("");

  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");


  /* ==========================================
     FETCH DATA
  ========================================== */

  useEffect(() => {

    fetchBranches();
    fetchSemesters();
    fetchExamSchedules();

  }, []);


  const fetchBranches = async () => {

    try {

      const response = await api.get("/branches");

      setBranches(response.data || []);

    } catch (error) {

      console.error(
        "Error fetching branches:",
        error
      );

    }

  };


  const fetchSemesters = async () => {

    try {

      const response = await api.get("/semesters");

      setSemesters(response.data || []);

    } catch (error) {

      console.error(
        "Error fetching semesters:",
        error
      );

    }

  };


  const fetchExamSchedules = async () => {

    try {

      const response =
        await api.get("/exam-schedules");

      setExamSchedules(response.data || []);

    } catch (error) {

      console.error(
        "Error fetching exam schedules:",
        error
      );

    }

  };


  /* ==========================================
     FILE SELECT
  ========================================== */

  const handleFileChange = (event) => {

    const selectedFile =
      event.target.files[0];

    if (!selectedFile) {

      setFile(null);

      return;
    }


    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];


    if (!allowedTypes.includes(
      selectedFile.type
    )) {

      alert(
        "Only PDF, JPG and PNG files are allowed."
      );

      event.target.value = "";

      setFile(null);

      return;
    }


    setFile(selectedFile);

  };


  /* ==========================================
     UPLOAD
  ========================================== */

  const handleSubmit = async (event) => {

    event.preventDefault();

    setMessage("");


    if (!branchId) {

      alert("Please select branch.");

      return;
    }


    if (!semesterId) {

      alert("Please select semester.");

      return;
    }


    if (!examType.trim()) {

      alert("Please enter exam type.");

      return;
    }


    if (!file) {

      alert(
        "Please select exam schedule file."
      );

      return;
    }


    const formData = new FormData();

    formData.append(
      "branchId",
      branchId
    );

    formData.append(
      "semesterId",
      semesterId
    );

    formData.append(
      "examType",
      examType
    );

    formData.append(
      "file",
      file
    );


    try {

      setLoading(true);


      await api.post(
        "/exam-schedules/upload",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data"
          }
        }
      );


      setMessage(
        "Exam schedule uploaded successfully."
      );


      setBranchId("");
      setSemesterId("");
      setExamType("");
      setFile(null);


      const fileInput =
        document.getElementById(
          "examScheduleFile"
        );

      if (fileInput) {
        fileInput.value = "";
      }


      fetchExamSchedules();

    } catch (error) {

      console.error(
        "Upload error:",
        error
      );


      alert(
        error.response?.data?.message ||
        "Failed to upload exam schedule."
      );

    } finally {

      setLoading(false);

    }

  };


  /* ==========================================
     DELETE
  ========================================== */

  const handleDelete = async (id) => {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this exam schedule?"
      );


    if (!confirmDelete) {
      return;
    }


    try {

      await api.delete(
        `/exam-schedules/${id}`
      );


      fetchExamSchedules();

    } catch (error) {

      console.error(
        "Delete error:",
        error
      );


      alert(
        "Failed to delete exam schedule."
      );

    }

  };


  /* ==========================================
     VIEW FILE
  ========================================== */

  const handleView = (fileUrl) => {

    if (!fileUrl) {

      alert(
        "Exam schedule file is not available."
      );

      return;
    }


    window.open(
      `http://localhost:8080${fileUrl}`,
      "_blank"
    );

  };


  /* ==========================================
     LOGOUT
  ========================================== */

  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login");

  };


  return (

    <div className="admin-dashboard">


      {/* ==========================================
          SIDEBAR
      ========================================== */}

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
              navigate("/admin")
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
              navigate("/admin/students")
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
              navigate("/admin/teachers")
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
              navigate("/admin/subjects")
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
              navigate("/admin/timetable")
            }
          >

            <span className="admin-nav-icon">
              🗓️
            </span>

            Timetable

          </button>


          {/* SCHEDULE */}

          <button
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/schedule")
            }
          >

            <span className="admin-nav-icon">
              🕐
            </span>

            Schedule

          </button>


          {/* CLASSROOMS */}

          <button
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/classrooms")
            }
          >

            <span className="admin-nav-icon">
              🏫
            </span>

            Classrooms

          </button>


          {/* EXAM SCHEDULE */}

          <button
            className="admin-nav-item active"
            onClick={() =>
              navigate("/admin/exam-schedule")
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


      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <main className="admin-main">


        {/* TOP HEADER */}

        <header className="admin-topbar">

          <div>

            <p className="admin-small-label">
              ACADEMICS
            </p>

            <h1>
              Exam Schedule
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


        {/* ==========================================
            PAGE INTRO
        ========================================== */}

        <section className="exam-page-intro">

          <div>

            <p className="admin-small-label">
              EXAMINATION MANAGEMENT
            </p>

            <h2>
              Exam Schedule Management
            </h2>

            <p>
              Upload and manage official examination
              schedules for each branch and semester.
            </p>

          </div>

        </section>


        {/* ==========================================
            UPLOAD CARD
        ========================================== */}

        <section className="exam-upload-card">


          <div className="exam-card-header">

            <div>

              <h2>
                Upload Exam Schedule
              </h2>

              <p>
                Upload one official schedule containing
                all sections for the selected branch
                and semester.
              </p>

            </div>

            <div className="exam-header-icon">
              📝
            </div>

          </div>


          <form
            className="exam-upload-form"
            onSubmit={handleSubmit}
          >


            {/* BRANCH */}

            <div className="exam-form-group">

              <label>
                Branch
              </label>

              <select
                value={branchId}
                onChange={(event) =>
                  setBranchId(
                    event.target.value
                  )
                }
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

                    {branch.code
                      ? ` (${branch.code})`
                      : ""
                    }

                  </option>

                ))}

              </select>

            </div>


            {/* SEMESTER */}

            <div className="exam-form-group">

              <label>
                Semester
              </label>

              <select
                value={semesterId}
                onChange={(event) =>
                  setSemesterId(
                    event.target.value
                  )
                }
              >

                <option value="">
                  Select Semester
                </option>

                {semesters.map((semester) => (

                  <option
                    key={semester.id}
                    value={semester.id}
                  >

                    Semester{" "}
                    {semester.semesterNumber}

                    {semester.academicYear
                      ? ` - ${semester.academicYear}`
                      : ""
                    }

                  </option>

                ))}

              </select>

            </div>


            {/* EXAM TYPE */}

            <div className="exam-form-group">

              <label>
                Exam Type
              </label>

              <input
                type="text"
                placeholder="Example: End Semester Examination"
                value={examType}
                onChange={(event) =>
                  setExamType(
                    event.target.value
                  )
                }
              />

            </div>


            {/* FILE */}

            <div className="exam-form-group">

              <label>
                Exam Schedule File
              </label>

              <input
                id="examScheduleFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />

              <small>
                PDF, JPG and PNG files are supported.
              </small>

            </div>


            {/* BUTTON */}

            <div className="exam-form-actions">

              <button
                type="submit"
                className="exam-upload-btn"
                disabled={loading}
              >

                {loading
                  ? "Uploading..."
                  : "⬆ Upload Exam Schedule"
                }

              </button>

            </div>


            {/* SUCCESS */}

            {message && (

              <div className="exam-success-message">

                ✓ {message}

              </div>

            )}

          </form>

        </section>


        {/* ==========================================
            EXISTING SCHEDULES
        ========================================== */}

        <section className="exam-list-card">


          <div className="exam-card-header">

            <div>

              <p className="admin-small-label">
                MANAGED FILES
              </p>

              <h2>
                Uploaded Exam Schedules
              </h2>

              <p>
                {examSchedules.length} schedule
                {examSchedules.length !== 1
                  ? "s"
                  : ""
                } uploaded
              </p>

            </div>

          </div>


          {examSchedules.length === 0 ? (

            <div className="exam-empty-state">

              <div className="exam-empty-icon">
                📄
              </div>

              <h3>
                No Exam Schedule Found
              </h3>

              <p>
                Upload an official exam schedule
                to see it here.
              </p>

            </div>

          ) : (

            <div className="exam-table-wrapper">

              <table className="exam-table">

                <thead>

                  <tr>

                    <th>
                      Branch
                    </th>

                    <th>
                      Semester
                    </th>

                    <th>
                      Exam Type
                    </th>

                    <th>
                      File
                    </th>

                    <th>
                      Uploaded
                    </th>

                    <th>
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {examSchedules.map(
                    (schedule) => (

                      <tr
                        key={schedule.id}
                      >

                        <td>

                          <strong>
                            {schedule.branch?.name ||
                              "-"
                            }
                          </strong>

                        </td>


                        <td>

                          Semester{" "}

                          {schedule.semester
                            ?.semesterNumber ||
                            "-"
                          }

                        </td>


                        <td>

                          <span className="exam-type-badge">
                            {schedule.examType}
                          </span>

                        </td>


                        <td>

                          {schedule.fileType ===
                          "application/pdf"
                            ? (
                              <span>
                                📄 PDF
                              </span>
                            )
                            : (
                              <span>
                                🖼️ Image
                              </span>
                            )
                          }

                        </td>


                        <td>

                          {schedule.uploadedAt
                            ? new Date(
                                schedule.uploadedAt
                              ).toLocaleString()
                            : "-"
                          }

                        </td>


                        <td>

                          <div className="exam-actions">

                            <button
                              className="exam-view-btn"
                              onClick={() =>
                                handleView(
                                  schedule.fileUrl
                                )
                              }
                            >
                              View
                            </button>


                            <button
                              className="exam-delete-btn"
                              onClick={() =>
                                handleDelete(
                                  schedule.id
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

        </section>


      </main>

    </div>

  );
}


export default ExamScheduleManagement;
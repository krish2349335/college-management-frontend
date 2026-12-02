import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function StudentDashboard() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [fees, setFees] = useState([]);
  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [examSchedules, setExamSchedules] = useState([]);
  const [timetables, setTimetables] = useState([]);

  const [loading, setLoading] = useState(true);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [feeLoading, setFeeLoading] = useState(false);
  const [noticesLoading, setNoticesLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [examLoading, setExamLoading] = useState(false);
  const [timetableLoading, setTimetableLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentProfile();
    fetchFees();
    fetchLatestNotices();
    fetchUpcomingEvents();
    fetchExamSchedules();
  }, []);

  /* =========================
     STUDENT PROFILE
  ========================= */

  const fetchStudentProfile = async () => {
    try {
      const response = await api.get("/students/me");

      const studentData = response.data;

      setStudent(studentData);

      if (studentData.branch?.id && studentData.semester?.id) {
        fetchSubjects(
          studentData.branch.id,
          studentData.semester.id
        );
      }

      if (studentData.section?.id) {
        fetchTodaySchedule(studentData.section.id);
        fetchTimetable(studentData.section.id);
      }

    } catch (err) {
      console.error("Profile error:", err);
      setError("Unable to load student profile.");
    } finally {
      setLoading(false);
    }
  };


  /* =========================
     SUBJECTS
  ========================= */

  const fetchSubjects = async (branchId, semesterId) => {
    try {
      setSubjectsLoading(true);

      const response = await api.get(
        `/subjects/branch/${branchId}/semester/${semesterId}`
      );

      setSubjects(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {
      console.error("Subjects error:", err);
      setSubjects([]);
    } finally {
      setSubjectsLoading(false);
    }
  };


  /* =========================
     TODAY'S SCHEDULE
  ========================= */

  const fetchTodaySchedule = async (sectionId) => {
    try {
      setScheduleLoading(true);

      const today = new Date();

      const days = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
      ];

      const currentDay = days[today.getDay()];

      const response = await api.get(
        `/schedule-entries/section/${sectionId}/day/${currentDay}`
      );

      const schedule = Array.isArray(response.data)
        ? response.data
        : [];

      const sortedSchedule = [...schedule].sort(
        (a, b) =>
          (a.startTime || "").localeCompare(
            b.startTime || ""
          )
      );

      setTodaySchedule(sortedSchedule);

    } catch (err) {
      console.error("Schedule error:", err);
      setTodaySchedule([]);
    } finally {
      setScheduleLoading(false);
    }
  };


  /* =========================
     TIMETABLE
  ========================= */

  const fetchTimetable = async (sectionId) => {
    try {
      setTimetableLoading(true);

      const response = await api.get("/timetables/me");

      setTimetables(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {
      console.error("Timetable error:", err);
      setTimetables([]);
    } finally {
      setTimetableLoading(false);
    }
  };


  /* =========================
     FEES
  ========================= */

  const fetchFees = async () => {
    try {
      setFeeLoading(true);

      const response = await api.get("/fees/me");

      if (Array.isArray(response.data)) {
        setFees(response.data);
      } else if (response.data) {
        setFees([response.data]);
      } else {
        setFees([]);
      }

    } catch (err) {
      console.error("Fee error:", err);
      setFees([]);
    } finally {
      setFeeLoading(false);
    }
  };


  /* =========================
     NOTICES
  ========================= */

  const fetchLatestNotices = async () => {
    try {
      setNoticesLoading(true);

      const response = await api.get("/notices/latest");

      setNotices(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {
      console.error("Notices error:", err);
      setNotices([]);
    } finally {
      setNoticesLoading(false);
    }
  };


  /* =========================
     EVENTS
  ========================= */

  const fetchUpcomingEvents = async () => {
    try {
      setEventsLoading(true);

      const response = await api.get("/events/upcoming");

      setEvents(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {
      console.error("Events error:", err);
      setEvents([]);
    } finally {
      setEventsLoading(false);
    }
  };


  /* =========================
     EXAM SCHEDULE
  ========================= */

  const fetchExamSchedules = async () => {
    try {
      setExamLoading(true);

      const response = await api.get(
        "/exam-schedules/me"
      );

      setExamSchedules(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {
      console.error("Exam schedule error:", err);
      setExamSchedules([]);
    } finally {
      setExamLoading(false);
    }
  };


  /* =========================
     LOGOUT
  ========================= */

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    navigate("/login");
  };


  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <div className="dashboard-layout">

        <main className="dashboard-main">

          <div className="empty-card">
            Loading dashboard...
          </div>

        </main>

      </div>
    );
  }


  /* =========================
     ERROR
  ========================= */

  if (error) {
    return (
      <div className="dashboard-layout">

        <main className="dashboard-main">

          <div className="empty-card">
            {error}
          </div>

        </main>

      </div>
    );
  }


  const currentFee =
    fees.length > 0 ? fees[0] : null;

  const latestTimetable =
    timetables.length > 0
      ? timetables[timetables.length - 1]
      : null;


  return (
    <div className="dashboard-layout">

      {/* ================= SIDEBAR ================= */}

      <aside className="sidebar">

        <div className="sidebar-logo">

          <h2>
            College Portal
          </h2>

          <span>
            Student Panel
          </span>

        </div>


        <nav className="sidebar-menu">

          <button
            className="menu-item active"
            onClick={() => navigate("/student")}
          >
            Dashboard
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/profile")}
          >
            Profile
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/timetable")}
          >
            Timetable
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/subjects")}
          >
            Subjects
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/teachers")}
          >
            Teachers
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/classroom")}
          >
            Classroom
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/exams")}
          >
            Exam Schedule
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/fees")}
          >
            Semester Fee
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/notices")}
          >
            Notices
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/events")}
          >
            Events
          </button>


          <button
            className="menu-item"
            onClick={() => navigate("/student/transport")}
          >
            Transport
          </button>


          <button
            className="menu-item ai-menu"
            onClick={() => navigate("/student/ai")}
          >
            AI Assistant
          </button>

        </nav>


        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </aside>


      {/* ================= MAIN ================= */}

      <main className="dashboard-main">


        {/* HEADER */}

        <header className="dashboard-header">

          <div>

            <h1>
              Student Dashboard
            </h1>

            <p>
              Welcome back,{" "}
              {student?.name || "Student"}
            </p>

          </div>


          <div className="profile-mini">
            Student
          </div>

        </header>


        {/* WELCOME */}

        <section className="welcome-card">

          <h2>
            Welcome to College Portal 👋
          </h2>

          <p>
            Manage your timetable, subjects, exams,
            fees, notices and college information
            from one place.
          </p>

        </section>


        {/* STUDENT INFORMATION */}

        <section className="dashboard-grid">

          <div className="dashboard-card">

            <h3>
              Branch
            </h3>

            <p>
              {student?.branch?.name ||
                "Not available"}
            </p>

          </div>


          <div className="dashboard-card">

            <h3>
              Semester
            </h3>

            <p>
              {student?.semester?.semesterNumber
                ? `Semester ${student.semester.semesterNumber}`
                : "Not available"}
            </p>

          </div>


          <div className="dashboard-card">

            <h3>
              Section
            </h3>

            <p>
              {student?.section?.name ||
                "Not available"}
            </p>

          </div>

        </section>


        {/* ================= TIMETABLE ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                My Timetable
              </h2>

              <p>
                Official timetable for your section
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/timetable")
              }
            >
              View Full Timetable
            </button>

          </div>


          {timetableLoading ? (

            <div className="empty-card">
              Loading timetable...
            </div>

          ) : !latestTimetable ? (

            <div className="empty-card">
              No timetable has been uploaded yet.
            </div>

          ) : (

            <div className="timetable-preview">

              <div className="timetable-info">

                <div>

                  <span>
                    Branch
                  </span>

                  <strong>
                    {student?.branch?.name ||
                      "N/A"}
                  </strong>

                </div>


                <div>

                  <span>
                    Semester
                  </span>

                  <strong>
                    {student?.semester?.semesterNumber
                      ? `Semester ${student.semester.semesterNumber}`
                      : "N/A"}
                  </strong>

                </div>


                <div>

                  <span>
                    Section
                  </span>

                  <strong>
                    {student?.section?.name ||
                      "N/A"}
                  </strong>

                </div>

              </div>


              {latestTimetable.fileUrl ? (

                <div className="timetable-file-box">

                  {latestTimetable.fileType
                    ?.toLowerCase()
                    .includes("pdf") ? (

                    <div className="timetable-pdf">

                      <div className="timetable-file-icon">
                        📄
                      </div>

                      <h3>
                        Official Timetable PDF
                      </h3>

                      <p>
                        Open the official weekly timetable.
                      </p>

                      <a
                        href={`http://localhost:8080${latestTimetable.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="timetable-view-button"
                      >
                        Open Timetable
                      </a>

                    </div>

                  ) : (

                    <img
                      src={`http://localhost:8080${latestTimetable.fileUrl}`}
                      alt="Official Timetable"
                      className="timetable-image"
                    />

                  )}

                </div>

              ) : (

                <div className="empty-card">
                  Timetable file is not available.
                </div>

              )}

            </div>

          )}

        </section>


        {/* ================= FEE ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                Semester Fee
              </h2>

              <p>
                Your current semester fee status
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/fees")
              }
            >
              View Details
            </button>

          </div>


          {feeLoading ? (

            <div className="empty-card">
              Loading fee details...
            </div>

          ) : !currentFee ? (

            <div className="empty-card">
              No fee record available.
            </div>

          ) : (

            <div className="fee-summary-grid">

              <div className="fee-card">

                <span>
                  Total Fee
                </span>

                <h3>
                  ₹{currentFee.totalAmount ?? 0}
                </h3>

              </div>


              <div className="fee-card">

                <span>
                  Paid
                </span>

                <h3>
                  ₹{currentFee.paidAmount ?? 0}
                </h3>

              </div>


              <div className="fee-card">

                <span>
                  Remaining
                </span>

                <h3>
                  ₹{currentFee.remainingAmount ?? 0}
                </h3>

              </div>


              <div className="fee-card">

                <span>
                  Status
                </span>

                <h3>
                  {currentFee.status ||
                    "Pending"}
                </h3>

                {currentFee.dueDate && (
                  <p>
                    Due: {currentFee.dueDate}
                  </p>
                )}

              </div>

            </div>

          )}

        </section>


        {/* ================= TODAY SCHEDULE ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                Today's Schedule
              </h2>

              <p>
                Classes scheduled for your section today
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/timetable")
              }
            >
              View Timetable
            </button>

          </div>


          {scheduleLoading ? (

            <div className="empty-card">
              Loading today's schedule...
            </div>

          ) : todaySchedule.length === 0 ? (

            <div className="empty-card">
              No classes scheduled for today.
            </div>

          ) : (

            <div className="schedule-list">

              {todaySchedule.map((entry) => (

                <div
                  className="schedule-card"
                  key={entry.id}
                >

                  <div className="schedule-time">

                    <strong>
                      {entry.startTime?.substring(
                        0,
                        5
                      )}
                    </strong>

                    <span>
                      {entry.endTime?.substring(
                        0,
                        5
                      )}
                    </span>

                  </div>


                  <div className="schedule-subject">

                    <h3>
                      {entry.subject?.name ||
                        "Subject"}
                    </h3>

                    <p>
                      {entry.subject?.code ||
                        "N/A"}
                    </p>

                  </div>


                  <div className="schedule-teacher">

                    <span>
                      Teacher
                    </span>

                    <strong>
                      {entry.teacher?.name ||
                        "Not assigned"}
                    </strong>

                  </div>


                  <div className="schedule-room">

                    <span>
                      Room
                    </span>

                    <strong>
                      {entry.classroom?.roomNumber ||
                        "Not assigned"}
                    </strong>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>


        {/* ================= SUBJECTS ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                My Subjects
              </h2>

              <p>
                Subjects for your current branch and semester
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/subjects")
              }
            >
              View All
            </button>

          </div>


          {subjectsLoading ? (

            <div className="empty-card">
              Loading subjects...
            </div>

          ) : subjects.length === 0 ? (

            <div className="empty-card">
              No subjects available yet.
            </div>

          ) : (

            <div className="subject-grid">

              {subjects
                .slice(0, 6)
                .map((subject) => (

                  <div
                    className="subject-card"
                    key={subject.id}
                  >

                    <div className="subject-code">
                      {subject.code}
                    </div>

                    <h3>
                      {subject.name}
                    </h3>

                    <p>
                      Credits:{" "}
                      {subject.credits ??
                        "N/A"}
                    </p>

                    {subject.teacher && (
                      <span>
                        {subject.teacher.name}
                      </span>
                    )}

                  </div>

                ))}

            </div>

          )}

        </section>


        {/* ================= NOTICES ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                Latest Notices
              </h2>

              <p>
                Important college announcements
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/notices")
              }
            >
              View All
            </button>

          </div>


          {noticesLoading ? (

            <div className="empty-card">
              Loading notices...
            </div>

          ) : notices.length === 0 ? (

            <div className="empty-card">
              No notices available.
            </div>

          ) : (

            <div className="notice-list">

              {notices
                .slice(0, 4)
                .map((notice) => (

                  <div
                    className="notice-card"
                    key={notice.id}
                  >

                    <div className="notice-icon">
                      📢
                    </div>


                    <div className="notice-content">

                      <h3>
                        {notice.title}
                      </h3>

                      <p>
                        {notice.description}
                      </p>

                      {notice.createdAt && (
                        <span>
                          {new Date(
                            notice.createdAt
                          ).toLocaleDateString()}
                        </span>
                      )}

                    </div>

                  </div>

                ))}

            </div>

          )}

        </section>


        {/* ================= EVENTS ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                Upcoming Events
              </h2>

              <p>
                Latest college events and activities
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/events")
              }
            >
              View All
            </button>

          </div>


          {eventsLoading ? (

            <div className="empty-card">
              Loading events...
            </div>

          ) : events.length === 0 ? (

            <div className="empty-card">
              No upcoming events available.
            </div>

          ) : (

            <div className="event-grid">

              {events
                .slice(0, 4)
                .map((event) => (

                  <div
                    className="event-card"
                    key={event.id}
                  >

                    <div className="event-date">

                      {event.eventDate
                        ? new Date(
                            event.eventDate
                          ).toLocaleDateString()
                        : "Date TBD"}

                    </div>


                    <div className="event-content">

                      <h3>
                        {event.title}
                      </h3>

                      <p>
                        {event.description}
                      </p>

                      {event.venue && (
                        <span>
                          📍 {event.venue}
                        </span>
                      )}

                    </div>

                  </div>

                ))}

            </div>

          )}

        </section>


        {/* ================= EXAM SCHEDULE ================= */}

        <section className="dashboard-section">

          <div className="section-heading">

            <div>

              <h2>
                Exam Schedule
              </h2>

              <p>
                Your semester examination schedule
              </p>

            </div>


            <button
              className="section-button"
              onClick={() =>
                navigate("/student/exams")
              }
            >
              View Schedule
            </button>

          </div>


          {examLoading ? (

            <div className="empty-card">
              Loading exam schedule...
            </div>

          ) : examSchedules.length === 0 ? (

            <div className="empty-card">
              No exam schedule available.
            </div>

          ) : (

            <div className="exam-list">

              {examSchedules
                .slice(0, 3)
                .map((exam) => (

                  <div
                    className="exam-card"
                    key={exam.id}
                  >

                    <div className="exam-icon">
                      📅
                    </div>


                    <div className="exam-info">

                      <h3>
                        {exam.examType ||
                          "Examination"}
                      </h3>

                      <p>
                        Semester{" "}
                        {exam.semester?.semesterNumber ||
                          student?.semester?.semesterNumber ||
                          "N/A"}
                      </p>

                      {exam.fileType && (
                        <span>
                          {exam.fileType.toUpperCase()}
                        </span>
                      )}

                    </div>


                    {exam.fileUrl && (
                      <a
                        href={`http://localhost:8080${exam.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="exam-view-button"
                      >
                        View
                      </a>
                    )}

                  </div>

                ))}

            </div>

          )}

        </section>


        {/* ================= QUICK MODULES ================= */}

        <section className="dashboard-grid">


          <div
            className="dashboard-card"
            onClick={() =>
              navigate("/student/teachers")
            }
          >

            <h3>
              Teachers
            </h3>

            <p>
              View faculty and teacher information.
            </p>

          </div>


          <div
            className="dashboard-card"
            onClick={() =>
              navigate("/student/classroom")
            }
          >

            <h3>
              Classroom
            </h3>

            <p>
              Check classroom and room information.
            </p>

          </div>


          <div
            className="dashboard-card"
            onClick={() =>
              navigate("/student/transport")
            }
          >

            <h3>
              Transport
            </h3>

            <p>
              View routes and pickup information.
            </p>

          </div>


          <div
            className="dashboard-card ai-card"
            onClick={() =>
              navigate("/student/ai")
            }
          >

            <h3>
              AI Assistant
            </h3>

            <p>
              Ask questions about your college.
            </p>

          </div>


        </section>


      </main>

    </div>
  );
}

export default StudentDashboard;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {

  const navigate = useNavigate();

  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    subjects: 0,
    classrooms: 0,
    sections: 0,
  });

  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);


  /* ================= FETCH DASHBOARD DATA ================= */

  useEffect(() => {
    fetchDashboardData();
  }, []);


  const fetchDashboardData = async () => {

    try {

      setLoading(true);

      const [
        studentsRes,
        teachersRes,
        subjectsRes,
        classroomsRes,
        sectionsRes,
        noticesRes,
        eventsRes,
      ] = await Promise.all([
        api.get("/students"),
        api.get("/teachers"),
        api.get("/subjects"),
        api.get("/classrooms"),
        api.get("/sections"),
        api.get("/notices/latest"),
        api.get("/events/upcoming"),
      ]);


      setStats({
        students: studentsRes.data?.length || 0,
        teachers: teachersRes.data?.length || 0,
        subjects: subjectsRes.data?.length || 0,
        classrooms: classroomsRes.data?.length || 0,
        sections: sectionsRes.data?.length || 0,
      });


      setNotices(noticesRes.data || []);
      setEvents(eventsRes.data || []);

    } catch (error) {

      console.error(
        "Dashboard data error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  /* ================= NAVIGATION ================= */

  // const goTo = (path) => {
  //   navigate(path);
  // };

  const goTo = (path) => {
  console.log("Navigating to:", path);
  navigate(path);
};


  /* ================= LOGOUT ================= */

  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login");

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

            <h2>College</h2>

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
            className="admin-nav-item active"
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


          {/* SCHEDULE */}

          <button
            className="admin-nav-item"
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
              goTo("/admin/exam-schedule")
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
  onClick={() => goTo("/admin/fees")}
>
  <span className="admin-nav-icon">💳</span>
  Fees Management
</button>


{/* TRANSPORT MANAGEMENT */}

<button
  className="admin-nav-item"
  onClick={() => goTo("/admin/transport")}
>
  <span className="admin-nav-icon">🚌</span>
  Transport Management
</button>

          {/* COMMUNICATION */}

          <p className="admin-nav-title">
            COMMUNICATION
          </p>


          {/* NOTICES */}

          <button
  className="admin-nav-item"
  onClick={() => goTo("/admin/notices")}
>
  <span className="admin-nav-icon">
    📢
  </span>
  Notices
</button>
          {/* EVENTS */}

         <button
  className="admin-nav-item"
  onClick={() => goTo("/admin/events")}
>
  <span className="admin-nav-icon">📅</span>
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
              Dashboard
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


        {/* ================= WELCOME ================= */}

        <section className="admin-welcome">

          <div>

            <p className="admin-small-label">
              COLLEGE MANAGEMENT SYSTEM
            </p>

            <h2>
              Welcome back, Administrator
            </h2>

            <p>
              Manage students, teachers, subjects,
              classrooms and academic information
              from one place.
            </p>

          </div>

        </section>


        {/* ================= STATISTICS ================= */}

        <section className="admin-stats-grid">


          {/* STUDENTS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              👨‍🎓
            </div>

            <div>

              <span>
                Total Students
              </span>

              <h3>
                {loading
                  ? "..."
                  : stats.students}
              </h3>

            </div>

          </div>


          {/* TEACHERS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              👨‍🏫
            </div>

            <div>

              <span>
                Total Teachers
              </span>

              <h3>
                {loading
                  ? "..."
                  : stats.teachers}
              </h3>

            </div>

          </div>


          {/* SUBJECTS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              📚
            </div>

            <div>

              <span>
                Total Subjects
              </span>

              <h3>
                {loading
                  ? "..."
                  : stats.subjects}
              </h3>

            </div>

          </div>


          {/* CLASSROOMS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              🏫
            </div>

            <div>

              <span>
                Classrooms
              </span>

              <h3>
                {loading
                  ? "..."
                  : stats.classrooms}
              </h3>

            </div>

          </div>


        </section>


        {/* ================= QUICK ACTIONS ================= */}

        <section className="admin-section">

          <div className="admin-section-heading">

            <div>

              <p className="admin-small-label">
                MANAGEMENT
              </p>

              <h2>
                Quick Actions
              </h2>

            </div>

          </div>


          <div className="admin-quick-grid">


            {/* STUDENTS */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/students")
              }
            >

              <div className="admin-quick-icon">
                👨‍🎓
              </div>

              <div>

                <h3>
                  Manage Students
                </h3>

                <p>
                  Add, edit and manage students
                </p>

              </div>

            </button>


            {/* TEACHERS */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/teachers")
              }
            >

              <div className="admin-quick-icon">
                👨‍🏫
              </div>

              <div>

                <h3>
                  Manage Teachers
                </h3>

                <p>
                  Manage faculty information
                </p>

              </div>

            </button>


            {/* SUBJECTS */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/subjects")
              }
            >

              <div className="admin-quick-icon">
                📚
              </div>

              <div>

                <h3>
                  Manage Subjects
                </h3>

                <p>
                  Manage academic subjects
                </p>

              </div>

            </button>


            {/* CLASSROOM */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/classrooms")
              }
            >

              <div className="admin-quick-icon">
                🏫
              </div>

              <div>

                <h3>
                  Manage Classrooms
                </h3>

                <p>
                  Manage college classrooms
                </p>

              </div>

            </button>


            {/* TIMETABLE */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/timetable")
              }
            >

              <div className="admin-quick-icon">
                🗓️
              </div>

              <div>

                <h3>
                  Manage Timetable
                </h3>

                <p>
                  Upload section-wise timetable
                </p>

              </div>

            </button>


            {/* SCHEDULE */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/schedule")
              }
            >

              <div className="admin-quick-icon">
                🕐
              </div>

              <div>

                <h3>
                  Manage Schedule
                </h3>

                <p>
                  Add and manage daily class schedules
                </p>

              </div>

            </button>


            {/* EXAM SCHEDULE */}

            <button
              className="admin-quick-card"
              onClick={() =>
                goTo("/admin/exam-schedule")
              }
            >

              <div className="admin-quick-icon">
                📝
              </div>

              <div>

                <h3>
                  Exam Schedule
                </h3>

                <p>
                  Manage examination schedules
                </p>

              </div>

            </button>


          </div>

        </section>


        {/* ================= LOWER CONTENT ================= */}

        <section className="admin-bottom-grid">


          {/* NOTICES */}

          <div className="admin-panel">

            <div className="admin-panel-header">

              <div>

                <p className="admin-small-label">
                  COMMUNICATION
                </p>

                <h2>
                  Recent Notices
                </h2>

              </div>

             <button onClick={() => goTo("/admin/notices")}>
  View All
</button>

            </div>


            {notices.length === 0 ? (

              <div className="admin-empty">
                No recent notices available.
              </div>

            ) : (

              <div className="admin-list">

                {notices.slice(0, 5).map((notice) => (

                  <div
                    className="admin-list-item"
                    key={notice.id}
                  >

                    <div className="admin-list-icon">
                      📢
                    </div>

                    <div>

                      <h3>
                        {notice.title}
                      </h3>

                      <p>
                        {notice.description ||
                          notice.message ||
                          ""}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>


          {/* EVENTS */}

          <div className="admin-panel">

            <div className="admin-panel-header">

              <div>

                <p className="admin-small-label">
                  COLLEGE ACTIVITIES
                </p>

                <h2>
                  Upcoming Events
                </h2>

              </div>

              <button onClick={() => goTo("/admin/events")}>
  View All
</button>

            </div>


            {events.length === 0 ? (

              <div className="admin-empty">
                No upcoming events available.
              </div>

            ) : (

              <div className="admin-list">

                {events.slice(0, 5).map((event) => (

                  <div
                    className="admin-list-item"
                    key={event.id}
                  >

                    <div className="admin-list-icon">
                      📅
                    </div>

                    <div>

                      <h3>
                        {event.title}
                      </h3>

                      <p>
                        {event.description ||
                          event.date ||
                          ""}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>


        </section>


      </main>

    </div>

  );
}

export default AdminDashboard;
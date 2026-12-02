import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Teachers.css";

function Teachers() {
  const navigate = useNavigate();

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teachers");

      setTeachers(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error("Teachers error:", err);
      setError("Unable to load teacher information.");
      setTeachers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="teachers-page">

      {/* ================= HEADER ================= */}

      <header className="teachers-header">

        <div className="teachers-header-left">

          <button
            className="back-button"
            onClick={() => navigate("/student")}
          >
            ←
          </button>

          <div>
            <h1>Teachers</h1>
            <p>Faculty and teacher information</p>
          </div>

        </div>

        <button
          className="profile-button"
          onClick={() => navigate("/student/profile")}
        >
          👤 Profile
        </button>

      </header>


      {/* ================= MAIN ================= */}

      <main className="teachers-content">

        <div className="teachers-title-row">

          <div>
            <h2>Faculty Directory</h2>
            <p>
              View faculty members and their contact information
            </p>
          </div>

          <div className="teacher-count">
            {teachers.length}{" "}
            {teachers.length === 1 ? "Teacher" : "Teachers"}
          </div>

        </div>


        {/* ================= LOADING ================= */}

        {loading && (
          <div className="teachers-message">

            <div className="loading-spinner"></div>

            <h3>Loading Teachers...</h3>

            <p>
              Please wait while we fetch faculty information.
            </p>

          </div>
        )}


        {/* ================= ERROR ================= */}

        {!loading && error && (
          <div className="teachers-message error-message">

            <div className="message-icon">
              ⚠️
            </div>

            <h3>Unable to Load Teachers</h3>

            <p>{error}</p>

            <button
              className="retry-button"
              onClick={fetchTeachers}
            >
              Try Again
            </button>

          </div>
        )}


        {/* ================= EMPTY ================= */}

        {!loading &&
          !error &&
          teachers.length === 0 && (
            <div className="teachers-message">

              <div className="message-icon">
                👨‍🏫
              </div>

              <h3>No Teachers Available</h3>

              <p>
                Teacher information has not been added yet.
              </p>

            </div>
          )}


        {/* ================= TEACHER CARDS ================= */}

        {!loading &&
          !error &&
          teachers.length > 0 && (

            <div className="teachers-grid">

              {teachers.map((teacher) => (

                <div
                  className="teacher-card"
                  key={teacher.id}
                >

                  {/* PROFILE */}

                  <div className="teacher-card-header">

                    <div className="teacher-avatar">
                      {teacher.name
                        ? teacher.name.charAt(0).toUpperCase()
                        : "T"}
                    </div>

                    <div className="teacher-main-info">

                      <h3>
                        {teacher.name || "Teacher"}
                      </h3>

                      <span>
                        {teacher.designation || "Faculty"}
                      </span>

                    </div>

                  </div>


                  {/* DETAILS */}

                  <div className="teacher-details">

                    {/* Employee ID */}

                    <div className="teacher-detail">

                      <span className="detail-icon">
                        🪪
                      </span>

                      <div>
                        <small>Employee ID</small>

                        <strong>
                          {teacher.employeeId || "N/A"}
                        </strong>
                      </div>

                    </div>


                    {/* Department */}

                    <div className="teacher-detail">

                      <span className="detail-icon">
                        🏢
                      </span>

                      <div>
                        <small>Department</small>

                        <strong>
                          {teacher.department?.name || "N/A"}
                        </strong>
                      </div>

                    </div>


                    {/* Sitting Place */}

                    <div className="teacher-detail">

                      <span className="detail-icon">
                        📍
                      </span>

                      <div>
                        <small>Sitting Place</small>

                        <strong>
                          {teacher.sittingPlace || "Not assigned"}
                        </strong>
                      </div>

                    </div>


                    {/* Email */}

                    <div className="teacher-detail">

                      <span className="detail-icon">
                        ✉️
                      </span>

                      <div>
                        <small>Email</small>

                        <strong>
                          {teacher.email || "N/A"}
                        </strong>
                      </div>

                    </div>


                    {/* Phone */}

                    <div className="teacher-detail">

                      <span className="detail-icon">
                        📱
                      </span>

                      <div>
                        <small>Phone</small>

                        <strong>
                          {teacher.phone || "Not provided"}
                        </strong>
                      </div>

                    </div>

                  </div>

                </div>

              ))}

            </div>
          )}

      </main>


      {/* ================= FOOTER ================= */}

      <footer className="teachers-footer">

        <p>
          © 2026 College Management System
        </p>

        <button
          onClick={() => navigate("/student")}
        >
          Back to Dashboard
        </button>

      </footer>

    </div>
  );
}

export default Teachers;
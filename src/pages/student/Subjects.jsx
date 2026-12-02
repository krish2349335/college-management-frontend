import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Subject.css";
import api from "../../services/api";

function Subjects() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadStudentAndSubjects();
  }, []);

  const loadStudentAndSubjects = async () => {
    try {
      setLoading(true);
      setError("");

      // Get logged-in student's profile
      const studentResponse = await api.get("/students/me");
      const studentData = studentResponse.data;

      setStudent(studentData);

      // Student's branch + semester automatically used
      if (!studentData.branch?.id || !studentData.semester?.id) {
        setSubjects([]);
        setError("Branch or semester information is not available.");
        return;
      }

      const subjectResponse = await api.get(
        `/subjects/branch/${studentData.branch.id}/semester/${studentData.semester.id}`
      );

      setSubjects(
        Array.isArray(subjectResponse.data)
          ? subjectResponse.data
          : []
      );

    } catch (err) {
      console.error("Subjects error:", err);
      setError("Unable to load subjects.");
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTeacher = (teacher) => {
    if (!teacher) {
      return "Teacher not assigned";
    }

    return teacher.name || "Teacher not assigned";
  };

  if (loading) {
    return (
      <div className="subjects-page">
        <div className="subjects-loading">
          <div className="loading-spinner"></div>
          <h2>Loading Subjects...</h2>
          <p>Please wait while we fetch your subjects.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="subjects-page">

      {/* ================= HEADER ================= */}

      <header className="subjects-header">

        <div className="subjects-header-left">

          <button
            className="back-button"
            onClick={() => navigate("/student")}
          >
            ←
          </button>

          <div>
            <h1>My Subjects</h1>
            <p>
              Subjects assigned to your current semester
            </p>
          </div>

        </div>

        <button
          className="profile-button"
          onClick={() => navigate("/student/profile")}
        >
          👤 Profile
        </button>

      </header>


      {/* ================= STUDENT INFO ================= */}

      <section className="subject-info-card">

        <div className="info-item">
          <span>Student</span>
          <strong>
            {student?.name || "Student"}
          </strong>
        </div>

        <div className="info-item">
          <span>Branch</span>
          <strong>
            {student?.branch?.name || "N/A"}
          </strong>
        </div>

        <div className="info-item">
          <span>Semester</span>
          <strong>
            {student?.semester?.semesterNumber
              ? `Semester ${student.semester.semesterNumber}`
              : "N/A"}
          </strong>
        </div>

        <div className="info-item">
          <span>Section</span>
          <strong>
            {student?.section?.name || "N/A"}
          </strong>
        </div>

      </section>


      {/* ================= CONTENT ================= */}

      <main className="subjects-content">

        <div className="subjects-title-row">

          <div>
            <h2>Semester Subjects</h2>
            <p>
              {subjects.length} subject
              {subjects.length !== 1 ? "s" : ""} available
            </p>
          </div>

        </div>


        {/* ERROR */}

        {error && (
          <div className="subjects-message error-message">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}


        {/* EMPTY */}

        {!error && subjects.length === 0 && (
          <div className="subjects-message">
            <div className="empty-icon">📚</div>

            <h3>No Subjects Available</h3>

            <p>
              No subjects have been assigned to your
              branch and semester yet.
            </p>
          </div>
        )}


        {/* SUBJECT CARDS */}

        {subjects.length > 0 && (
          <div className="subjects-grid">

            {subjects.map((subject, index) => (

              <div
                className="subject-detail-card"
                key={subject.id}
              >

                <div className="subject-card-top">

                  <div className="subject-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <span className="subject-code">
                    {subject.code || "N/A"}
                  </span>

                </div>


                <div className="subject-card-body">

                  <h3>
                    {subject.name || "Unnamed Subject"}
                  </h3>

                  <div className="subject-details">

                    <div className="detail-row">

                      <span className="detail-icon">
                        👨‍🏫
                      </span>

                      <div>
                        <small>Faculty</small>
                        <strong>
                          {formatTeacher(subject.teacher)}
                        </strong>
                      </div>

                    </div>


                    <div className="detail-row">

                      <span className="detail-icon">
                        🎓
                      </span>

                      <div>
                        <small>Credits</small>
                        <strong>
                          {subject.credits ?? "N/A"}
                        </strong>
                      </div>

                    </div>

                  </div>

                </div>

              </div>

            ))}

          </div>
        )}

      </main>


      {/* ================= FOOTER ================= */}

      <footer className="subjects-footer">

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

export default Subjects;
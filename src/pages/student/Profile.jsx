import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/students/me");
        setStudent(response.data);
      } catch (err) {
        console.error("Profile error:", err);
        setError("Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="profile-loading">
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="profile-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">

      {/* ================= HEADER ================= */}

      <div className="profile-page-header">

        <div>
          <h1>My Profile</h1>
          <p>View your personal and academic information</p>
        </div>

        <button
          className="profile-back-btn"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>

      </div>


      {/* ================= MAIN CARD ================= */}

      <div className="profile-main-card">

        {/* ================= PROFILE TOP ================= */}

        <div className="profile-top">

          <div className="profile-photo-large">

            {student.profilePhotoUrl ? (
              <img
                src={`http://localhost:8080${student.profilePhotoUrl}`}
                alt="Student Profile"
              />
            ) : (
              <span>
                {student.name
                  ? student.name.charAt(0).toUpperCase()
                  : "S"}
              </span>
            )}

          </div>


          <div className="profile-top-info">

            <h2>
              {student.name || "Student"}
            </h2>

            <p>
              Enrollment No: {student.enrollmentNo || "—"}
            </p>

          </div>

        </div>


        {/* ================= CONTENT ================= */}

        <div className="profile-content">


          {/* ================= PERSONAL INFORMATION ================= */}

          <div className="profile-section">

            <div className="profile-section-title">
              <h3>Personal Information</h3>
            </div>

            <div className="profile-info-grid">

              <div className="profile-info-item">
                <span>Full Name</span>
                <strong>
                  {student.name || "—"}
                </strong>
              </div>


              <div className="profile-info-item">
                <span>Enrollment Number</span>
                <strong>
                  {student.enrollmentNo || "—"}
                </strong>
              </div>


              <div className="profile-info-item">
                <span>Email</span>
                <strong>
                  {student.email || "—"}
                </strong>
              </div>


              <div className="profile-info-item">
                <span>Phone</span>
                <strong>
                  {student.phone || "Not provided"}
                </strong>
              </div>

            </div>

          </div>


          {/* ================= ACADEMIC INFORMATION ================= */}

          <div className="profile-section">

            <div className="profile-section-title">
              <h3>Academic Information</h3>
            </div>

            <div className="profile-info-grid">


              <div className="profile-info-item academic-highlight">
                <span>Branch</span>
                <strong>
                  {student.branch?.name || "—"}
                </strong>
              </div>


              <div className="profile-info-item academic-highlight">
                <span>Semester</span>
                <strong>
                  {student.semester
                    ? `Semester ${student.semester.semesterNumber}`
                    : "—"}
                </strong>
              </div>


              <div className="profile-info-item academic-highlight">
                <span>Section</span>
                <strong>
                  {student.section?.name
                    ? `Section ${student.section.name}`
                    : "—"}
                </strong>
              </div>


              <div className="profile-info-item academic-highlight">
                <span>Username</span>
                <strong>
                  {student.user?.username || "—"}
                </strong>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;
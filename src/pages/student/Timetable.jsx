import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Timetable.css";

function Timetable() {
  const navigate = useNavigate();

  const [timetable, setTimetable] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [student, setStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTimetable = async () => {
      try {
        const studentResponse = await api.get("/students/me");
        const studentData = studentResponse.data;

        setStudent(studentData);

        const timetableResponse = await api.get("/timetables/me");
        setTimetable(timetableResponse.data || []);

        const scheduleResponse = await api.get(
          `/schedule-entries/section/${studentData.section.id}`
        );

        setSchedule(scheduleResponse.data || []);

      } catch (err) {
        console.error("Timetable error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load timetable."
        );
      } finally {
        setLoading(false);
      }
    };

    loadTimetable();
  }, []);

  if (loading) {
    return (
      <div className="timetable-loading">
        <p>Loading timetable...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="timetable-page">
        <div className="timetable-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="timetable-page">

      {/* Header */}

      <div className="timetable-header">

        <div>
          <h1>My Timetable</h1>

          <p>
            {student?.branch?.name || "Branch"}{" "}
            •{" "}
            {student?.semester
              ? `Semester ${student.semester.semesterNumber}`
              : ""}{" "}
            •{" "}
            {student?.section?.name
              ? `Section ${student.section.name}`
              : ""}
          </p>
        </div>

        <button
          className="timetable-back-btn"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>

      </div>


      {/* Main Card */}

      <div className="timetable-card">

        {/* Weekly Schedule */}

        <div className="timetable-section">

          <div className="timetable-section-title">
            <h3>Weekly Schedule</h3>
          </div>

          {schedule.length === 0 ? (

            <div className="timetable-empty">

              <div className="timetable-empty-icon">
                📅
              </div>

              <h4>
                No Schedule Available
              </h4>

              <p>
                Your class schedule has not been
                uploaded yet.
              </p>

            </div>

          ) : (

            <div className="timetable-table-wrapper">

              <table className="timetable-table">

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

                  </tr>

                </thead>

                <tbody>

                  {schedule.map((entry) => (

                    <tr key={entry.id}>

                      <td>
                        <span className="day-badge">
                          {entry.day}
                        </span>
                      </td>

                      <td className="timetable-time">
                        {entry.startTime} -{" "}
                        {entry.endTime}
                      </td>

                      <td className="timetable-subject">
                        {entry.subject?.name || "—"}
                      </td>

                      <td>
                        {entry.teacher?.name || "—"}
                      </td>

                      <td>

                        {entry.classroom?.roomNumber ? (
                          <span className="room-badge">
                            {entry.classroom.roomNumber}
                          </span>
                        ) : (
                          "—"
                        )}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>


        {/* Official Timetable */}

        <div className="timetable-section">

          <div className="timetable-section-title">
            <h3>Official Timetable</h3>
          </div>


          {timetable.length === 0 ? (

            <div className="timetable-empty">

              <div className="timetable-empty-icon">
                📄
              </div>

              <h4>
                Official Timetable Not Available
              </h4>

              <p>
                The official weekly timetable has
                not been uploaded yet.
              </p>

            </div>

          ) : (

            timetable.map((item) => {

              const fileUrl =
                `http://localhost:8080${item.fileUrl}`;

              const isImage =
                item.fileType?.startsWith("image");

              return (

                <div
                  className="official-timetable"
                  key={item.id}
                >

                  {isImage ? (

                    <img
                      src={fileUrl}
                      alt="Official Timetable"
                    />

                  ) : (

                    <div className="timetable-file">

                      <div className="timetable-file-info">

                        <div className="timetable-file-icon">
                          📄
                        </div>

                        <div>

                          <strong>
                            Official Timetable
                          </strong>

                          <span>
                            {item.fileType || "Document"}
                          </span>

                        </div>

                      </div>

                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="timetable-view-btn"
                      >
                        View Timetable
                      </a>

                    </div>

                  )}

                </div>

              );

            })

          )}

        </div>

      </div>

    </div>
  );
}

export default Timetable;
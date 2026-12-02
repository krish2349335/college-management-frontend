import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Classroom.css";

function Classroom() {
  const navigate = useNavigate();

  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      setLoading(true);

      const response = await api.get("/classrooms");

      setClassrooms(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching classrooms:", err);
      setError("Unable to load classroom information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="classroom-page">

      <div className="classroom-header">
        <div>
          <p className="classroom-label">STUDENT PORTAL</p>
          <h1>Classrooms</h1>
          <p className="classroom-subtitle">
            View classroom locations and room information.
          </p>
        </div>

        <button
          className="back-button"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>
      </div>

      {loading && (
        <div className="classroom-message">
          Loading classrooms...
        </div>
      )}

      {!loading && error && (
        <div className="classroom-error">
          {error}
        </div>
      )}

      {!loading && !error && classrooms.length === 0 && (
        <div className="empty-classroom">
          <h2>No Classrooms Available</h2>
          <p>
            Classroom information has not been added by the administration yet.
          </p>
        </div>
      )}

      {!loading && !error && classrooms.length > 0 && (
        <div className="classroom-grid">
          {classrooms.map((room) => (
            <div className="classroom-card" key={room.id}>

              <div className="room-card-top">
                <div className="room-icon">
                  🏫
                </div>

                <div>
                  <span className="room-label">ROOM</span>
                  <h2>{room.roomNumber}</h2>
                </div>
              </div>

              <div className="room-details">

                <div className="room-detail-row">
                  <span>Block</span>
                  <strong>{room.block || "Not assigned"}</strong>
                </div>

                <div className="room-detail-row">
                  <span>Floor</span>
                  <strong>{room.floor || "Not assigned"}</strong>
                </div>

                <div className="room-detail-row">
                  <span>Room Type</span>
                  <strong>{room.roomType || "Classroom"}</strong>
                </div>

                <div className="room-detail-row">
                  <span>Capacity</span>
                  <strong>
                    {room.capacity
                      ? `${room.capacity} Students`
                      : "Not specified"}
                  </strong>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default Classroom;
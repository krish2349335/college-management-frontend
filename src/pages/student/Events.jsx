import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Events.css";

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/events/upcoming");

      setEvents(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching events:", err);
      setError("Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (url) => {
    if (!url) {
      return "";
    }

    if (url.startsWith("http")) {
      return url;
    }

    return `http://localhost:8080${url}`;
  };

  const formatDate = (date) => {
    if (!date) {
      return "Date not available";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) {
      return "";
    }

    return time.substring(0, 5);
  };

  return (
    <div className="events-page">

      {/* Header */}
      <div className="events-header">
        <div>
          <p className="events-label">STUDENT PORTAL</p>

          <h1>Events</h1>

          <p className="events-subtitle">
            Discover upcoming college events and activities.
          </p>
        </div>

        <button
          className="events-back-button"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="events-message">
          Loading events...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="events-error">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && events.length === 0 && (
        <div className="events-empty">
          <div className="events-empty-icon">🎉</div>

          <h2>No Upcoming Events</h2>

          <p>
            There are no upcoming college events available at the moment.
          </p>
        </div>
      )}

      {/* Events */}
      {!loading && !error && events.length > 0 && (
        <div className="events-grid">

          {events.map((event) => (
            <div className="event-card" key={event.id}>

              {/* Event Image */}
              {event.imageUrl ? (
                <img
                  src={getImageUrl(event.imageUrl)}
                  alt={event.title || "College Event"}
                  className="event-image"
                />
              ) : (
                <div className="event-image-placeholder">
                  🎉
                </div>
              )}

              {/* Event Content */}
              <div className="event-content">

                <div className="event-date">
                  📅 {formatDate(event.eventDate)}
                </div>

                <h2>
                  {event.title || "College Event"}
                </h2>

                <p className="event-description">
                  {event.description || "No description available."}
                </p>

                <div className="event-details">

                  {event.startTime && (
                    <div className="event-detail">
                      <span>Time</span>
                      <strong>
                        {formatTime(event.startTime)}
                        {event.endTime &&
                          ` - ${formatTime(event.endTime)}`}
                      </strong>
                    </div>
                  )}

                  {event.venue && (
                    <div className="event-detail">
                      <span>Venue</span>
                      <strong>{event.venue}</strong>
                    </div>
                  )}

                </div>

                {event.registrationUrl && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="event-register-button"
                  >
                    Register / More Details ↗
                  </a>
                )}

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Events;
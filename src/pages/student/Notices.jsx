import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Notices.css";

function Notices() {
  const navigate = useNavigate();

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);

      const response = await api.get("/notices/latest");

      setNotices(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching notices:", err);
      setError("Unable to load notices.");
    } finally {
      setLoading(false);
    }
  };

  const getAttachmentUrl = (url) => {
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

  return (
    <div className="notices-page">

      {/* Header */}
      <div className="notices-header">
        <div>
          <p className="notices-label">STUDENT PORTAL</p>

          <h1>Notices</h1>

          <p className="notices-subtitle">
            Stay updated with the latest college announcements.
          </p>
        </div>

        <button
          className="notices-back-button"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="notices-message">
          Loading notices...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="notices-error">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && notices.length === 0 && (
        <div className="notices-empty">
          <div className="notices-empty-icon">📢</div>

          <h2>No Notices Available</h2>

          <p>
            There are no college notices available at the moment.
          </p>
        </div>
      )}

      {/* Notices */}
      {!loading && !error && notices.length > 0 && (
        <div className="notices-list">

          {notices.map((notice) => (
            <div className="notice-card" key={notice.id}>

              <div className="notice-card-top">

                <div className="notice-icon">
                  📢
                </div>

                <div className="notice-heading">
                  <h2>
                    {notice.title || "College Notice"}
                  </h2>

                  <span>
                    {formatDate(notice.createdAt)}
                  </span>
                </div>

              </div>

              <div className="notice-description">
                {notice.description || "No description available."}
              </div>

              {notice.attachmentUrl && (
                <div className="notice-attachment">

                  <a
                    href={getAttachmentUrl(notice.attachmentUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="notice-attachment-button"
                  >
                    📎 View Attachment
                  </a>

                </div>
              )}

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Notices;
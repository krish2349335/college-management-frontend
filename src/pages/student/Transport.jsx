import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Transport.css";

function Transport() {
  const navigate = useNavigate();

  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTransport();
  }, []);

  const fetchTransport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/transports");

      setTransports(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching transport:", err);
      setError("Unable to load transport information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transport-page">

      {/* Header */}
      <div className="transport-header">
        <div>
          <p className="transport-label">STUDENT PORTAL</p>

          <h1>Transport</h1>

          <p className="transport-subtitle">
            View college transportation routes and vehicle information.
          </p>
        </div>

        <button
          className="transport-back-button"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="transport-message">
          Loading transport information...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="transport-error">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && transports.length === 0 && (
        <div className="transport-empty">
          <div className="transport-empty-icon">🚌</div>

          <h2>No Transport Information Available</h2>

          <p>
            Transportation details have not been added by the administration
            yet.
          </p>
        </div>
      )}

      {/* Transport Cards */}
      {!loading && !error && transports.length > 0 && (
        <div className="transport-grid">

          {transports.map((transport) => (
            <div
              className="transport-card"
              key={transport.id}
            >

              {/* Card Header */}
              <div className="transport-card-header">

                <div className="transport-icon">
                  🚌
                </div>

                <div>
                  <span className="transport-card-label">
                    VEHICLE
                  </span>

                  <h2>
                    {transport.vehicleNumber || "Not assigned"}
                  </h2>
                </div>

              </div>

              {/* Route */}
              <div className="route-section">
                <span>Route</span>

                <strong>
                  {transport.routeName || "Not assigned"}
                </strong>
              </div>

              {/* Details */}
              <div className="transport-details">

                <div className="transport-detail">
                  <span>Vehicle Type</span>

                  <strong>
                    {transport.vehicleType || "Not specified"}
                  </strong>
                </div>

                <div className="transport-detail">
                  <span>Capacity</span>

                  <strong>
                    {transport.capacity
                      ? `${transport.capacity} Students`
                      : "Not specified"}
                  </strong>
                </div>

                <div className="transport-detail">
                  <span>Driver</span>

                  <strong>
                    {transport.driverName || "Not assigned"}
                  </strong>
                </div>

                <div className="transport-detail">
                  <span>Driver Phone</span>

                  <strong>
                    {transport.driverPhone || "Not available"}
                  </strong>
                </div>

                <div className="transport-detail">
                  <span>Pickup Point</span>

                  <strong>
                    {transport.pickupPoint || "Not assigned"}
                  </strong>
                </div>

                <div className="transport-detail">
                  <span>Pickup Time</span>

                  <strong>
                    {transport.pickupTime || "Not specified"}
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

export default Transport;
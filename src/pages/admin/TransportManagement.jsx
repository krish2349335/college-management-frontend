import { useEffect, useState } from "react";
import api from "../../services/api";
import "./TransportManagement.css";

function TransportManagement() {
  const initialForm = {
    vehicleNumber: "",
    routeName: "",
    vehicleType: "BUS",
    capacity: "",
    driverName: "",
    driverPhone: "",
    pickupPoint: "",
    pickupTime: "",
  };

  const [transports, setTransports] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchTransports();
  }, []);

  const fetchTransports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/transports");
      setTransports(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Transport fetch error:", err);
      setError("Unable to load transports. Please check the backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.vehicleNumber.trim() || !form.routeName.trim()) {
      setError("Vehicle number and route name are required.");
      return;
    }

    const payload = {
      vehicleNumber: form.vehicleNumber.trim(),
      routeName: form.routeName.trim(),
      vehicleType: form.vehicleType,
      capacity: form.capacity ? Number(form.capacity) : null,
      driverName: form.driverName.trim(),
      driverPhone: form.driverPhone.trim(),
      pickupPoint: form.pickupPoint.trim(),
      pickupTime: form.pickupTime,
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await api.put(`/transports/${editingId}`, payload);
        setSuccess("Transport updated successfully!");
      } else {
        await api.post("/transports", payload);
        setSuccess("Transport added successfully!");
      }

      resetForm();
      await fetchTransports();
    } catch (err) {
      console.error("Transport save error:", err);

      if (err.response?.status === 409) {
        setError("This vehicle number already exists.");
      } else if (err.response?.status === 400) {
        setError(
          "Invalid details. Check the vehicle number, route and capacity."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to save transport. Please try again."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (transport) => {
    setEditingId(transport.id);

    setForm({
      vehicleNumber: transport.vehicleNumber || "",
      routeName: transport.routeName || "",
      vehicleType: transport.vehicleType || "BUS",
      capacity: transport.capacity ?? "",
      driverName: transport.driverName || "",
      driverPhone: transport.driverPhone || "",
      pickupPoint: transport.pickupPoint || "",
      pickupTime: transport.pickupTime || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (transport) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete vehicle ${transport.vehicleNumber}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/transports/${transport.id}`);

      setSuccess("Transport deleted successfully!");

      if (editingId === transport.id) {
        resetForm();
      }

      await fetchTransports();
    } catch (err) {
      console.error("Transport delete error:", err);
      setError("Unable to delete transport. Please try again.");
    }
  };

  const filteredTransports = transports.filter((transport) => {
    const query = search.trim().toLowerCase();

    return (
      (transport.vehicleNumber || "").toLowerCase().includes(query) ||
      (transport.routeName || "").toLowerCase().includes(query) ||
      (transport.driverName || "").toLowerCase().includes(query) ||
      (transport.pickupPoint || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="transport-management">
      <header className="transport-header">
        <div>
          <p className="transport-eyebrow">COLLEGE MANAGEMENT SYSTEM</p>
          <h1>Transport Management</h1>
          <p className="transport-subtitle">
            Manage college vehicles, routes and driver information.
          </p>
        </div>

        <button
          type="button"
          className="transport-refresh-button"
          onClick={fetchTransports}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </header>

      <section className="transport-stats">
        <div className="transport-stat-card">
          <span className="transport-stat-icon">🚌</span>
          <div>
            <p>Total Vehicles</p>
            <h2>{transports.length}</h2>
          </div>
        </div>

        <div className="transport-stat-card">
          <span className="transport-stat-icon">👨‍✈️</span>
          <div>
            <p>Drivers Listed</p>
            <h2>
              {
                new Set(
                  transports
                    .map((item) => item.driverName?.trim())
                    .filter(Boolean)
                ).size
              }
            </h2>
          </div>
        </div>

        <div className="transport-stat-card">
          <span className="transport-stat-icon">💺</span>
          <div>
            <p>Total Capacity</p>
            <h2>
              {transports.reduce(
                (total, item) => total + (Number(item.capacity) || 0),
                0
              )}
            </h2>
          </div>
        </div>
      </section>

      {error && (
        <div className="transport-alert transport-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="transport-alert transport-alert-success">
          {success}
        </div>
      )}

      <section className="transport-form-card">
        <div className="transport-section-heading">
          <div>
            <h2>{editingId !== null ? "Edit Vehicle" : "Add New Vehicle"}</h2>
            <p>
              {editingId !== null
                ? "Update the vehicle information below."
                : "Enter the vehicle, route and driver details."}
            </p>
          </div>

          {editingId !== null && (
            <button
              type="button"
              className="transport-cancel-button"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="transport-form-grid">
            <label>
              Vehicle Number *
              <input
                name="vehicleNumber"
                value={form.vehicleNumber}
                onChange={handleChange}
                placeholder="e.g. RJ14-AB-1234"
                required
                maxLength={30}
              />
            </label>

            <label>
              Route Name *
              <input
                name="routeName"
                value={form.routeName}
                onChange={handleChange}
                placeholder="e.g. Jaipur City Route"
                required
                maxLength={100}
              />
            </label>

            <label>
              Vehicle Type
              <select
                name="vehicleType"
                value={form.vehicleType}
                onChange={handleChange}
              >
                <option value="BUS">Bus</option>
                <option value="VAN">Van</option>
                <option value="MINI_BUS">Mini Bus</option>
                <option value="OTHER">Other</option>
              </select>
            </label>

            <label>
              Total Capacity
              <input
                type="number"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="e.g. 50"
                min="1"
                max="200"
              />
            </label>

            <label>
              Driver Name
              <input
                name="driverName"
                value={form.driverName}
                onChange={handleChange}
                placeholder="Enter driver name"
                maxLength={100}
              />
            </label>

            <label>
              Driver Phone
              <input
                type="tel"
                name="driverPhone"
                value={form.driverPhone}
                onChange={handleChange}
                placeholder="Enter driver phone"
                maxLength={20}
              />
            </label>

            <label>
              Pickup Point
              <input
                name="pickupPoint"
                value={form.pickupPoint}
                onChange={handleChange}
                placeholder="e.g. Ajmer Road"
                maxLength={150}
              />
            </label>

            <label>
              Pickup Time
              <input
                type="text"
                name="pickupTime"
                value={form.pickupTime}
                onChange={handleChange}
                placeholder="e.g. 08:00 AM"
                maxLength={20}
              />
            </label>
          </div>

          <div className="transport-form-actions">
            <button
              type="submit"
              className="transport-primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                ? "Update Vehicle"
                : "+ Add Vehicle"}
            </button>

            <button
              type="button"
              className="transport-reset-button"
              onClick={resetForm}
            >
              Clear Form
            </button>
          </div>
        </form>
      </section>

      <section className="transport-table-card">
        <div className="transport-section-heading transport-table-heading">
          <div>
            <h2>All Vehicles</h2>
            <p>
              {filteredTransports.length} vehicle(s) found
            </p>
          </div>

          <input
            className="transport-search"
            type="search"
            placeholder="Search vehicle, route, driver..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="transport-table-message">
            Loading vehicles...
          </div>
        ) : filteredTransports.length === 0 ? (
          <div className="transport-empty">
            <div>🚌</div>
            <h3>No Vehicles Found</h3>
            <p>
              {search
                ? "Try another search term."
                : "Add your first college vehicle using the form above."}
            </p>
          </div>
        ) : (
          <div className="transport-table-wrapper">
            <table className="transport-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Route</th>
                  <th>Driver</th>
                  <th>Pickup Details</th>
                  <th>Capacity</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransports.map((transport) => (
                  <tr key={transport.id}>
                    <td>
                      <strong>{transport.vehicleNumber}</strong>
                      <span className="transport-vehicle-type">
                        {transport.vehicleType || "Vehicle"}
                      </span>
                    </td>

                    <td>{transport.routeName || "—"}</td>

                    <td>
                      <strong>{transport.driverName || "—"}</strong>
                      <span className="transport-secondary-text">
                        {transport.driverPhone || ""}
                      </span>
                    </td>

                    <td>
                      <strong>{transport.pickupPoint || "—"}</strong>
                      <span className="transport-secondary-text">
                        {transport.pickupTime || ""}
                      </span>
                    </td>

                    <td>{transport.capacity ?? "—"} seats</td>

                    <td>
                      <div className="transport-row-actions">
                        <button
                          type="button"
                          className="transport-edit-button"
                          onClick={() => handleEdit(transport)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="transport-delete-button"
                          onClick={() => handleDelete(transport)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default TransportManagement;
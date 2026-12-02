import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Fees.css";

function Fees() {
  const navigate = useNavigate();

  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      setLoading(true);

      const response = await api.get("/fees/me");

      setFees(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching fees:", err);
      setError("Unable to load fee information.");
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) {
      return "₹0";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) {
      return "Not specified";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const value = status?.toLowerCase();

    if (value === "paid") {
      return "fee-status paid";
    }

    if (value === "pending" || value === "unpaid") {
      return "fee-status pending";
    }

    if (value === "partial" || value === "partially paid") {
      return "fee-status partial";
    }

    return "fee-status";
  };

  return (
    <div className="fees-page">

      {/* Header */}
      <div className="fees-header">
        <div>
          <p className="fees-label">STUDENT PORTAL</p>

          <h1>Semester Fee</h1>

          <p className="fees-subtitle">
            View your semester-wise fee details and payment status.
          </p>
        </div>

        <button
          className="fees-back-button"
          onClick={() => navigate("/student")}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="fees-message">
          Loading fee information...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="fees-error">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && fees.length === 0 && (
        <div className="fees-empty">
          <div className="fees-empty-icon">💳</div>

          <h2>No Fee Records Available</h2>

          <p>
            Your semester fee information has not been added yet.
          </p>
        </div>
      )}

      {/* Fee Records */}
      {!loading && !error && fees.length > 0 && (
        <div className="fees-list">

          {fees.map((fee) => (
            <div className="fee-card" key={fee.id}>

              {/* Card Header */}
              <div className="fee-card-header">

                <div>
                  <p className="fee-card-label">
                    SEMESTER
                  </p>

                  <h2>
                    {fee.semester?.semesterNumber
                      ? `Semester ${fee.semester.semesterNumber}`
                      : "Semester Fee"}
                  </h2>

                  {fee.semester?.academicYear && (
                    <p className="academic-year">
                      Academic Year: {fee.semester.academicYear}
                    </p>
                  )}
                </div>

                <span className={getStatusClass(fee.status)}>
                  {fee.status || "Not specified"}
                </span>

              </div>

              {/* Amount Summary */}
              <div className="fee-summary">

                <div className="fee-summary-item">
                  <span>Total Fee</span>
                  <strong>
                    {formatAmount(fee.totalAmount)}
                  </strong>
                </div>

                <div className="fee-summary-item">
                  <span>Paid Amount</span>
                  <strong className="paid-amount">
                    {formatAmount(fee.paidAmount)}
                  </strong>
                </div>

                <div className="fee-summary-item">
                  <span>Remaining</span>
                  <strong className="remaining-amount">
                    {formatAmount(fee.remainingAmount)}
                  </strong>
                </div>

              </div>

              {/* Due Date */}
              <div className="fee-footer">

                <div>
                  <span>Due Date</span>
                  <strong>
                    {formatDate(fee.dueDate)}
                  </strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong>
                    {fee.status || "Not specified"}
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

export default Fees;
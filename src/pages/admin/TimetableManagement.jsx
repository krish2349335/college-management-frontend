import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./TimetableManagement.css";

function TimetableManagement() {
  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [timetables, setTimetables] = useState([]);

  const [branchId, setBranchId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [sectionId, setSectionId] = useState("");

  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [branchesRes, semestersRes, sectionsRes, timetablesRes] =
        await Promise.all([
          api.get("/branches"),
          api.get("/semesters"),
          api.get("/sections"),
          api.get("/timetables"),
        ]);

      setBranches(branchesRes.data || []);
      setSemesters(semestersRes.data || []);
      setSections(sectionsRes.data || []);
      setTimetables(timetablesRes.data || []);
    } catch (err) {
      console.error("Timetable data error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load timetable data."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setError("");
    setSuccess("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only PDF, JPG and PNG files are allowed.");
      e.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!branchId) {
      setError("Please select a branch.");
      return;
    }

    if (!semesterId) {
      setError("Please select a semester.");
      return;
    }

    if (!sectionId) {
      setError("Please select a section.");
      return;
    }

    if (!file) {
      setError("Please select a timetable file.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("branchId", branchId);
      formData.append("semesterId", semesterId);
      formData.append("sectionId", sectionId);
      formData.append("file", file);

      await api.post("/timetables/upload", formData);

      setSuccess("Timetable uploaded successfully.");

      setFile(null);

      const fileInput = document.getElementById(
        "timetable-file"
      );

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchInitialData();
    } catch (err) {
      console.error("Timetable upload error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to upload timetable."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this timetable?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(`/timetables/${id}`);

      setSuccess("Timetable deleted successfully.");

      await fetchInitialData();
    } catch (err) {
      console.error("Timetable delete error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete timetable."
      );
    }
  };

  const getBranchName = (id) => {
    const branch = branches.find(
      (item) => item.id === id
    );

    return branch?.name || "-";
  };

  const getSemesterName = (id) => {
    const semester = semesters.find(
      (item) => item.id === id
    );

    if (!semester) {
      return "-";
    }

    return `Semester ${semester.semesterNumber}`;
  };

  const getSectionName = (id) => {
    const section = sections.find(
      (item) => item.id === id
    );

    return section?.name || "-";
  };

  const filteredSections = sections.filter((section) => {
    const branchMatch =
      !branchId ||
      String(section.branch?.id) === String(branchId);

    const semesterMatch =
      !semesterId ||
      String(section.semester?.id) === String(semesterId);

    return branchMatch && semesterMatch;
  });

  const filteredTimetables = timetables.filter((timetable) => {
    const branchMatch =
      !branchId ||
      String(timetable.branch?.id) === String(branchId);

    const semesterMatch =
      !semesterId ||
      String(timetable.semester?.id) === String(semesterId);

    const sectionMatch =
      !sectionId ||
      String(timetable.section?.id) === String(sectionId);

    return branchMatch && semesterMatch && sectionMatch;
  });

  const getFileName = (fileUrl) => {
    if (!fileUrl) {
      return "-";
    }

    const parts = fileUrl.split("/");
    return parts[parts.length - 1];
  };

  const isPdf = (fileUrl, fileType) => {
    return (
      fileType === "application/pdf" ||
      fileUrl?.toLowerCase().endsWith(".pdf")
    );
  };

  return (
    <div className="timetable-management-page">

      {/* ================= HEADER ================= */}

      <div className="timetable-page-header">

        <div>

          <button
            className="timetable-back-button"
            onClick={() => navigate("/admin")}
          >
            ← Back to Dashboard
          </button>

          <p className="timetable-page-label">
            ADMINISTRATION
          </p>

          <h1>Timetable Management</h1>

          <p className="timetable-page-description">
            Upload and manage section-wise official timetables.
          </p>

        </div>

      </div>


      {/* ================= MESSAGES ================= */}

      {error && (
        <div className="timetable-error">
          <span>{error}</span>

          <button
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="timetable-success">
          <span>{success}</span>

          <button
            onClick={() => setSuccess("")}
          >
            ×
          </button>
        </div>
      )}


      {/* ================= UPLOAD CARD ================= */}

      <div className="timetable-upload-card">

        <div className="timetable-card-header">

          <div>
            <p>OFFICIAL TIMETABLE</p>

            <h2>Upload Timetable</h2>

            <span>
              Upload the complete weekly timetable for a section.
            </span>
          </div>

        </div>


        <form onSubmit={handleUpload}>

          <div className="timetable-form-grid">

            {/* BRANCH */}

            <div className="timetable-form-group">

              <label>
                Branch
              </label>

              <select
                value={branchId}
                onChange={(e) => {
                  setBranchId(e.target.value);
                  setSectionId("");
                  setError("");
                  setSuccess("");
                }}
                required
              >

                <option value="">
                  Select Branch
                </option>

                {branches.map((branch) => (
                  <option
                    key={branch.id}
                    value={branch.id}
                  >
                    {branch.name}
                  </option>
                ))}

              </select>

            </div>


            {/* SEMESTER */}

            <div className="timetable-form-group">

              <label>
                Semester
              </label>

              <select
                value={semesterId}
                onChange={(e) => {
                  setSemesterId(e.target.value);
                  setSectionId("");
                  setError("");
                  setSuccess("");
                }}
                required
              >

                <option value="">
                  Select Semester
                </option>

                {semesters.map((semester) => (
                  <option
                    key={semester.id}
                    value={semester.id}
                  >
                    Semester {semester.semesterNumber}
                  </option>
                ))}

              </select>

            </div>


            {/* SECTION */}

            <div className="timetable-form-group">

              <label>
                Section
              </label>

              <select
                value={sectionId}
                onChange={(e) => {
                  setSectionId(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                required
                disabled={!branchId || !semesterId}
              >

                <option value="">
                  {!branchId || !semesterId
                    ? "Select branch and semester first"
                    : "Select Section"}
                </option>

                {filteredSections.map((section) => (
                  <option
                    key={section.id}
                    value={section.id}
                  >
                    {section.name}
                  </option>
                ))}

              </select>

            </div>


            {/* FILE */}

            <div className="timetable-form-group timetable-file-group">

              <label>
                Timetable File
              </label>

              <input
                id="timetable-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                required
              />

              <small>
                Supported formats: PDF, JPG, PNG
              </small>

            </div>

          </div>


          {/* SELECTED FILE */}

          {file && (
            <div className="selected-timetable-file">

              <span>📄</span>

              <div>
                <strong>
                  {file.name}
                </strong>

                <small>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </small>
              </div>

            </div>
          )}


          <div className="timetable-upload-footer">

            <button
              type="submit"
              className="timetable-upload-button"
              disabled={uploading}
            >
              {uploading
                ? "Uploading..."
                : "Upload Timetable"}
            </button>

          </div>

        </form>

      </div>


      {/* ================= TIMETABLE LIST ================= */}

      <div className="timetable-list-card">

        <div className="timetable-list-header">

          <div>
            <h2>Uploaded Timetables</h2>

            <p>
              {loading
                ? "Loading..."
                : `${filteredTimetables.length} timetable${
                    filteredTimetables.length !== 1
                      ? "s"
                      : ""
                  } found`}
            </p>
          </div>

        </div>


        {loading ? (
          <div className="timetable-loading">
            Loading timetables...
          </div>
        ) : filteredTimetables.length === 0 ? (
          <div className="timetable-empty">

            <div className="timetable-empty-icon">
              🗓️
            </div>

            <h3>
              No timetables found
            </h3>

            <p>
              Upload a timetable to see it here.
            </p>

          </div>
        ) : (

          <div className="timetable-table-wrapper">

            <table className="timetable-table">

              <thead>

                <tr>
                  <th>Branch</th>
                  <th>Semester</th>
                  <th>Section</th>
                  <th>File</th>
                  <th>Uploaded At</th>
                  <th>Actions</th>
                </tr>

              </thead>

              <tbody>

                {filteredTimetables.map((timetable) => (

                  <tr key={timetable.id}>

                    <td>
                      {timetable.branch?.name ||
                        getBranchName(timetable.branch?.id)}
                    </td>

                    <td>
                      {timetable.semester
                        ? `Semester ${timetable.semester.semesterNumber}`
                        : getSemesterName(
                            timetable.semester?.id
                          )}
                    </td>

                    <td>
                      <span className="section-badge">
                        {timetable.section?.name ||
                          getSectionName(
                            timetable.section?.id
                          )}
                      </span>
                    </td>

                    <td>

                      <div className="timetable-file-info">

                        <span>
                          {isPdf(
                            timetable.fileUrl,
                            timetable.fileType
                          )
                            ? "📄"
                            : "🖼️"}
                        </span>

                        <span>
                          {getFileName(
                            timetable.fileUrl
                          )}
                        </span>

                      </div>

                    </td>

                    <td>
                      {timetable.uploadedAt
                        ? new Date(
                            timetable.uploadedAt
                          ).toLocaleString()
                        : "-"}
                    </td>

                    <td>

                      <div className="timetable-actions">

                        {timetable.fileUrl && (
                          <a
                            href={`http://localhost:8080${timetable.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="timetable-view-button"
                          >
                            View
                          </a>
                        )}

                        <button
                          className="timetable-delete-button"
                          onClick={() =>
                            handleDelete(
                              timetable.id
                            )
                          }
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

      </div>

    </div>
  );
}

export default TimetableManagement;
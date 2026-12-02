import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./ClassroomManagement.css";

function ClassroomManagement() {
  const navigate = useNavigate();

  const [classrooms, setClassrooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [blockFilter, setBlockFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState(null);

  const [form, setForm] = useState({
    roomNumber: "",
    block: "",
    floor: "",
    roomType: "",
    capacity: "",
  });

  const blocks = ["VIB", "NIB", "NYB", "KAB"];

  /* =========================================
     FETCH CLASSROOMS
  ========================================= */

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/classrooms");

      setClassrooms(response.data || []);
    } catch (err) {
      console.error("Classroom fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load classrooms."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     FORM CHANGE
  ========================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================
     OPEN ADD FORM
  ========================================= */

  const openAddForm = () => {
    setEditingClassroom(null);

    setForm({
      roomNumber: "",
      block: "",
      floor: "",
      roomType: "",
      capacity: "",
    });

    setError("");
    setShowForm(true);
  };

  /* =========================================
     OPEN EDIT FORM
  ========================================= */

  const openEditForm = (classroom) => {
    setEditingClassroom(classroom);

    setForm({
      roomNumber: classroom.roomNumber || "",
      block: classroom.block || "",
      floor: classroom.floor || "",
      roomType: classroom.roomType || "",
      capacity: classroom.capacity ?? "",
    });

    setError("");
    setShowForm(true);
  };

  /* =========================================
     CLOSE FORM
  ========================================= */

  const closeForm = () => {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingClassroom(null);

    setForm({
      roomNumber: "",
      block: "",
      floor: "",
      roomType: "",
      capacity: "",
    });
  };

  /* =========================================
     SAVE CLASSROOM
  ========================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (!form.roomNumber.trim()) {
        setError("Room number is required.");
        setSaving(false);
        return;
      }

      if (!form.block) {
        setError("Please select a block.");
        setSaving(false);
        return;
      }

      if (!form.capacity) {
        setError("Capacity is required.");
        setSaving(false);
        return;
      }

      const classroomData = {
        roomNumber: form.roomNumber.trim(),
        block: form.block,
        floor: form.floor.trim(),
        roomType: form.roomType.trim(),
        capacity: Number(form.capacity),
      };

      if (editingClassroom) {
        await api.put(
          `/classrooms/${editingClassroom.id}`,
          classroomData
        );
      } else {
        await api.post(
          "/classrooms",
          classroomData
        );
      }

      await fetchClassrooms();

      closeForm();
    } catch (err) {
      console.error("Classroom save error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to save classroom."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================
     DELETE CLASSROOM
  ========================================= */

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this classroom?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/classrooms/${id}`);

      await fetchClassrooms();
    } catch (err) {
      console.error("Classroom delete error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete classroom."
      );
    }
  };

  /* =========================================
     FILTER CLASSROOMS
  ========================================= */

  const filteredClassrooms = classrooms.filter(
    (classroom) => {
      const searchValue =
        search.toLowerCase().trim();

      const searchMatch =
        !searchValue ||
        classroom.roomNumber
          ?.toLowerCase()
          .includes(searchValue) ||
        classroom.block
          ?.toLowerCase()
          .includes(searchValue) ||
        classroom.roomType
          ?.toLowerCase()
          .includes(searchValue);

      const blockMatch =
        !blockFilter ||
        classroom.block === blockFilter;

      return searchMatch && blockMatch;
    }
  );

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="classroom-management-page">

      {/* =====================================
          HEADER
      ===================================== */}

      <div className="classroom-page-header">

        <div>

          <button
            className="classroom-back-button"
            onClick={() => navigate("/admin")}
          >
            ← Back to Dashboard
          </button>

          <p className="classroom-page-label">
            ADMINISTRATION
          </p>

          <h1>
            Classroom Management
          </h1>

          <p className="classroom-page-description">
            Add, edit, search and manage college
            classrooms.
          </p>

        </div>

        <button
          className="classroom-add-button"
          onClick={openAddForm}
        >
          + Add Classroom
        </button>

      </div>


      {/* =====================================
          ERROR
      ===================================== */}

      {error && (
        <div className="classroom-error">

          <span>{error}</span>

          <button
            onClick={() => setError("")}
          >
            ×
          </button>

        </div>
      )}


      {/* =====================================
          FILTERS
      ===================================== */}

      <div className="classroom-filters">

        <div className="classroom-filter-group classroom-search-group">

          <label>
            Search
          </label>

          <input
            type="text"
            placeholder="Search room number, block or room type..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>


        <div className="classroom-filter-group">

          <label>
            Block
          </label>

          <select
            value={blockFilter}
            onChange={(e) =>
              setBlockFilter(e.target.value)
            }
          >

            <option value="">
              All Blocks
            </option>

            {blocks.map((block) => (
              <option
                key={block}
                value={block}
              >
                {block}
              </option>
            ))}

          </select>

        </div>

      </div>


      {/* =====================================
          TABLE
      ===================================== */}

      <div className="classroom-table-card">

        <div className="classroom-table-header">

          <div>

            <h2>
              Classrooms
            </h2>

            <p>
              {filteredClassrooms.length} classroom
              {filteredClassrooms.length !== 1
                ? "s"
                : ""}{" "}
              found
            </p>

          </div>

        </div>


        {loading ? (

          <div className="classroom-loading">
            Loading classrooms...
          </div>

        ) : filteredClassrooms.length === 0 ? (

          <div className="classroom-empty">

            <div className="classroom-empty-icon">
              🏫
            </div>

            <h3>
              No classrooms found
            </h3>

            <p>
              Add a classroom or change your
              search/filter.
            </p>

          </div>

        ) : (

          <div className="classroom-table-wrapper">

            <table className="classroom-table">

              <thead>

                <tr>

                  <th>
                    Room Number
                  </th>

                  <th>
                    Block
                  </th>

                  <th>
                    Floor
                  </th>

                  <th>
                    Room Type
                  </th>

                  <th>
                    Capacity
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredClassrooms.map(
                  (classroom) => (

                    <tr
                      key={classroom.id}
                    >

                      <td>
                        <strong>
                          {classroom.roomNumber}
                        </strong>
                      </td>

                      <td>

                        <span className="block-badge">
                          {classroom.block}
                        </span>

                      </td>

                      <td>
                        {classroom.floor || "-"}
                      </td>

                      <td>
                        {classroom.roomType || "-"}
                      </td>

                      <td>
                        {classroom.capacity
                          ? `${classroom.capacity} seats`
                          : "-"}
                      </td>

                      <td>

                        <div className="classroom-actions">

                          <button
                            className="classroom-edit-button"
                            onClick={() =>
                              openEditForm(
                                classroom
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="classroom-delete-button"
                            onClick={() =>
                              handleDelete(
                                classroom.id
                              )
                            }
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =====================================
          ADD / EDIT MODAL
      ===================================== */}

      {showForm && (

        <div
          className="classroom-modal-overlay"
          onClick={closeForm}
        >

          <div
            className="classroom-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="classroom-modal-header">

              <div>

                <p>
                  ADMINISTRATION
                </p>

                <h2>
                  {editingClassroom
                    ? "Edit Classroom"
                    : "Add Classroom"}
                </h2>

              </div>

              <button
                type="button"
                className="classroom-modal-close"
                onClick={closeForm}
              >
                ×
              </button>

            </div>


            {/* FORM */}

            <form onSubmit={handleSubmit}>

              {/* ROOM NUMBER */}

              <div className="classroom-form-group">

                <label>
                  Room Number
                </label>

                <input
                  type="text"
                  name="roomNumber"
                  placeholder="e.g. 204"
                  value={form.roomNumber}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* BLOCK */}

              <div className="classroom-form-group">

                <label>
                  Block
                </label>

                <select
                  name="block"
                  value={form.block}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Block
                  </option>

                  {blocks.map((block) => (
                    <option
                      key={block}
                      value={block}
                    >
                      {block}
                    </option>
                  ))}

                </select>

              </div>


              {/* FLOOR */}

              <div className="classroom-form-group">

                <label>
                  Floor
                </label>

                <input
                  type="text"
                  name="floor"
                  placeholder="e.g. 2nd Floor"
                  value={form.floor}
                  onChange={handleChange}
                />

              </div>


              {/* ROOM TYPE */}

              <div className="classroom-form-group">

                <label>
                  Room Type
                </label>

                <select
                  name="roomType"
                  value={form.roomType}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Room Type
                  </option>

                  <option value="Classroom">
                    Classroom
                  </option>

                  <option value="Lab">
                    Lab
                  </option>

                  <option value="Seminar Hall">
                    Seminar Hall
                  </option>

                  <option value="Lecture Hall">
                    Lecture Hall
                  </option>

                  <option value="Workshop">
                    Workshop
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>


              {/* CAPACITY */}

              <div className="classroom-form-group">

                <label>
                  Capacity
                </label>

                <input
                  type="number"
                  name="capacity"
                  placeholder="e.g. 60"
                  min="1"
                  value={form.capacity}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* FOOTER */}

              <div className="classroom-modal-footer">

                <button
                  type="button"
                  className="classroom-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="classroom-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingClassroom
                    ? "Update Classroom"
                    : "Add Classroom"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default ClassroomManagement;
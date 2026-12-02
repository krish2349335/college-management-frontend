import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    enrollmentNo: "",
    password: "",
    branchId: "",
    semesterId: "",
    sectionId: "",
  });

  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Load registration data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [branchRes, semesterRes, sectionRes] =
          await Promise.all([
            api.get("/branches"),
            api.get("/semesters"),
            api.get("/sections"),
          ]);

        setBranches(branchRes.data);
        setSemesters(semesterRes.data);
        setSections(sectionRes.data);

      } catch (err) {
        console.error("Error loading registration data:", err);

        setError(
          "Unable to load branch, semester or section data."
        );
      }
    };

    loadData();
  }, []);


  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };


  // Filter sections
  const filteredSections = sections.filter(
    (section) =>
      String(section.branch?.id) ===
        String(formData.branchId) &&
      String(section.semester?.id) ===
        String(formData.semesterId)
  );


  // Submit registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.branchId ||
      !formData.semesterId ||
      !formData.sectionId
    ) {
      setError(
        "Please select branch, semester and section."
      );

      return;
    }

    setLoading(true);

    try {

      const registrationData = {
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        enrollmentNo: formData.enrollmentNo,
        password: formData.password,

        branchId: Number(formData.branchId),
        semesterId: Number(formData.semesterId),
        sectionId: Number(formData.sectionId),
      };

      await api.post(
        "/auth/register",
        registrationData
      );

      setSuccess(
        "Registration successful! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {

      console.error(
        "Registration error:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Registration failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="auth-page">

      <div className="auth-card">

        {/* Header */}

        <div className="auth-header">

          <h1>Create Account</h1>

          <p>
            Register as a student
          </p>

        </div>


        <form onSubmit={handleSubmit}>

          {/* Username */}

          <div className="form-group">

            <label>
              Username
            </label>

            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              required
            />

          </div>


          {/* Email */}

          <div className="form-group">

            <label>
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
            />

          </div>


          {/* Phone */}

          <div className="form-group">

            <label>
              Phone Number
            </label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              maxLength="10"
              required
            />

          </div>


          {/* Enrollment Number */}

          <div className="form-group">

            <label>
              Enrollment Number
            </label>

            <input
              type="text"
              name="enrollmentNo"
              value={formData.enrollmentNo}
              onChange={handleChange}
              placeholder="Enter enrollment number"
              required
            />

          </div>


          {/* Password */}

          <div className="form-group">

            <label>
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create password"
              required
            />

          </div>


          {/* Branch */}

          <div className="form-group">

            <label>
              Branch
            </label>

            <select
              name="branchId"
              value={formData.branchId}
              onChange={(e) => {

                setFormData({
                  ...formData,
                  branchId: e.target.value,
                  sectionId: "",
                });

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


          {/* Semester */}

          <div className="form-group">

            <label>
              Semester
            </label>

            <select
              name="semesterId"
              value={formData.semesterId}
              onChange={(e) => {

                setFormData({
                  ...formData,
                  semesterId: e.target.value,
                  sectionId: "",
                });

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


          {/* Section */}

          <div className="form-group">

            <label>
              Section
            </label>

            <select
              name="sectionId"
              value={formData.sectionId}
              onChange={handleChange}
              disabled={
                !formData.branchId ||
                !formData.semesterId
              }
              required
            >

              <option value="">
                Select Section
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


          {/* Error */}

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}


          {/* Success */}

          {success && (
            <div className="auth-success">
              {success}
            </div>
          )}


          {/* Submit */}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >

            {loading
              ? "Creating Account..."
              : "Create Account"}

          </button>

        </form>


        {/* Footer */}

        <div className="auth-footer">

          <p>

            Already have an account?{" "}

            <Link to="/login">
              Sign In
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}

export default Register;
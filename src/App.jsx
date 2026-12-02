import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ===============================
// AUTH
// ===============================
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// ===============================
// ROUTE PROTECTION
// ===============================
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

// ===============================
// STUDENT
// ===============================
import StudentDashboard from "./pages/student/StudentDashboard";
import Profile from "./pages/student/Profile";
import Timetable from "./pages/student/Timetable";
import Subjects from "./pages/student/Subjects";
import Teachers from "./pages/student/Teachers";
import Classroom from "./pages/student/Classroom";
import ExamSchedule from "./pages/student/ExamSchedule";
import Fees from "./pages/student/Fees";
import Notices from "./pages/student/Notices";
import Events from "./pages/student/Events";
import Transport from "./pages/student/Transport";

// ===============================
// ADMIN
// ===============================
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentManagement from "./pages/admin/StudentManagement";
import SubjectManagement from "./pages/admin/Subjectmanagement";
import TeacherManagement from "./pages/admin/TeacherManagement";
import ClassroomManagement from "./pages/admin/ClassroomManagement";
import TimetableManagement from "./pages/admin/TimetableManagement";
import ScheduleManagement from "./pages/admin/ScheduleManagement";
import ExamScheduleManagement from "./pages/admin/ExamScheduleManagement";
import FeesManagement from "./pages/admin/FeesManagement";
import NoticesManagement from "./pages/admin/NoticesManagement";
import EventManagement from "./pages/admin/EventManagement";
import TransportManagement from "./pages/admin/TransportManagement";


function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* ==========================================
            AUTH ROUTES
        ========================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* ==========================================
            STUDENT ROUTES
        ========================================== */}

        <Route
          path="/student"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <StudentDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/profile"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Profile />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/timetable"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Timetable />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/subjects"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Subjects />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/teachers"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Teachers />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/classroom"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Classroom />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* EXAM SCHEDULE */}

        <Route
          path="/student/exam-schedule"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <ExamSchedule />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/fees"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Fees />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/notices"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Notices />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/events"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Events />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        <Route
          path="/student/transport"
          element={
            <ProtectedRoute>
              <RoleRoute role="STUDENT">
                <Transport />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* ==========================================
            ADMIN ROUTES
        ========================================== */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <AdminDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* STUDENT MANAGEMENT */}

        <Route
          path="/admin/students"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <StudentManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* TEACHER MANAGEMENT */}

        <Route
          path="/admin/teachers"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <TeacherManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* SUBJECT MANAGEMENT */}

        <Route
          path="/admin/subjects"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <SubjectManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* CLASSROOM MANAGEMENT */}

        <Route
          path="/admin/classrooms"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <ClassroomManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* TIMETABLE MANAGEMENT */}

        <Route
          path="/admin/timetable"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <TimetableManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* DAILY SCHEDULE MANAGEMENT */}

        <Route
          path="/admin/schedule"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <ScheduleManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />


        {/* ==========================================
            EXAM SCHEDULE MANAGEMENT
        ========================================== */}

        <Route
          path="/admin/exam-schedule"
          element={
            <ProtectedRoute>
              <RoleRoute role="ADMIN">
                <ExamScheduleManagement />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* FEES MANAGEMENT */}
<Route
  path="/admin/fees"
  element={
    <ProtectedRoute>
      <RoleRoute role="ADMIN">
        <FeesManagement />
      </RoleRoute>
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/notices"
  element={
    <ProtectedRoute>
      <RoleRoute role="ADMIN">
        <NoticesManagement />
      </RoleRoute>
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/events"
  element={
    <ProtectedRoute>
      <RoleRoute role="ADMIN">
        <EventManagement />
      </RoleRoute>
    </ProtectedRoute>
  }
/>

{/* TRANSPORT MANAGEMENT */}
<Route
  path="/admin/transport"
  element={
    <ProtectedRoute>
      <RoleRoute role="ADMIN">
        <TransportManagement />
      </RoleRoute>
    </ProtectedRoute>
  }
/>



        {/* ==========================================
            DEFAULT ROUTE
        ========================================== */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />


        {/* ==========================================
            FALLBACK
        ========================================== */}

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>

  );
}

export default App;
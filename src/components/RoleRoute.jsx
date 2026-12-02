// import { Navigate } from "react-router-dom";

// function RoleRoute({ children, role, roles }) {
//   const userRole = localStorage.getItem("role");

//   // Allowed roles ko array mein convert karo
//   const allowedRoles = Array.isArray(roles)
//     ? roles
//     : role
//       ? [role]
//       : [];

//   // Route mein allowed role define nahi hai
//   if (allowedRoles.length === 0) {
//     console.error("RoleRoute: No allowed role provided.");
//     return <Navigate to="/login" replace />;
//   }

//   // Login token/role missing hai
//   if (!localStorage.getItem("token") || !userRole) {
//     return <Navigate to="/login" replace />;
//   }

//   // ROLE_STUDENT aur STUDENT dono formats handle karo
//   const normalizeRole = (value) =>
//     String(value).trim().toUpperCase().replace(/^ROLE_/, "");

//   const normalizedUserRole = normalizeRole(userRole);

//   const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

//   // Role match nahi karta
//   if (!normalizedAllowedRoles.includes(normalizedUserRole)) {
//     console.error("Role mismatch:", {
//       userRole: normalizedUserRole,
//       allowedRoles: normalizedAllowedRoles,
//     });

//     return <Navigate to="/login" replace />;
//   }

//   return children;
// }

// export default RoleRoute;



import { Navigate } from "react-router-dom";

function RoleRoute({ children, role, roles }) {
  const userRole = localStorage.getItem("role");
  const allowedRoles = Array.isArray(roles) ? roles : role ? [role] : [];

  console.log("RoleRoute User Role:", userRole);
  console.log("RoleRoute Allowed Roles:", allowedRoles);

  if (!localStorage.getItem("token") || !userRole) {
    console.log("Token or role missing. Redirecting to login.");
    return <Navigate to="/login" replace />;
  }

  const normalizeRole = (value) =>
    String(value).trim().toUpperCase().replace(/^ROLE_/, "");

  const normalizedUserRole = normalizeRole(userRole);
  const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

  console.log("Role check:", {
  currentPath: window.location.pathname,
  userRole: normalizedUserRole,
  allowedRoles: normalizedAllowedRoles,
  tokenExists: !!localStorage.getItem("token"),
});

  if (!normalizedAllowedRoles.includes(normalizedUserRole)) {
    console.log("Role mismatch:", {
      userRole: normalizedUserRole,
      allowedRoles: normalizedAllowedRoles,
    });

    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RoleRoute;
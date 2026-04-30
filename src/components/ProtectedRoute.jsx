import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const user = localStorage.getItem("renoraUser");

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
}
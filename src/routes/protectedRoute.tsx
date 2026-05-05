import { Navigate, Outlet, useLocation } from "react-router";
import { userSelector } from "@/store/selectors/userSelector";
import { useSelector } from "react-redux";

export default function ProtectedRoute() {
  const location = useLocation();
  const user = useSelector(userSelector);

  if (!user) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

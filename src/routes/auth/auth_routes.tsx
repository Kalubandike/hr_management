import ForgotPasswordPage from "@/pages/auth/forgot-password/page";
import LoginPage from "@/pages/auth/login/page";

export const authRoutes = [
  { path: "auth/login", element: <LoginPage /> ,handle: { label: "producteurs", icon: "Person" },},
  { path: "auth/forgot-password", element: <ForgotPasswordPage />,handle: { label: "producteurs", icon: "Person" }, },
];

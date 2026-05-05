import { useDispatch } from "react-redux";
import { useState } from "react";
import { setUserAction } from "@/store/actions/userActions";
import { setToastAction } from "@/store/actions/appActions";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { AuthService } from "@/services/authService";

export function useLogout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const { clearCache } = useAuth();

  const logout = async () => {
    setLoading(true);
    try {
      // Use AuthService for logout
      await AuthService.logout();
      
      // Clear Redux state
      dispatch(setUserAction(null));
      clearCache();
      
      // Navigate to login
      navigate("/auth/login", { replace: true });
      
      dispatch(
        setToastAction({
          severity: "success",
          summary: t("success"),
          detail: "Déconnexion avec succès",
          life: 3000,
        })
      );
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
      
      // Force logout even if service call fails
      dispatch(setUserAction(null));
      navigate("/auth/login", { replace: true });
      
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail: "Erreur lors de la déconnexion",
          life: 3000,
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return { logout, loading };
}

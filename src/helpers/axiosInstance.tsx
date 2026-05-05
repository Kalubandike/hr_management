import axios from "axios";
import { API_ROUTE } from "./config";
import { securityMiddleware } from "@/services/securityService";

// Types de configuration d'authentification
export type AuthConfig = {
  type: "bearer" | "api-key";
  apiKeyHeader?: string; // Nom de l'en-tête pour l'API key (par défaut: 'X-API-KEY')
};

// Configuration par défaut
const defaultAuthConfig: AuthConfig = {
  type: "bearer",
  apiKeyHeader: "X-API-KEY",
};

// Récupérer la configuration d'authentification depuis le localStorage ou utiliser la config par défaut
const getAuthConfig = (): AuthConfig => {
  const storedConfig = localStorage.getItem("auth_config");
  return storedConfig ? JSON.parse(storedConfig) : defaultAuthConfig;
};

// Créer une instance Axios
const axiosInstance = axios.create({
  baseURL: `${API_ROUTE}/`,
  // withCredentials: true,
});

// Extract user from localStorage safely
const getAuthUser = () => {
  const raw = localStorage.getItem("auth_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

// Intercepteur pour ajouter l'authentification à chaque requête
axiosInstance.interceptors.request.use(
  (config) => {
    const authConfig = getAuthConfig();

    // Apply security middleware
    const configWithHeaders = securityMiddleware.addSecurityHeaders(config as any);
    Object.assign(config, configWithHeaders);

    // Rate limiting check (using IP or user ID as identifier)
    const authUser = getAuthUser();
    const identifier = authUser?.id?.toString() || 'anonymous';
    
    try {
      securityMiddleware.checkRateLimit(identifier);
    } catch (error) {
      return Promise.reject(error);
    }

    // const authUser = getAuthUser();

    // const isSuperAdmin = authUser?.isSuperAdmin === true;
    // const codeSociete = authUser?.code_societe;

    // if (!isSuperAdmin && codeSociete) {
    //   config.params = {
    //     ...config.params,
    //     code_societe: codeSociete,
    //   };
    // }

    // Authentification par Bearer Token
    const accessToken = localStorage.getItem("access_token");
    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    // Authentification par API Key
    const apiKey = localStorage.getItem("api_key");
    const headerName = authConfig.apiKeyHeader || "X-API-KEY";

    if (apiKey) {
      config.headers[headerName] = apiKey;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse pour gérer les tokens expirés
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const authConfig = getAuthConfig();

    // Gestion des erreurs pour l'authentification Bearer (retry on 401 with refresh token)
    const is401 = authConfig.type === "bearer" && error.response?.status === 401;
    const tokenInvalid = error.response?.data?.code === "token_not_valid" || typeof error.response?.data?.detail === "string";
    if (is401 && (tokenInvalid || error.response?.data?.detail) && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        try {
          // Use AuthService for token refresh
          const { AuthService } = await import("@/services/authService");
          const tokens = await AuthService.refreshToken();

          // Update the authorization header with the new token
          originalRequest.headers["Authorization"] = `Bearer ${tokens.access}`;

          // Retry the original request with the new token
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          console.error("Token refresh failed:", refreshError);
          clearAuthData();
          redirectToLogin();
        }
      } else {
        clearAuthData();
        redirectToLogin();
      }
    }

    // Gestion des erreurs pour l'authentification API Key
    if (
      authConfig.type === "api-key" &&
      error.response &&
      error.response.status === 403 &&
      error.response.data?.detail
    ) {
      const message = error.response.data.detail;

      if (
        message.includes("Votre clé API est invalide") ||
        message.includes("Veuillez fournir une clé API valide") ||
        message.includes("Clé API invalide. La clé fournie n'existe pas") ||
        message.includes(
          "Clé API expirée. Veuillez générer une nouvelle clé"
        ) ||
        message.includes(
          "Clé API manquante. Veuillez fournir une clé API valide"
        ) ||
        message.includes("Votre clé API est expirée")
      ) {
        console.error("API Key invalide ou expirée :", message);
        localStorage.removeItem("api_key");

        // Déclenche un événement pour que l'UI réagisse immédiatement
        window.dispatchEvent(new Event("apiKeyRemoved"));
      }
    }

    return Promise.reject(error);
  }
);

// Fonctions utilitaires
const clearAuthData = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("auth_user");
  localStorage.removeItem("menu_access");
};

const redirectToLogin = () => {
  window.location.href = "/auth/login";
};

// Fonctions d'aide pour configurer l'authentification
export const setAuthType = (
  type: "bearer" | "api-key",
  apiKeyHeader?: string
) => {
  const config: AuthConfig = {
    type,
    apiKeyHeader: apiKeyHeader || "X-API-KEY",
  };
  localStorage.setItem("auth_config", JSON.stringify(config));
};

export const hasValidApiKey = (): boolean => {
  const apiKey = localStorage.getItem("api_key");
  return !!apiKey;
};

export const setApiKey = (apiKey: string) => {
  localStorage.setItem("api_key", apiKey);
  setAuthType("api-key");
};

export const setBearerToken = (accessToken: string, refreshToken?: string) => {
  localStorage.setItem("access_token", accessToken);
  if (refreshToken) {
    localStorage.setItem("refresh_token", refreshToken);
  }
  setAuthType("bearer");
};

export const clearAuth = () => {
  clearAuthData();
};

export default axiosInstance;

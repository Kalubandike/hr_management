// import { Configuration } from "@/api";

export const FRONT_URL = import.meta.env.VITE_FRONT_URL ?? "https://apps.mediabox.bi:28780";
export const API_ROUTE = import.meta.env.VITE_API_URL ?? "https://metebusiness.com:1010";

// Auth paths (rhBackFast backend)
export const AUTH_PATHS = {
  LOGIN: import.meta.env.VITE_AUTH_LOGIN_PATH ?? "/api/auth/login",
  REFRESH: import.meta.env.VITE_AUTH_REFRESH_PATH ?? "/api/auth/refresh",
  LOGOUT: import.meta.env.VITE_AUTH_LOGOUT_PATH ?? "/api/auth/logout",
};
// export const apiConfig = new Configuration({
//   basePath: API_ROUTE,
//   accessToken: () => localStorage.getItem("access_token") ?? "",
// });

export const societe = {
  name: "HRMS",
  logo: null,
};

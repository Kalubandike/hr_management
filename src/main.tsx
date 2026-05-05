import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Providers } from "@/utils/providers";
import ToastProvider from "@/utils/toastProvider";
import NetworkDetector from "@/utils/networkDectector";
import QueryProvider from "@/utils/queryProvider";
import App from "./App.tsx";
import "./i18n/i18n.ts";
import "./index.css";
import "primereact/resources/themes/lara-light-blue/theme.css"; // Theme
import "primereact/resources/primereact.min.css"; // Core CSS
import "primeicons/primeicons.css";
import { AuthProvider } from "./contexts/AuthContext.tsx";
import { PreferencesProvider } from "./contexts/PreferencesContext.tsx";
import { SecurityProvider } from "./contexts/SecurityContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Providers>
      <QueryProvider>
          <AuthProvider>
            <PreferencesProvider>
              <SecurityProvider>
                <ToastProvider />
                <NetworkDetector />
                <App />
              </SecurityProvider>
            </PreferencesProvider>
          </AuthProvider>
      </QueryProvider>
    </Providers>
  </StrictMode>
);

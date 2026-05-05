import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useSessionMonitor } from "@/hooks/useAuth";
import { useAuth } from "@/contexts/AuthContext";

interface SessionWarningProps {
  visible?: boolean;
  onExtendSession?: () => void;
  onLogout?: () => void;
}

const SessionWarning: React.FC<SessionWarningProps> = ({
  visible: externalVisible,
  onExtendSession: externalOnExtendSession,
  onLogout: externalOnLogout,
}) => {
  const { logout } = useAuth();
  const { sessionWarning, timeUntilExpiry, extendSession, refreshToken } =
    useSessionMonitor();

  // Use external props if provided, otherwise use internal state
  const isVisible =
    externalVisible !== undefined ? externalVisible : sessionWarning;
  const handleExtendSession = externalOnExtendSession || extendSession;
  const handleLogout = externalOnLogout || (() => logout());

  // Format time remaining
  const formatTimeRemaining = (milliseconds: number): string => {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);

    if (minutes > 0) {
      return `${minutes} minute${minutes > 1 ? "s" : ""} ${seconds} seconde${seconds > 1 ? "s" : ""}`;
    }
    return `${seconds} seconde${seconds > 1 ? "s" : ""}`;
  };

  const handleContinueSession = async () => {
    try {
      await handleExtendSession();
      // Also refresh the token to get more time
      await refreshToken();
    } catch (error) {
      console.error("Failed to extend session:", error);
      handleLogout();
    }
  };

  return (
    <Dialog
      visible={isVisible}
      onHide={() => {}} // Prevent closing by clicking outside
      header="Session expirée bientôt"
      modal
      closable={false}
      draggable={false}
      resizable={false}
      className="w-full max-w-lg"
      contentClassName="text-center"
    >
      <div className="pb-3">
        <i className="pi pi-exclamation-triangle text-6xl text-orange-500" />

        <div className="text-lg font-semibold text-900">
          Votre session va expirer
        </div>

        <div className="text-600 line-height-3">
          Votre session expirera dans{" "}
          <span className="font-semibold text-orange-600">
            {formatTimeRemaining(timeUntilExpiry)}
          </span>
          . Voulez-vous continuer votre session ou vous déconnecter ?
        </div>

        <div className="text-sm text-500 mt-2">
          Pour des raisons de sécurité, vous serez automatiquement déconnecté si
          vous ne répondez pas.
        </div>
      </div>
      <div className="flex justify-center gap-2">
        <Button
          label="Se déconnecter"
          icon="pi pi-sign-out"
          severity="secondary"
          onClick={handleLogout}
          className="p-button-outlined"
        />
        <Button
          label="Continuer la session"
          icon="pi pi-refresh"
          onClick={handleContinueSession}
          autoFocus
        />
      </div>
    </Dialog>
  );
};

export default SessionWarning;

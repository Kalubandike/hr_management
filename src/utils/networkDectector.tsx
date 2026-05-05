import React, { useState, useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import type { Toast as ToastType } from "primereact/toast";

const NetworkDetector = () => {
  const toast = useRef<ToastType>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true); // default true for SSR

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsOnline(window.navigator.onLine);

      const handleOnlineStatus = () => {
        setIsOnline(window.navigator.onLine);
      };

      window.addEventListener("online", handleOnlineStatus);
      window.addEventListener("offline", handleOnlineStatus);

      return () => {
        window.removeEventListener("online", handleOnlineStatus);
        window.removeEventListener("offline", handleOnlineStatus);
      };
    }
  }, []);

  // const showSuccessToast = (message: string) => {
  //   toast.current?.show({
  //     severity: "success",
  //     detail: message,
  //     life: 3200,
  //   });
  // };

  const showErrorToast = (message: string) => {
    toast.current?.show({
      severity: "error",
      detail: message,
      life: 3200,
    });
  };

  useEffect(() => {
    if (!isOnline) {
      showErrorToast(
        "Vous êtes hors ligne. Veuillez vérifier votre connexion réseau."
      );
    }
    // else {
    //   showSuccessToast('Connexion rétablie.');
    // }
  }, [isOnline]);

  return <Toast ref={toast} position="top-center"/>;
};

export default NetworkDetector;

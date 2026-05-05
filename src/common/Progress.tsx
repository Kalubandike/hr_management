
import { useEffect } from "react";
import { useLocation } from "react-router";
import NProgress from "nprogress";

export function ProgressBar() {
  const location = useLocation();

  useEffect(() => {
    // Finish any previous progress
    NProgress.done();

    // Start new progress on location change
    NProgress.start();

    // Optional cleanup: stop progress when unmounting
    return () => {
      NProgress.done();
    };
  }, [location]);

  return null;
}

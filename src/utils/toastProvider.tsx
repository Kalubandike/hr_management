import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toastSelector } from "../store/selectors/appSelectors";
import { Toast } from "primereact/toast";
import { setToastAction } from "../store/actions/appActions";

export default function ToastProvider() {
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch();
  const appToast = useSelector(toastSelector);

  useEffect(() => {
    if (appToast) {
      toast?.current?.show(appToast);
    }
  }, [appToast]);

  return (
    <Toast
      ref={toast}
      position="top-center"
      onHide={() => {
        dispatch(setToastAction(null));
      }}
    />
  );
}

import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';

export interface ToastMessage {
  severity: 'success' | 'info' | 'warn' | 'error';
  summary: string;
  detail?: string;
  life?: number;
}

export const useToast = () => {
  const dispatch = useDispatch();

  const showToast = (
    severity: ToastMessage['severity'],
    summary: string,
    detail?: string,
    life: number = 3000
  ) => {
    dispatch(setToastAction({
      severity,
      summary,
      detail,
      life,
    }));
  };

  const showSuccess = (summary: string, detail?: string) => {
    showToast('success', summary, detail);
  };

  const showError = (summary: string, detail?: string) => {
    showToast('error', summary, detail);
  };

  const showWarning = (summary: string, detail?: string) => {
    showToast('warn', summary, detail);
  };

  const showInfo = (summary: string, detail?: string) => {
    showToast('info', summary, detail);
  };

  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};

export default useToast;
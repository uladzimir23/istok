import { Toaster, toast as sonnerToast } from 'sonner';
import { playSound } from '../../../sound/sound.ts';
import styles from './Toast.module.scss';

// brand-lab .toast-* — 4 варианта с color-tint bg + border-left 3px accent.
// Sonner используем как engine, стилизуем через toastOptions.classNames.
//
// Звуки только для системных алертов (error / warning). success / info / loading
// — без звука: обычные UI-apply сообщения не нужно озвучивать.

export const toast = {
  success: (message: string, options?: Parameters<typeof sonnerToast.success>[1]) =>
    sonnerToast.success(message, options),
  error: (message: string, options?: Parameters<typeof sonnerToast.error>[1]) => {
    playSound('error');
    return sonnerToast.error(message, options);
  },
  info: (message: string, options?: Parameters<typeof sonnerToast.info>[1]) =>
    sonnerToast.info(message, options),
  warning: (message: string, options?: Parameters<typeof sonnerToast.warning>[1]) => {
    playSound('warning');
    return sonnerToast.warning(message, options);
  },
  loading: (message: string, options?: Parameters<typeof sonnerToast.loading>[1]) =>
    sonnerToast.loading(message, options),
  dismiss: (id?: string | number) => sonnerToast.dismiss(id),
  promise: sonnerToast.promise,
};

export function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      duration={5000}
      visibleToasts={5}
      className={styles.wrapper}
      toastOptions={{
        classNames: {
          toast: styles.toast,
          title: styles.title,
          description: styles.description,
          closeButton: styles.close,
          success: styles.ok,
          error: styles.danger,
          warning: styles.warn,
          info: styles.info,
          loading: styles.info,
        },
      }}
    />
  );
}

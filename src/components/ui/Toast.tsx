import { useSyncExternalStore } from 'react';
import { Button } from './Button';
import { getToast, setToast, subscribeToast } from './toastStore';

export function Toast() {
  const toast = useSyncExternalStore(subscribeToast, getToast);
  if (!toast) return null;
  return (
    <aside className="dashboard-toast">
      <span role="alert">{toast.message}</span>
      <Button variant="secondary" onClick={() => setToast(null)}>
        Đóng thông báo
      </Button>
    </aside>
  );
}

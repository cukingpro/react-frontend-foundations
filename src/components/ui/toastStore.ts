let toast: { message: string } | null = null;
const listeners = new Set<() => void>();

export function setToast(message: string | null) {
  toast = message ? { message } : null;
  for (const listener of listeners) listener();
}

export function getToast() {
  return toast;
}

export function subscribeToast(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

'use client';

import { atom, useAtom } from 'jotai';

interface Notification {
  type: 'success' | 'error';
  message: string;
}

const notificationAtom = atom<Notification | null>(null);

export function useNotification() {
  const [notification, setNotification] = useAtom(notificationAtom);

  function notify(type: 'success' | 'error', message: string) {
    setNotification({ type, message });
    if (type === 'success') {
      setTimeout(() => setNotification(null), 4000);
    }
  }

  function dismiss() {
    setNotification(null);
  }

  return { notification, notify, dismiss };
}

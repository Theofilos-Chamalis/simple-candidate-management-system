'use client';

import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotification } from '@/ui/hooks/use-notification';

export function NotificationBanner() {
  const { notification, dismiss } = useNotification();

  if (!notification) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm',
        notification.type === 'success'
          ? 'border-success-100 bg-success-50 text-success-700'
          : 'border-danger-100 bg-danger-50 text-danger-700',
      )}
      role='alert'
    >
      <span>{notification.message}</span>
      <button
        type='button'
        className='shrink-0 rounded-md p-1 hover:bg-black/5 transition-colors cursor-pointer'
        onClick={dismiss}
        aria-label='Dismiss notification'
      >
        <X className='h-4 w-4' />
      </button>
    </div>
  );
}

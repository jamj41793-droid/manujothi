import { useState, useEffect } from 'react';

/**
 * Hook to detect online/offline status
 * Useful for showing appropriate UI when user is offline
 */
export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      console.log('[Network] Connection restored');
    };

    const handleOffline = () => {
      setIsOnline(false);
      console.log('[Network] Connection lost');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
};

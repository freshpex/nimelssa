import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWifi, FaExclamationCircle, FaSync } from 'react-icons/fa';

interface NetworkStatusBannerProps {
  className?: string;
  onRetryConnection?: () => void;
}

const NetworkStatusBanner = ({ 
  className = '',
  onRetryConnection
}: NetworkStatusBannerProps) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showBanner, setShowBanner] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  // Check connection by pinging a reliable endpoint
  const checkConnection = useCallback(async () => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    try {
      // Try to fetch a small resource from a reliable CDN
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch('https://www.google.com/favicon.ico', {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response) {
        // If we get any response, we're online
        if (!isOnline) {
          setIsOnline(true);
          // Show "back online" message briefly
          setShowBanner(true);
          setTimeout(() => setShowBanner(false), 3000);
        }
      }
    } catch (error) {
      // If fetch fails, we're still offline
      setIsOnline(false);
      setShowBanner(true);
    } finally {
      setIsRetrying(false);
      // Execute any additional retry callback
      if (onRetryConnection) onRetryConnection();
    }
  }, [isOnline, isRetrying, onRetryConnection]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Show "back online" message briefly
      setShowBanner(true);
      setTimeout(() => setShowBanner(false), 3000);
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setShowBanner(true);
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Initialize based on current status
    if (!navigator.onLine) {
      setShowBanner(true);
      // Verify offline status since browser events can be unreliable
      checkConnection();
    }
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkConnection]);
  
  if (!showBanner) return null;

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div 
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-center p-2 ${className}`}
        >
          <div 
            className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-md ${
              isOnline ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            {isOnline ? (
              <>
                <FaWifi />
                <span>You're back online</span>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <FaExclamationCircle className="animate-pulse" />
                <span>You're offline. Some features may be limited.</span>
                <button 
                  onClick={checkConnection} 
                  disabled={isRetrying}
                  className="ml-2 bg-white rounded-full p-1.5 text-yellow-700 hover:bg-yellow-50"
                  aria-label="Try to reconnect"
                >
                  <FaSync className={isRetrying ? 'animate-spin' : ''} />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NetworkStatusBanner;

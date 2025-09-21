import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWifi, FaExclamationCircle } from 'react-icons/fa';

interface NetworkStatusBannerProps {
  className?: string;
}

const NetworkStatusBanner = ({ className = '' }: NetworkStatusBannerProps) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showBanner, setShowBanner] = useState(false);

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
    }
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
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
            className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-md ${
              isOnline ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            {isOnline ? (
              <>
                <FaWifi />
                <span>You're back online</span>
              </>
            ) : (
              <>
                <FaExclamationCircle className="animate-pulse" />
                <span>You're offline. Some features may be limited.</span>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NetworkStatusBanner;

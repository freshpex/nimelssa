import { useEffect, useState } from 'react';
import { checkPwaInstallable, showPwaInstallPrompt } from '../utils/pwa';

// Styles for the PWA install button
const styles = {
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px 24px',
    backgroundColor: '#007749',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  },
  buttonHover: {
    backgroundColor: '#00633c'
  },
  icon: {
    width: '24px',
    height: '24px',
  }
};

// Install PWA button component
const InstallPwaButton = () => {
  const [isInstallable, setIsInstallable] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // Check if the app is installable
    const checkInstallable = async () => {
      const result = await checkPwaInstallable();
      setIsInstallable(result);
    };

    checkInstallable();
  }, []);

  const handleInstallClick = async () => {
    const installed = await showPwaInstallPrompt();
    if (installed) {
      setIsInstallable(false);
    }
  };

  if (!isInstallable) {
    return null;
  }

  return (
    <button
      style={{ 
        ...styles.button, 
        ...(isHovered ? styles.buttonHover : {}) 
      }}
      onClick={handleInstallClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <svg 
        style={styles.icon} 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="currentColor"
      >
        <path d="M0 0h24v24H0z" fill="none"/>
        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
      </svg>
      Install App
    </button>
  );
};

export default InstallPwaButton;

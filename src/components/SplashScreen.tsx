import { useEffect, useState } from 'react';

type SplashScreenProps = {
  minDisplayTime?: number;
};

const SplashScreen = ({ minDisplayTime = 2000 }: SplashScreenProps) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Ensure the splash screen is displayed for at least minDisplayTime milliseconds
    const timer = setTimeout(() => {
      setShow(false);
    }, minDisplayTime);

    return () => clearTimeout(timer);
  }, [minDisplayTime]);

  if (!show) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        transition: 'opacity 0.5s',
      }}
    >
      <img
        src="/icons/icon-192x192.png"
        alt="NIMELSSA"
        style={{
          width: '120px',
          height: '120px',
          marginBottom: '20px',
          animation: 'pulse 1.5s infinite',
        }}
      />
      <h1
        style={{
          color: '#007749',
          fontFamily: 'Arial, sans-serif',
          fontSize: '24px',
          fontWeight: 'bold',
        }}
      >
        NIMELSSA Voting
      </h1>
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(0.95); }
            50% { transform: scale(1.05); }
            100% { transform: scale(0.95); }
          }
        `}
      </style>
    </div>
  );
};

export default SplashScreen;

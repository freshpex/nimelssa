import React from 'react';
import nimelsaLogo from '../../assets/images/nimelssa.png';

interface LogoProps {
  width?: number | string;
  height?: number | string;
  className?: string;
}

const NimelsaLogo: React.FC<LogoProps> = ({ 
  width = 100, 
  height = 100, 
  className = '' 
}) => {
  return (
    <img 
      src={nimelsaLogo} 
      alt="NIMELSSA Logo" 
      width={width} 
      height={height} 
      className={className}
    />
  );
};

export default NimelsaLogo;

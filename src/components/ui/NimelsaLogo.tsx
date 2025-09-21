import React from 'react';

interface LogoProps {
  className?: string;
}

const NimelsaLogo: React.FC<LogoProps> = ({ className = 'h-10 w-auto' }) => {
  return (
    <svg 
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="200" height="200" rx="12" fill="#007749" />
      <path
        d="M40 50H50L70 110H71L91 50H101V150H91V70H90L72 120H69L51 70H50V150H40V50Z"
        fill="white"
      />
      <path
        d="M150 60C143.333 53.3333 133 50 120 50C106 50 99 55.6667 99 67C99 82.3333 120 82.3333 120 97C120 104.333 115 108 105 108C98.3333 108 91.6667 106 85 102V112C92.3333 116 99.6667 118 107 118C120.333 118 130 111.667 130 99C130 84.3333 109 83.6667 109 69C109 60.3333 114.333 56 125 56C133 56 141 58.6667 149 64V60Z"
        fill="#00247D"
      />
      
      {/* Laboratory Flask */}
      <path
        d="M145 135C145 143.284 138.284 150 130 150H120C111.716 150 105 143.284 105 135C105 129.5 109 125 115 120L118 110H132L135 120C141 125 145 129.5 145 135Z"
        fill="white"
      />
      <path
        d="M138 125C135 121.5 131 118.5 126 115L124 110H126L130 116C135 119 140 124 140 130C140 135.523 135.523 140 130 140H120C114.477 140 110 135.523 110 130C110 124 115 119 120 116L124 110H116L114 115C109 118.5 105 121.5 102 125C100 127.5 100 131 100 135C100 146.046 108.954 155 120 155H130C141.046 155 150 146.046 150 135C150 131 150 127.5 148 125C146 122.5 142 119 138 125Z"
        fill="#00247D"
      />
      
      {/* Bubbles in flask */}
      <circle cx="120" cy="125" r="3" fill="white" />
      <circle cx="130" cy="130" r="2" fill="white" />
      <circle cx="125" cy="135" r="4" fill="white" />
    </svg>
  );
};

export default NimelsaLogo;

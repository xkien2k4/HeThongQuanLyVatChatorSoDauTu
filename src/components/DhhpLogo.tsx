import React from 'react';

interface DhhpLogoProps {
  className?: string;
  size?: number | string;
}

export const DhhpLogo: React.FC<DhhpLogoProps> = ({ className = 'w-10 h-10', size }) => {
  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full drop-shadow-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Circle Border */}
        <circle cx="100" cy="100" r="97" fill="#FFFFFF" stroke="#0077C0" strokeWidth="6" />
        
        {/* Middle Blue Circle */}
        <circle cx="100" cy="100" r="70" fill="#0088CC" />
        
        {/* SVG Arc Text Paths */}
        <defs>
          {/* Top Arc for Vietnamese Text (Clockwise) */}
          <path
            id="dhhp-top-arc"
            d="M 28 100 A 72 72 0 0 1 172 100"
            fill="none"
          />
          {/* Bottom Arc for English Text (Clockwise from bottom left to bottom right) */}
          <path
            id="dhhp-bottom-arc"
            d="M 24 100 A 76 76 0 0 0 176 100"
            fill="none"
          />
        </defs>

        {/* Top Text: ĐẠI HỌC HẢI PHÒNG in Red-Orange */}
        <text
          fill="#D83818"
          fontSize="14.5"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="2.5"
        >
          <textPath href="#dhhp-top-arc" startOffset="50%" textAnchor="middle">
            • ĐẠI HỌC HẢI PHÒNG •
          </textPath>
        </text>

        {/* Bottom Text: HAIPHONG UNIVERSITY in Navy Blue */}
        <text
          fill="#005A9C"
          fontSize="12.5"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="1.8"
        >
          <textPath href="#dhhp-bottom-arc" startOffset="50%" textAnchor="middle">
            HAIPHONG UNIVERSITY
          </textPath>
        </text>

        {/* Center Blue Circle Inner Border Accent */}
        <circle cx="100" cy="100" r="69" stroke="#FFFFFF" strokeWidth="1.5" fill="none" opacity="0.6" />

        {/* Center Emblem: Stylized Interlocking H (Yellow) and P (Orange-Red) with White Open Book */}
        <g transform="translate(100, 96)">
          {/* Yellow H Left Leg and Cross */}
          <path
            d="M -18 -32 L -7 -32 L -22 25 L -33 25 Z"
            fill="#FBB03B"
            stroke="#D97706"
            strokeWidth="0.8"
          />
          
          {/* Yellow H Right Section / Flag */}
          <path
            d="M -7 -32 L 3 -32 L -2 6 L 16 6 C 24 6 28 9 28 14 C 28 20 22 23 15 23 L -7 23 Z"
            fill="#FBB03B"
            stroke="#D97706"
            strokeWidth="0.8"
          />

          {/* Red-Orange P Loop Intersecting */}
          <path
            d="M -30 -14 L 14 -14 C 28 -14 36 -6 36 6 C 36 17 27 24 14 24 L -18 24 L -15 12 L 12 12 C 19 12 24 8 24 5 C 24 1 19 -3 12 -3 L -27 -3 Z"
            fill="#E03816"
            stroke="#B91C1C"
            strokeWidth="0.8"
          />

          {/* Open Book / Waves Base */}
          <g transform="translate(0, 31)">
            {/* Book Base / Stand */}
            <path
              d="M -42 0 C -20 5 -5 2 0 4 C 5 2 20 5 42 0 C 40 4 36 7 28 8 C 14 8 5 6 0 8 C -5 6 -14 8 -28 8 C -36 7 -40 4 -42 0 Z"
              fill="#FFFFFF"
              stroke="#006699"
              strokeWidth="1"
            />
            {/* Underline base bar */}
            <path
              d="M -40 -3 L 40 -3 L 38 -1 L -38 -1 Z"
              fill="#FFFFFF"
            />
          </g>
        </g>
      </svg>
    </div>
  );
};

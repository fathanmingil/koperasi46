import React, { useState } from 'react';

interface SMKN46LogoProps {
  className?: string;
  size?: number;
}

export default function SMKN46Logo({ className = '', size = 120 }: SMKN46LogoProps) {
  const [useFallback, setUseFallback] = useState(false);

  if (!useFallback) {
    return (
      <img
        src="https://www.smkn46jaktim.sch.id/storage/setting/logo.png"
        width={size}
        height={size}
        alt="Logo SMKN 46 Jakarta"
        className={`object-contain select-none ${className}`}
        referrerPolicy="no-referrer"
        onError={() => {
          // Fallback to custom SVG vector if the live file doesn't exist
          setUseFallback(true);
        }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 1. Pentagonal Shield Background of SMKN 46 Jakarta */}
      <polygon
        points="100,8 191,76 156,183 44,183 9,76"
        fill="#9db4f3"
        stroke="#1e293b"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {/* 2. Arc Path for Text "SEKOLAH MENENGAH KEJURUAN NEGERI" */}
      <path
        id="archPath"
        d="M 28,88 A 75,75 0 0,1 172,88"
        fill="none"
        stroke="transparent"
      />
      
      {/* Curved Text aligned to the top inside arch */}
      <text className="font-sans font-bold select-none" fill="#ffffff" style={{ fontSize: '10px', letterSpacing: '0.4px' }}>
        <textPath href="#archPath" startOffset="50%" textAnchor="middle">
          SEKOLAH MENENGAH KEJURUAN NEGERI
        </textPath>
      </text>

      {/* 3. Golden Rice Stalk (Left Side) */}
      <g stroke="#1e293b" strokeWidth="1">
        {/* Stem */}
        <path d="M 45,152 C 30,130 35,90 48,65" fill="none" stroke="#ffd700" strokeWidth="2.5" />
        {/* Grains */}
        <path d="M 48,65 C 44,63 42,65 41,68 C 42,72 45,71 48,65 Z" fill="#ffd700" />
        <path d="M 46,74 C 40,71 38,74 38,78 C 40,81 43,80 46,74 Z" fill="#ffd700" />
        <path d="M 43,84 C 36,81 34,84 34,88 C 36,91 39,90 43,84 Z" fill="#ffd700" />
        <path d="M 41,94 C 33,91 31,94 31,98 C 33,101 37,100 41,94 Z" fill="#ffd700" />
        <path d="M 40,104 C 32,102 29,105 29,109 C 32,112 36,110 40,104 Z" fill="#ffd700" />
        <path d="M 40,114 C 32,112 29,115 29,119 C 32,122 36,120 40,114 Z" fill="#ffd700" />
        <path d="M 41,124 C 34,123 31,126 31,130 C 33,132 37,130 41,124 Z" fill="#ffd700" />
        <path d="M 43,134 C 37,133 34,136 34,140 C 36,142 39,140 43,134 Z" fill="#ffd700" />
        <path d="M 46,144 C 40,143 38,146 38,150 C 40,152 43,150 46,144 Z" fill="#ffd700" />
      </g>

      {/* 4. Cotton Sprig (Right Side) */}
      <g stroke="#1e293b" strokeWidth="1">
        {/* Stem */}
        <path d="M 155,152 C 170,130 165,90 152,65" fill="none" stroke="#22c55e" strokeWidth="2.5" />
        {/* Cotton Buds (White clouds with green sepals) */}
        {/* Bud 1 */}
        <g transform="translate(152, 65)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 2 */}
        <g transform="translate(158, 75)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 3 */}
        <g transform="translate(162, 86)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 4 */}
        <g transform="translate(164, 98)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 5 */}
        <g transform="translate(164, 110)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 6 */}
        <g transform="translate(162, 122)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 7 */}
        <g transform="translate(158, 134)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
        {/* Bud 8 */}
        <g transform="translate(152, 144)">
          <path d="M -5,-5 C -8,-2 -8,2 -5,5 C -2,8 2,8 5,5 C 8,2 8,-2 5,-5 Z" fill="#ffffff" />
          <path d="M -6,0 C -6,4 0,6 0,6 C 0,6 6,4 6,0 Z" fill="#22c55e" opacity="0.8" />
        </g>
      </g>

      {/* 5. Central Landmark Monas (The National Monument) */}
      <g stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round">
        {/* Pedestal base - Step 1 */}
        <polygon points="76,146 124,146 120,136 80,136" fill="#1e293b" />
        {/* Pedestal base - Step 2 */}
        <polygon points="84,136 116,136 112,126 88,126" fill="#1e293b" strokeWidth="2" />
        {/* Pedestal base - Step 3 (The cupola) */}
        <polygon points="86,126 114,126 109,114 91,114" fill="#ffffff" strokeWidth="2" />

        {/* Main Obelisk Shaft */}
        <polygon points="96,114 104,114 102,46 98,46" fill="#1e293b" />

        {/* Top Flame of Independence (Red torch flame) */}
        <path
          d="M 100,24 C 95,35 99,46 100,46 C 101,46 105,35 100,24 Z"
          fill="#ef4444"
          stroke="#1e293b"
          strokeWidth="1.5"
        />
      </g>

      {/* 6. Elegant Open Book & "46" Digit */}
      <g transform="translate(100, 88)">
        {/* White Book pages background shape */}
        <path
          d="M -24,4 C -12,-4 -2,-1 0,3 C 2,-1 12,-4 24,4 L 20,18 C 10,12 2,12 0,15 C -2,12 -10,12 -20,18 Z"
          fill="#ffffff"
          stroke="#1e293b"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Middle seam */}
        <line x1="0" y1="3" x2="0" y2="15" stroke="#1e293b" strokeWidth="2.5" />
        
        {/* Digits 4 and 6 on left and right pages */}
        <text
          x="-11"
          y="13"
          textAnchor="middle"
          fill="#1e293b"
          className="font-sans font-extrabold select-none"
          style={{ fontSize: '12px' }}
        >
          4
        </text>
        <text
          x="11"
          y="13"
          textAnchor="middle"
          fill="#1e293b"
          className="font-sans font-extrabold select-none"
          style={{ fontSize: '12px' }}
        >
          6
        </text>
      </g>

      {/* 7. Bottom Sash / Ribbon "JAKARTA" */}
      <g>
        {/* White sash banner outline and shadow */}
        <polygon
          points="40,162 160,162 170,178 155,178 100,172 45,178 30,178"
          fill="#ffffff"
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text
          x="100"
          y="173"
          textAnchor="middle"
          fill="#1e293b"
          className="font-sans font-extrabold select-none tracking-wider"
          style={{ fontSize: '10px' }}
        >
          JAKARTA
        </text>
      </g>
    </svg>
  );
}

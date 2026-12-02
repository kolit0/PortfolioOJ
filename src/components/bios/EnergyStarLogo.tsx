import React from 'react';

interface EnergyStarLogoProps {
  className?: string;
}

export const EnergyStarLogo: React.FC<EnergyStarLogoProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`select-none inline-flex flex-col items-end ${className}`}
      aria-label="Energy Star EPA Pollution Preventer"
    >
      <svg
        viewBox="0 0 236 116"
        className="w-24 sm:w-44 md:w-48 h-auto max-w-full"
        role="img"
        aria-hidden="true"
      >
        {/* Top sweeping yellow arc connecting left base to star */}
        <path
          d="M 18 76 C 12 40, 44 10, 96 10 C 138 10, 174 28, 192 52"
          fill="none"
          stroke="#eef03e"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Cursive "energy" script */}
        <path
          d="M 24 72
             C 30 70, 42 61, 41 55
             C 40 50, 31 53, 28 62
             C 25 72, 34 77, 45 70
             C 51 66, 55 56, 57 52
             L 53 73
             C 57 62, 65 51, 71 52
             C 76 53, 72 67, 76 72
             C 80 76, 89 67, 94 59
             C 98 52, 91 50, 86 57
             C 82 64, 86 74, 96 71
             C 103 69, 108 58, 111 52
             C 114 47, 119 49, 116 56
             C 113 62, 114 71, 121 71
             C 127 71, 134 61, 138 54
             C 141 49, 132 49, 128 57
             C 125 63, 129 70, 137 67
             C 142 65, 145 57, 147 52
             L 141 79
             C 138 89, 126 91, 125 83
             C 124 76, 136 69, 152 63
             L 160 53
             L 156 71
             C 159 64, 166 53, 172 53
             C 175 53, 172 68, 165 82
             C 161 90, 154 90, 155 83
             C 156 75, 170 67, 184 62"
          fill="none"
          stroke="#eef03e"
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 5-pointed Energy Star outline on the right */}
        <polygon
          points="196,24 203,46 226,46 207,60 214,82 196,68 178,82 185,60 166,46 189,46"
          fill="none"
          stroke="#eef03e"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* EPA green divider line */}
        <line
          x1="8"
          y1="91"
          x2="228"
          y2="91"
          stroke="#3ad13a"
          strokeWidth="2.5"
        />

        {/* EPA POLLUTION PREVENTER */}
        <text
          x="118"
          y="109"
          textAnchor="middle"
          fill="#3ad13a"
          fontSize="13.5"
          fontWeight="700"
          letterSpacing="1.1"
          fontFamily="'IBM Plex Mono', 'VT323', monospace"
        >
          EPA POLLUTION PREVENTER
        </text>
      </svg>
    </div>
  );
};

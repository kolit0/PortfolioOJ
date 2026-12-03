import React from 'react';

export const WIN98_RAISED =
  'bg-[#c0c0c0] border-2 border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] border-b-[#404040] shadow-[inset_-1px_-1px_0_#808080,inset_1px_1px_0_#dfdfdf]';

export const WIN98_SUNKEN =
  'bg-[#ffffff] border-2 border-t-[#808080] border-l-[#808080] border-r-[#ffffff] border-b-[#ffffff] shadow-[inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]';

export const WIN98_SCANLINE_BG: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, rgba(192,192,192,0.18) 1px, rgba(192,192,192,0.18) 2px)',
  backgroundColor: '#c8c6c0'
};

interface Win98GroupBoxProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const Win98GroupBox: React.FC<Win98GroupBoxProps> = ({
  title,
  children,
  className = ''
}) => {
  return (
    <fieldset
      className={`min-w-0 border border-[#808080] shadow-[1px_1px_0_#ffffff,inset_1px_1px_0_#ffffff] px-2.5 pb-2.5 pt-1.5 ${className}`}
    >
      <legend className="px-1.5 text-[11px] font-bold text-[#1a1a1a] tracking-tight">
        {title}
      </legend>
      {children}
    </fieldset>
  );
};

interface Win98ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const Win98Button: React.FC<Win98ButtonProps> = ({
  children,
  className = '',
  active = false,
  disabled,
  ...rest
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`px-2.5 py-1 text-[11px] font-bold text-[#111] select-none transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        active
          ? 'bg-[#b4b4b4] border-2 border-t-[#404040] border-l-[#404040] border-r-[#ffffff] border-b-[#ffffff]'
          : 'bg-[#c0c0c0] border-2 border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] border-b-[#404040] shadow-[inset_-1px_-1px_0_#808080] active:border-t-[#404040] active:border-l-[#404040] active:border-r-[#ffffff] active:border-b-[#ffffff] active:shadow-none'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

interface SegmentedMeterProps {
  value: number; // 0-100
  segments?: number;
  label?: string | number;
  fillColor?: string;
}

export const SegmentedMeter: React.FC<SegmentedMeterProps> = ({
  value,
  segments = 10,
  label,
  fillColor = '#000080'
}) => {
  const filledCount = Math.max(1, Math.round((Math.min(100, Math.max(0, value)) / 100) * segments));

  return (
    <div className="flex items-center gap-1.5 min-w-0 max-w-full">
      <div className="flex items-center gap-[2px] bg-[#b8b8b8] border border-t-[#808080] border-l-[#808080] border-r-[#ffffff] border-b-[#ffffff] p-[2px] shrink-0">
        {Array.from({ length: segments }).map((_, idx) => (
          <span
            key={idx}
            className="w-[4.5px] h-[9px] block"
            style={{
              backgroundColor: idx < filledCount ? fillColor : '#d4d0c8'
            }}
          />
        ))}
      </div>
      {label !== undefined && (
        <span className="text-[10px] font-mono text-[#333] leading-none shrink-0">[{label}]</span>
      )}
    </div>
  );
};

interface PixelMonitorIconProps {
  accent?: 'green' | 'gold' | 'cyan';
  size?: number;
}

export const PixelMonitorIcon: React.FC<PixelMonitorIconProps> = ({
  accent = 'green',
  size = 34
}) => {
  const screenColors = {
    green: { bg: '#16a34a', highlight: '#4ade80', dark: '#14532d' },
    gold: { bg: '#eab308', highlight: '#fef08a', dark: '#854d0e' },
    cyan: { bg: '#0284c7', highlight: '#38bdf8', dark: '#0c4a6e' }
  }[accent];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      {/* Monitor outer bezel */}
      <rect x="3" y="4" width="26" height="20" fill="#d4d0c8" stroke="#404040" strokeWidth="1.5" />
      <line x1="4" y1="5" x2="28" y2="5" stroke="#ffffff" strokeWidth="1" />
      <line x1="4" y1="5" x2="4" y2="23" stroke="#ffffff" strokeWidth="1" />
      {/* Inner CRT screen */}
      <rect x="6" y="7" width="20" height="13" fill={screenColors.bg} stroke="#404040" strokeWidth="1" />
      <rect x="7" y="8" width="18" height="3" fill={screenColors.highlight} opacity="0.65" />
      <rect x="8" y="13" width="10" height="2" fill={screenColors.dark} opacity="0.45" />
      {/* Power LED */}
      <rect x="24" y="21.5" width="2" height="1.5" fill="#16a34a" />
      {/* Stand */}
      <rect x="13" y="24" width="6" height="3" fill="#808080" />
      <rect x="9" y="27" width="14" height="2" fill="#d4d0c8" stroke="#404040" strokeWidth="1" />
    </svg>
  );
};

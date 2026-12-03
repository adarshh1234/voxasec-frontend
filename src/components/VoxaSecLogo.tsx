import React from 'react';

interface VoxaSecLogoProps {
  size?: number;
  variant?: 'full' | 'shield';
  theme?: 'dark' | 'light';
  className?: string;
}

/**
 * Official VoxaSec Brand Logo:
 * - variant="full": Red open-frame, shield with checkmark, VOXASEC wordmark, and red dot.
 * - variant="shield": Compact shield with checkmark icon.
 */
export function VoxaSecLogo({
  size = 32,
  variant = 'shield',
  theme = 'dark',
  className = '',
}: VoxaSecLogoProps) {
  const wordmarkColor = theme === 'light' ? '#080808' : '#FFFFFF';

  if (variant === 'full') {
    const height = size;
    const width = Math.round(size * 3.6);
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 230 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="VoxaSec"
        className={className}
      >
        {/* Open-right Red Frame */}
        <path
          d="M54 17V4H4V60H54V47"
          stroke="#F4433B"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Shield Outline */}
        <path
          d="M27 17L39 21.8V30.8C39 38.4 33.9 44.4 27 46.6C20.1 44.4 15 38.4 15 30.8V21.8L27 17Z"
          stroke="#F4433B"
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        {/* Checkmark */}
        <path
          d="M21.5 31.2L25.4 35.1L32.8 27.5"
          stroke="#F4433B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* VOXASEC Wordmark */}
        <text
          x="52"
          y="41"
          fill={wordmarkColor}
          fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          fontSize="27"
          fontWeight="600"
          letterSpacing="3.5"
        >
          VOXASEC
        </text>
        {/* Red Accent Dot */}
        <circle cx="218" cy="41" r="5" fill="#F4433B" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="VoxaSec Shield"
      className={className}
    >
      <path
        d="M20 4L33 9.2V19.2C33 27.6 27.5 34.2 20 36.6C12.5 34.2 7 27.6 7 19.2V9.2L20 4Z"
        fill="rgba(244, 67, 59, 0.08)"
        stroke="#F4433B"
        strokeWidth="2.4"
        strokeLinejoin="miter"
      />
      <path
        d="M14.2 20.2L18.3 24.3L26 16.4"
        stroke="#F4433B"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

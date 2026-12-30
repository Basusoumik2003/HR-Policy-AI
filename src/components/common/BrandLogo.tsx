import React from 'react';
import { COLORS } from '../../theme/colors';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  subtitle,
  size = 'md',
}) => {
  const isSmall = size === 'sm';

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none min-w-0 max-w-full">
      <div
        className={`${
          isSmall ? 'w-8 h-8 rounded-[8px]' : 'w-8 h-8 sm:w-9 sm:h-9 rounded-[10px]'
        } bg-[#F7FAF7] border border-[#E3E9DD] grid place-items-center shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={isSmall ? 'block w-5 h-5' : 'block w-5 h-5 sm:w-6 sm:h-6'}
        >
          {/* Rounded policy document body with folded top-right corner */}
          <path
            d="M8.5 3.5H18.2L25 10.3V24.5C25 26.7091 23.2091 28.5 21 28.5H8.5C6.29086 28.5 4.5 26.7091 4.5 24.5V7.5C4.5 5.29086 6.29086 3.5 8.5 3.5Z"
            fill={COLORS.primary}
          />
          {/* Folded corner flap in mint */}
          <path
            d="M18.2 3.5V8.3C18.2 9.40457 19.0954 10.3 20.2 10.3H25L18.2 3.5Z"
            fill={COLORS.mint}
          />
          {/* Subtle clause lines */}
          <path
            d="M9.5 14.5H16.5M9.5 19H18.5"
            stroke="#F7FAF7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Soft off-white halo behind AI sparkle */}
          <circle cx="23.5" cy="23.5" r="6" fill="#F7FAF7" />
          {/* 4-point AI assistant sparkle */}
          <path
            d="M23.5 18.4L24.75 22.25L28.6 23.5L24.75 24.75L23.5 28.6L22.25 24.75L18.4 23.5L22.25 22.25L23.5 18.4Z"
            fill="#0F766E"
          />
        </svg>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 leading-none min-w-0">
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-[#DAE7C7] text-[#08482D] font-display font-bold leading-none tracking-[-0.02em] ${
                isSmall ? 'text-xs' : 'text-xs sm:text-sm'
              }`}
            >
              HR
            </span>
            <span
              className={`font-display font-normal leading-none tracking-[-0.02em] text-[#101410] ${
                isSmall ? 'text-lg' : 'text-lg sm:text-xl'
              }`}
            >
              Clause
            </span>
          </div>
          {subtitle && (
            <span className="text-xs font-medium text-[#5E5E61] mt-1 truncate">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

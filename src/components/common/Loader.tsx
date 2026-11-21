import React from 'react';
import { BrandLogo } from './BrandLogo';

export type LoaderSize = 'sm' | 'md' | 'lg';
export type LoaderTone = 'primary' | 'light';

export interface LoaderProps {
  size?: LoaderSize;
  tone?: LoaderTone;
  label?: string;
  centered?: boolean;
  fullScreen?: boolean;
  showBrand?: boolean;
  className?: string;
}

const SIZE_CONFIG: Record<LoaderSize, { className: string; strokeWidth: number }> = {
  sm: { className: 'w-4 h-4', strokeWidth: 3.5 },
  md: { className: 'w-7 h-7', strokeWidth: 3 },
  lg: { className: 'w-11 h-11', strokeWidth: 2.75 },
};

const TONE_COLORS: Record<LoaderTone, { track: string; arc: string; text: string }> = {
  primary: {
    track: '#DAE7C7',
    arc: '#08482D',
    text: 'text-[#5E5E61]',
  },
  light: {
    track: 'rgba(255, 255, 255, 0.3)',
    arc: '#FFFFFF',
    text: 'text-white',
  },
};

export const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  tone = 'primary',
  label,
  centered = false,
  fullScreen = false,
  showBrand = true,
  className = '',
}) => {
  const { className: sizeClass, strokeWidth } = SIZE_CONFIG[size];
  const colors = TONE_COLORS[tone];

  const spinner = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={`${sizeClass} animate-spin motion-reduce:animate-none shrink-0`}
    >
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke={colors.track}
        strokeWidth={strokeWidth}
      />
      <path
        d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
        stroke={colors.arc}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );

  if (fullScreen) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`min-h-dvh w-full bg-[#F5F8EF] flex flex-col items-center justify-center gap-5 px-4 text-center ${className}`}
      >
        {showBrand && <BrandLogo size="md" />}
        <div className="flex flex-col items-center justify-center gap-3">
          {spinner}
          <p className={`text-sm font-medium ${colors.text}`}>
            {label || 'Loading…'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`${
        centered ? 'w-full flex flex-col sm:flex-row py-6' : 'inline-flex'
      } items-center justify-center gap-2.5 ${className}`}
    >
      {spinner}
      {label ? (
        <span className={`text-xs sm:text-sm font-medium ${colors.text}`}>
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading…</span>
      )}
    </div>
  );
};

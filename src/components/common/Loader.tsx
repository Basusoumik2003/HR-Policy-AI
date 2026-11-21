import React from 'react';
import { BrandLogo } from './BrandLogo';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'primary' | 'light';
  label?: string;
  fullScreen?: boolean;
  showBrand?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoaderProps['size']>, string> = {
  sm: 'w-4 h-4 border-2',
  md: 'w-7 h-7 border-[2.5px]',
  lg: 'w-10 h-10 border-[3px]',
};

const TONE_RING_CLASSES: Record<NonNullable<LoaderProps['tone']>, string> = {
  primary: 'border-[#DAE7C7] border-t-[#08482D]',
  light: 'border-white/35 border-t-white',
};

export const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  tone = 'primary',
  label,
  fullScreen = false,
  showBrand = true,
  className = '',
}) => {
  const spinner = (
    <span
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} ${TONE_RING_CLASSES[tone]} rounded-full animate-spin motion-reduce:animate-none shrink-0 inline-block`}
    />
  );

  if (fullScreen) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`min-h-dvh w-full bg-[#F5F8EF] flex flex-col items-center justify-center gap-5 px-4 ${className}`}
      >
        {showBrand && <BrandLogo size="md" />}
        <div className="flex flex-col items-center gap-3">
          {spinner}
          <p className="text-sm font-medium text-[#5E5E61]">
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
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      {spinner}
      {label ? (
        <span
          className={`text-xs sm:text-sm font-medium ${
            tone === 'light' ? 'text-white' : 'text-[#5E5E61]'
          }`}
        >
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading…</span>
      )}
    </div>
  );
};

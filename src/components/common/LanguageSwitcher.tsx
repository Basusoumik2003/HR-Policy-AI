import React from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { SupportedLanguage } from '../../types';

interface LanguageSwitcherProps {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
  compact?: boolean;
}

const LANGUAGES: { value: SupportedLanguage; label: string }[] = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'हिन्दी (Hindi)' },
  { value: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  return (
    <div className="relative inline-flex items-center">
      <Globe className="w-4 h-4 text-[#08482D] absolute left-3 pointer-events-none" />
      <select
        aria-label="Select response language"
        value={value}
        onChange={(e) => onChange(e.target.value as SupportedLanguage)}
        className={`appearance-none rounded-full bg-white border border-[#E3E9DD] text-[#101410] font-medium hover:border-[#CFD9C6] focus:outline-none focus:border-[#08482D] focus:ring-2 focus:ring-[#08482D]/10 cursor-pointer transition-all duration-150 ${
          compact ? 'h-9 pl-8.5 pr-7 text-xs' : 'h-10 sm:h-9 pl-9 pr-8 text-[13px]'
        }`}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.value} value={lang.value}>
            {lang.label}
          </option>
        ))}
      </select>
      <ChevronDown className="w-3.5 h-3.5 text-[#6F7570] absolute right-2.5 pointer-events-none" />
    </div>
  );
};

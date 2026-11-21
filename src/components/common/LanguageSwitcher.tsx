import React from 'react';
import { Globe } from 'lucide-react';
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
      <Globe className="w-3.5 h-3.5 text-[#08482D] absolute left-3 pointer-events-none" />
      <select
        aria-label="Select response language"
        value={value}
        onChange={(e) => onChange(e.target.value as SupportedLanguage)}
        className={`appearance-none rounded-full bg-white border border-[#E3E9DD] text-[#101410] font-medium focus:outline-none focus:border-[#08482D] cursor-pointer transition-colors ${
          compact ? 'h-8 pl-8 pr-6 text-[12.5px]' : 'h-9 pl-8 pr-7 text-[13px]'
        }`}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.value} value={lang.value}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

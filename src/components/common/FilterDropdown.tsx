import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface FilterOption {
  label: string;
  value: string;
}

interface FilterDropdownProps {
  label?: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  value,
  options,
  onChange,
  className = '',
}) => {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <select
        aria-label={label || 'Filter'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none h-[42px] sm:h-10 pl-3.5 pr-9 rounded-[11px] bg-white border border-[#E3E9DD] text-[13.5px] font-medium text-[#101410] focus:outline-none focus:border-[#08482D] cursor-pointer transition-colors w-full"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 text-[#5E5E61] absolute right-3 pointer-events-none" />
    </div>
  );
};

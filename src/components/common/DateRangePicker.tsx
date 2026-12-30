import React from 'react';
import { Calendar } from 'lucide-react';

interface DateRangePickerProps {
  from: string;
  to: string;
  onChangeFrom: (val: string) => void;
  onChangeTo: (val: string) => void;
  label?: string;
  className?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  from,
  to,
  onChangeFrom,
  onChangeTo,
  label = 'Date range',
  className = '',
}) => {
  return (
    <div
      aria-label={label}
      className={`control-field flex flex-wrap sm:inline-flex items-center gap-1.5 px-3 py-1 sm:py-0 w-full sm:w-auto ${className}`}
    >
      <Calendar className="w-4 h-4 text-[#6F7570] shrink-0" />
      <input
        type="date"
        aria-label={`${label} start`}
        value={from}
        onChange={(e) => onChangeFrom(e.target.value)}
        className="bg-transparent text-[13px] text-[#101410] focus:outline-none tabular-nums flex-1 min-w-[112px] sm:flex-none sm:w-[118px]"
      />
      <span className="text-[#6F7570] shrink-0">–</span>
      <input
        type="date"
        aria-label={`${label} end`}
        value={to}
        onChange={(e) => onChangeTo(e.target.value)}
        className="bg-transparent text-[13px] text-[#101410] focus:outline-none tabular-nums flex-1 min-w-[112px] sm:flex-none sm:w-[118px]"
      />
    </div>
  );
};

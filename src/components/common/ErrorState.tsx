import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import Button from '@mui/material/Button';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load this view',
  description = 'Something interrupted the request. Try again or refresh the view.',
  onRetry,
}) => {
  return (
    <div className="bg-white border border-[#F2C7C7] rounded-[14px] py-10 px-6 text-center flex flex-col items-center">
      <div className="w-11 h-11 rounded-[12px] bg-[#FCEAEA] text-[#C74646] flex items-center justify-center mb-3">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <h3 className="font-display font-bold text-heading-sm text-[#101410]">{title}</h3>
      <p className="text-sm text-[#5E5E61] mt-1 max-w-md leading-relaxed">{description}</p>
      {onRetry && (
        <Button
          variant="outlined"
          onClick={onRetry}
          startIcon={<RotateCcw className="w-4 h-4" />}
          sx={{ mt: 2.5 }}
        >
          Retry
        </Button>
      )}
    </div>
  );
};

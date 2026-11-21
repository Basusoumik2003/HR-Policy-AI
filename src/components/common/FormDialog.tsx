import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { X } from 'lucide-react';

interface FormDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg';
  fullScreenOnMobile?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const FormDialog: React.FC<FormDialogProps> = ({
  open,
  title,
  subtitle,
  maxWidth = 'sm',
  fullScreenOnMobile = false,
  onClose,
  children,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      fullScreen={fullScreenOnMobile && isMobile}
      scroll="paper"
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.5,
          px: { xs: 2, sm: 3 },
          py: { xs: 1.75, sm: 2 },
          borderBottom: '1px solid #E3E9DD',
          flexShrink: 0,
        }}
      >
        <div className="min-w-0">
          <span className="font-display font-bold text-heading-md text-[#101410] block break-anywhere">
            {title}
          </span>
          {subtitle && (
            <span className="text-[12.5px] sm:text-[13px] font-normal text-[#5E5E61] block mt-1 break-anywhere">
              {subtitle}
            </span>
          )}
        </div>
        <IconButton
          aria-label="Close dialog"
          onClick={onClose}
          sx={{
            color: '#5E5E61',
            width: 40,
            height: 40,
            flexShrink: 0,
            mt: -0.5,
            mr: -0.5,
            '&:hover': { backgroundColor: '#EDF3E4', color: '#08482D' },
          }}
        >
          <X className="w-4 h-4" />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 2.5 },
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
};

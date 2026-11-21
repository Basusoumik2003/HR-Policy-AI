import React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { TYPOGRAPHY } from '../../theme/typography';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
  confirmDisabled?: boolean;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
  onCancel,
  children,
  confirmDisabled = false,
}) => {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth scroll="paper">
      <DialogTitle
        sx={{
          fontFamily: TYPOGRAPHY.fontDisplay,
          fontWeight: 700,
          fontSize: TYPOGRAPHY.fluidHeading.dialog,
          px: { xs: 2.25, sm: 3 },
          pt: { xs: 2.25, sm: 2.5 },
          pb: 1,
        }}
      >
        {title}
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 2.25, sm: 3 }, pb: 1.5 }}>
        <p className="text-[14px] text-[#5E5E61] leading-relaxed break-anywhere">{description}</p>
        {children && <div className="mt-4">{children}</div>}
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 2.25, sm: 3 },
          pb: { xs: 2.25, sm: 2.5 },
          pt: 1.5,
          gap: 1.25,
          flexDirection: { xs: 'column-reverse', sm: 'row' },
          '& > :not(style) ~ :not(style)': {
            marginLeft: { xs: 0, sm: '8px' },
          },
        }}
      >
        <Button
          variant="outlined"
          onClick={onCancel}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          disabled={confirmDisabled}
          onClick={onConfirm}
          sx={{
            width: { xs: '100%', sm: 'auto' },
            ...(tone === 'danger'
              ? {
                  backgroundColor: '#C74646',
                  '&:hover': { backgroundColor: '#AD3838' },
                }
              : {}),
          }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

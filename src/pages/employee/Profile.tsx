import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Lock } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/common/PageHeader';
import { UserAvatar } from '../../components/common/UserAvatar';
import { useApp } from '../../contexts/AppContext';
import { SupportedLanguage } from '../../types';
import { formatDate } from '../../utils/formatters';

const profileSchema = z.object({
  preferredLanguage: z.enum(['English', 'Hindi', 'Kannada']),
  phoneExtension: z.string().max(30, 'Phone extension is too long').optional(),
  emailNotifications: z.boolean(),
  policyDigest: z.boolean(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export const EmployeeProfilePage: React.FC = () => {
  const { currentUser, language, updateEmployeePreferences } = useApp();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      preferredLanguage: language,
      phoneExtension: currentUser.phoneExtension || '',
      emailNotifications: currentUser.emailNotifications ?? true,
      policyDigest: currentUser.policyDigest ?? true,
    },
  });

  const onSubmit = (values: ProfileFormValues) => {
    updateEmployeePreferences({
      preferredLanguage: values.preferredLanguage as SupportedLanguage,
      phoneExtension: values.phoneExtension,
      emailNotifications: values.emailNotifications,
      policyDigest: values.policyDigest,
    });
  };

  const employmentFields = [
    { label: 'Full Name', value: currentUser.name },
    { label: 'Employee ID', value: currentUser.employeeId },
    { label: 'Company Email', value: currentUser.email },
    { label: 'Department', value: currentUser.department },
    { label: 'Designation', value: currentUser.designation },
    { label: 'Reporting Manager', value: currentUser.reportingManager },
    { label: 'Joining Date', value: formatDate(currentUser.joiningDate) },
    { label: 'Work Location', value: currentUser.workLocation || 'Bengaluru — Hybrid' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="Review your verified employment record and manage personal assistant preferences."
        breadcrumbs={[{ label: 'Employee', to: '/employee/dashboard' }, { label: 'My Profile' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Verified Read-Only Employment Details */}
        <section className="lg:col-span-7 bg-white border border-[#E3E9DD] rounded-[16px] p-5 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5 sm:gap-4 pb-5 mb-5 border-b border-[#EFF3EB]">
            <UserAvatar
              name={currentUser.name}
              photoURL={currentUser.photoURL}
              color={currentUser.avatarColor}
              size={64}
            />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-heading-lg text-[#101410]">
                {currentUser.name}
              </h2>
              <p className="text-[14px] text-[#5E5E61] mt-0.5">
                {currentUser.designation} · {currentUser.department}
              </p>
              <span className="inline-flex items-center justify-center sm:justify-start gap-1 text-[12px] font-medium text-[#08482D] mt-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Employment records are HRIS-verified and read-only</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {employmentFields.map((field) => (
              <div
                key={field.label}
                className="p-3.5 rounded-[12px] bg-[#FAFBF7] border border-[#E3E9DD] min-w-0"
              >
                <p className="text-[12px] font-medium text-[#5E5E61]">{field.label}</p>
                <p className="text-[14px] font-semibold text-[#101410] mt-0.5 tabular-nums break-anywhere">
                  {field.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Editable Personal Preferences */}
        <section className="lg:col-span-5 bg-white border border-[#E3E9DD] rounded-[16px] p-5 sm:p-6 min-w-0">
          <h2 className="font-display font-bold text-heading-md text-[#101410]">
            Personal Preferences
          </h2>
          <p className="text-[13.5px] text-[#5E5E61] mt-1 mb-5">
            Customize your default AI response language and notification delivery.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Controller
              name="preferredLanguage"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Preferred Language"
                  {...field}
                  sx={{ '& .MuiOutlinedInput-root': { minHeight: 46 } }}
                >
                  <MenuItem value="English">English</MenuItem>
                  <MenuItem value="Hindi">हिन्दी (Hindi)</MenuItem>
                  <MenuItem value="Kannada">ಕನ್ನಡ (Kannada)</MenuItem>
                </TextField>
              )}
            />

            <TextField
              fullWidth
              size="small"
              label="Contact Extension (Optional)"
              {...register('phoneExtension')}
              error={Boolean(errors.phoneExtension)}
              helperText={errors.phoneExtension?.message}
              sx={{ '& .MuiOutlinedInput-root': { minHeight: 46 } }}
            />

            <div className="pt-1 space-y-1.5 flex flex-col">
              <Controller
                name="emailNotifications"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label={
                      <span className="text-[13.5px] text-[#101410]">
                        Email alerts for HR ticket replies
                      </span>
                    }
                  />
                )}
              />
              <Controller
                name="policyDigest"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label={
                      <span className="text-[13.5px] text-[#101410]">
                        Monthly summary of updated HR policies
                      </span>
                    }
                  />
                )}
              />
            </div>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={!isDirty}
              sx={{ mt: 2, minHeight: 48 }}
            >
              Save Preferences
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
};

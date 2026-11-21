import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, ShieldCheck, User, UserCog } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Loader } from '../../components/common/Loader';
import { useApp } from '../../contexts/AppContext';
import { UserRole } from '../../types';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid company email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ROLES: {
  role: UserRole;
  title: string;
  user: string;
  desc: string;
  target: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'employee',
    title: 'Employee',
    user: 'Alex Rivera · Senior Frontend Engineer',
    desc: 'Ask policy questions in English, Hindi or Kannada, inspect source citations, and track HR tickets.',
    target: '/employee/dashboard',
    icon: <User className="w-4 h-4" />,
  },
  {
    role: 'hr_admin',
    title: 'HR Admin',
    user: 'Maya Lin · HR Policy Manager',
    desc: 'Manage policy documents, review approvals, respond to employee tickets, and audit query feedback.',
    target: '/admin/dashboard',
    icon: <UserCog className="w-4 h-4" />,
  },
  {
    role: 'super_admin',
    title: 'Super Admin',
    user: 'Vikram Rao · VP of People Systems',
    desc: 'Full governance access including RBAC permissions matrix, audit trails, and AI retrieval settings.',
    target: '/admin/dashboard',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [signingInTarget, setSigningInTarget] = useState<'form' | UserRole | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'alex.rivera@hrclause.io',
      password: 'hrclause-demo',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    if (signingInTarget) return;
    setSigningInTarget('form');
    const inferredRole: UserRole = values.email.includes('vikram')
      ? 'super_admin'
      : values.email.includes('maya') || values.email.includes('hr')
      ? 'hr_admin'
      : 'employee';
    window.setTimeout(() => {
      login(values.email, inferredRole);
      navigate(inferredRole === 'employee' ? '/employee/dashboard' : '/admin/dashboard');
    }, 280);
  };

  const handleQuickEnter = (role: UserRole, target: string) => {
    if (signingInTarget) return;
    setSigningInTarget(role);
    window.setTimeout(() => {
      login('', role);
      navigate(target);
    }, 260);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start"
    >
      {/* Sign-in Card: Full width below 768px, centered via fluid grid tracks on md+ */}
      <section className="col-span-1 md:col-start-3 md:col-span-8 lg:col-start-4 lg:col-span-6 w-full min-w-0 bg-white border border-[#E3E9DD] rounded-2xl p-5 sm:p-8 grid grid-cols-1 gap-5">
        <div className="grid grid-cols-1 gap-2">
          <span className="justify-self-start inline-flex items-center px-3 py-1 rounded-full bg-[#DAE7C7] text-[#08482D] text-xs font-medium mb-1">
            Single-Company HR Workspace
          </span>
          <h1 className="font-display font-bold text-heading-hero text-[#101410] text-balance break-anywhere">
            Sign in to HR Clause
          </h1>
          <p className="text-sm sm:text-base text-[#5E5E61] leading-relaxed">
            Access company policy guidance, document citations, and HR support tickets.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4" noValidate>
          <TextField
            fullWidth
            id="login-email"
            label="Work Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            sx={{
              '& .MuiOutlinedInput-root': {
                minHeight: '3rem',
              },
            }}
          />

          <TextField
            fullWidth
            id="login-password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            {...register('password')}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            sx={{
              '& .MuiOutlinedInput-root': {
                minHeight: '3rem',
              },
            }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      sx={{ width: '2.5rem', height: '2.5rem', color: '#5E5E61' }}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={Boolean(signingInTarget)}
            endIcon={signingInTarget === 'form' ? undefined : <ArrowRight className="w-4 h-4" />}
            sx={{
              minHeight: '3rem',
              py: 1.35,
              mt: 0.5,
              fontSize: '0.9375rem',
              '&.Mui-disabled': {
                backgroundColor: '#08482D',
                color: '#FFFFFF',
                opacity: 0.85,
              },
            }}
          >
            {signingInTarget === 'form' ? (
              <Loader size="sm" tone="light" label="Signing in…" />
            ) : (
              'Continue to Workspace'
            )}
          </Button>
        </form>

        <p className="text-xs text-[#5E5E61] pt-4 border-t border-[#EFF3EB] leading-relaxed break-anywhere">
          Frontend simulation mode — no backend credentials required. Pick any role below to explore
          immediately.
        </p>
      </section>

      {/* Instant Role Explorer: Stacked full-width buttons below 768px, 3-column grid on md+ */}
      <section className="col-span-1 md:col-span-12 w-full min-w-0 bg-[#FAFBF7] border border-[#E3E9DD] rounded-2xl p-5 sm:p-7 grid grid-cols-1 gap-4">
        <div className="grid grid-cols-1 gap-1.5">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1">
            <h2 className="font-display font-bold text-heading-lg text-[#101410]">
              Instant Role Explorer
            </h2>
            <span className="font-note text-2xl text-[#08482D] -rotate-2 justify-self-start sm:justify-self-end">
              Try all 3 roles!
            </span>
          </div>
          <p className="text-sm text-[#5E5E61] leading-relaxed">
            Jump straight into any portal with pre-seeded illustrative policies, chats, and tickets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 items-stretch">
          {DEMO_ROLES.map((item) => {
            const isLoadingRole = signingInTarget === item.role;
            return (
              <button
                key={item.role}
                type="button"
                disabled={Boolean(signingInTarget)}
                onClick={() => handleQuickEnter(item.role, item.target)}
                className="w-full h-full min-w-0 text-left bg-white border border-[#E3E9DD] hover:border-[#08482D] hover:bg-[#FCFDF9] disabled:opacity-70 rounded-xl p-4 transition-colors group grid grid-cols-1 content-between gap-3"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF2DF] text-[#08482D] grid place-items-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-[#101410] group-hover:text-[#08482D] leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#5E5E61] truncate">{item.user}</p>
                  </div>
                  {isLoadingRole ? (
                    <Loader size="sm" className="mt-1" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[#5E5E61] group-hover:text-[#08482D] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#5E5E61] leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
};

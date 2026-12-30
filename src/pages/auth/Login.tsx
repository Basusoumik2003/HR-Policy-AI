import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { motion } from 'framer-motion';
import { CheckCircle2, FileCheck2, Lock, MessageSquareText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Loader } from '../../components/common/Loader';
import { useApp } from '../../contexts/AppContext';

const WORKSPACE_HIGHLIGHTS = [
  {
    icon: <MessageSquareText className="w-4 h-4" />,
    title: 'Saved Policy Conversations',
    description: 'Resume multilingual HR policy Q&A threads across sessions and devices.',
  },
  {
    icon: <FileCheck2 className="w-4 h-4" />,
    title: 'Approved Policy Knowledge Base',
    description: 'Every answer is grounded in verified, HR-approved policy documents.',
  },
  {
    icon: <Lock className="w-4 h-4" />,
    title: 'Verified Identity & Access Control',
    description: 'Secure sign-in protects private HR tickets, profile preferences, and admin controls.',
  },
];

export const LoginPage: React.FC = () => {
  const { authReady, isAuthenticated, currentRole, signIn } = useApp();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (authReady && isAuthenticated) {
      navigate(currentRole === 'employee' ? '/employee/dashboard' : '/admin/dashboard', {
        replace: true,
      });
    }
  }, [authReady, isAuthenticated, currentRole, navigate]);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    if (signingIn) return;
    setSigningIn(true);
    const role = await signIn(email, password);
    setSigningIn(false);
    if (role) {
      navigate(role === 'employee' ? '/employee/dashboard' : '/admin/dashboard', {
        replace: true,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-start"
    >
      {/* Sign-in Card: Full width below 768px, centered via fluid grid tracks on md+ */}
      <section className="col-span-1 md:col-start-3 md:col-span-8 lg:col-start-4 lg:col-span-6 w-full min-w-0 bg-white border border-[#E3E9DD] rounded-[16px] p-5 sm:p-7 grid grid-cols-1 gap-5">
        <div className="grid grid-cols-1 gap-2">
          <span className="justify-self-start inline-flex items-center px-3 py-1 rounded-full bg-[#DAE7C7] text-[#08482D] text-xs font-medium mb-0.5">
            Single-Company HR Workspace
          </span>
          <h1 className="font-display font-bold text-heading-hero text-[#101410] text-balance break-anywhere">
            Sign in to HR Clause
          </h1>
          <p className="text-sm text-[#5E5E61] leading-relaxed">
            Sign in securely to access approved company policies, saved AI
            conversations, and HR support tickets.
          </p>
        </div>

        <form className="grid grid-cols-1 gap-3.5" onSubmit={handleSignIn}>
          <TextField label="Work email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required fullWidth />
          <TextField label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" inputProps={{ minLength: 8 }} required fullWidth />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={signingIn || !authReady}
            sx={{
              minHeight: '3.25rem',
              py: 1.5,
              fontSize: '0.95rem',
              '&.Mui-disabled': {
                backgroundColor: '#08482D',
                color: '#FFFFFF',
                opacity: 0.85,
              },
            }}
          >
            {signingIn ? (
              <Loader size="sm" tone="light" label="Signing in…" />
            ) : (
              <span className="inline-flex items-center justify-center gap-2.5">
                <span>Sign in to workspace</span>
              </span>
            )}
          </Button>

          <div className="flex items-center gap-2 text-xs text-[#5E5E61] bg-[#FAFBF7] border border-[#E3E9DD] rounded-xl px-3.5 py-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#08482D] shrink-0" />
            <span>
              Your profile, policy chats, and support tickets are persisted securely to your
              account.
            </span>
          </div>
        </form>
      </section>

      {/* Workspace Highlights */}
      <section className="col-span-1 md:col-span-12 w-full min-w-0 bg-[#FAFBF7] border border-[#E3E9DD] rounded-[14px] p-5 sm:p-6 grid grid-cols-1 gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1">
          <h2 className="font-display font-bold text-heading-lg text-[#101410]">
            What awaits inside your portal
          </h2>
          <span className="font-note text-xl text-[#08482D] -rotate-2 justify-self-start sm:justify-self-end">
            Synced in real time
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {WORKSPACE_HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="w-full h-full min-w-0 bg-white border border-[#E3E9DD] rounded-[12px] p-4 grid grid-cols-1 content-start gap-2.5 transition-all duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[10px] bg-[#EAF2DF] text-[#08482D] grid place-items-center shrink-0">
                  {item.icon}
                </div>
                <p className="text-sm font-semibold text-[#101410] leading-snug">
                  {item.title}
                </p>
              </div>
              <p className="text-[13px] text-[#5E5E61] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
};

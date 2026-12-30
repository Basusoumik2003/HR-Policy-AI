import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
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
    description: 'Google Sign-In secures private HR tickets, profile preferences, and admin controls.',
  },
];

export const LoginPage: React.FC = () => {
  const { authReady, isAuthenticated, currentRole, signInWithGoogle } = useApp();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (authReady && isAuthenticated) {
      navigate(currentRole === 'employee' ? '/employee/dashboard' : '/admin/dashboard', {
        replace: true,
      });
    }
  }, [authReady, isAuthenticated, currentRole, navigate]);

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    const role = await signInWithGoogle();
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
            Use your Google account to securely access approved company policies, saved AI
            conversations, and HR support tickets.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          <Button
            type="button"
            variant="contained"
            fullWidth
            disabled={signingIn || !authReady}
            onClick={handleGoogleSignIn}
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
              <Loader size="sm" tone="light" label="Signing in with Google…" />
            ) : (
              <span className="inline-flex items-center justify-center gap-2.5">
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#FFFFFF"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.38-1.56 4.05-5.27 4.05-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 3.91 14.68 3 12.17 3 7.1 3 3 7.1 3 12.28s4.1 9.28 9.17 9.28c5.3 0 8.81-3.73 8.81-8.98 0-.6-.06-1.06-.15-1.48h.52z"
                  />
                </svg>
                <span>Continue with Google</span>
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
        </div>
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

import React from 'react';
import Button from '@mui/material/Button';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'An unexpected error occurred while loading your HR Clause workspace.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed.error?.includes('Quota exceeded')) {
        friendly =
          'Daily database quota has been reached. Quota resets tomorrow, or an administrator can upgrade the project plan.';
      } else if (parsed.error?.includes('Missing or insufficient permissions')) {
        friendly =
          'Your account does not have permission to perform this action. Please sign in with an authorized account or return to your portal.';
      }
    } catch {
      if (error.message.includes('Quota exceeded')) {
        friendly = 'Daily database quota has been reached. Please try again tomorrow.';
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-dvh w-full bg-[#F5F8EF] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E3E9DD] rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="flex justify-center">
            <BrandLogo size="sm" />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FCEAEA] text-[#C74646] mx-auto flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display font-bold text-heading-md text-[#101410]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5E5E61] leading-relaxed">{this.state.message}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Button
              variant="contained"
              startIcon={<RotateCcw className="w-4 h-4" />}
              onClick={() => window.location.reload()}
              fullWidth
            >
              Reload Workspace
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              fullWidth
            >
              Return Home
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

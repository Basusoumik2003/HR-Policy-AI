import { useEffect, useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Loader } from './components/common/Loader';
import { ToastNotifications } from './components/common/ToastNotifications';
import { AppProvider } from './contexts/AppContext';
import { AppRoutes } from './routes/AppRoutes';
import { appTheme } from './theme/theme';

export default function App() {
  const [booting, setBooting] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (!booting) return;
    const timer = window.setTimeout(() => setBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, [booting]);

  return (
    <ErrorBoundary>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <MotionConfig reducedMotion="user">
          <AppProvider>
            <BrowserRouter>
              <AnimatePresence>
                {booting && (
                  <motion.div
                    key="app-boot-loader"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="fixed inset-0 z-50"
                  >
                    <Loader fullScreen size="lg" label="Loading HR Clause…" />
                  </motion.div>
                )}
              </AnimatePresence>
              <AppRoutes />
              <ToastNotifications />
            </BrowserRouter>
          </AppProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

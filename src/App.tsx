import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter } from 'react-router-dom';
import { ToastNotifications } from './components/common/ToastNotifications';
import { AppProvider } from './contexts/AppContext';
import { AppRoutes } from './routes/AppRoutes';
import { appTheme } from './theme/theme';

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <BrowserRouter>
            <AppRoutes />
            <ToastNotifications />
          </BrowserRouter>
        </AppProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

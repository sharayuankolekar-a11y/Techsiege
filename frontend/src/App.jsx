import { BrowserRouter } from 'react-router-dom';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AuthProvider } from './context/AuthContext';
import { CommunicationProvider } from './context/CommunicationContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        <CommunicationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CommunicationProvider>
      </AuthProvider>
    </AccessibilityProvider>
  );
}

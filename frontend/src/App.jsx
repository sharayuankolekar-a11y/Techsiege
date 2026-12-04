import { BrowserRouter } from 'react-router-dom';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { CommunicationProvider } from './context/CommunicationContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <AccessibilityProvider>
      <CommunicationProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CommunicationProvider>
    </AccessibilityProvider>
  );
}

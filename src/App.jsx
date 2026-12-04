import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { CommunicationProvider } from './context/CommunicationContext';
import { AccessibilitySettingsPage } from './pages/AccessibilitySettingsPage';
import { LandingPage } from './pages/LandingPage';
import { PatientDashboard } from './pages/PatientDashboard';
import { StaffDashboard } from './pages/StaffDashboard';

export default function App() {
  return (
    <AccessibilityProvider>
      <CommunicationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/patient" element={<PatientDashboard />} />
            <Route path="/staff" element={<StaffDashboard />} />
            <Route path="/accessibility" element={<AccessibilitySettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CommunicationProvider>
    </AccessibilityProvider>
  );
}

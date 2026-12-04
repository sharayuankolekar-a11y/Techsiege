import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AccessibilitySettingsPage } from '../pages/AccessibilitySettingsPage';
import { AdhdSupportPage } from '../pages/AdhdSupportPage';
import { AutismSupportPage } from '../pages/AutismSupportPage';
import { BlindAccessibilityPage } from '../pages/BlindAccessibilityPage';
import { DeafAccessibilityPage } from '../pages/DeafAccessibilityPage';
import { DeafblindAccessibilityPage } from '../pages/DeafblindAccessibilityPage';
import { GeneralHealthPage } from '../pages/GeneralHealthPage';
import { HeartHealthPage } from '../pages/HeartHealthPage';
import { KidneyHealthPage } from '../pages/KidneyHealthPage';
import { KnowledgeHubPage } from '../pages/KnowledgeHubPage';
import { LandingPage } from '../pages/LandingPage';
import { PatientDashboard } from '../pages/PatientDashboard';
import { StaffDashboard } from '../pages/StaffDashboard';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Eight Dedicated User Sections */}
        <Route path="/autism" element={<AutismSupportPage />} />
        <Route path="/adhd" element={<AdhdSupportPage />} />
        <Route path="/blind" element={<BlindAccessibilityPage />} />
        <Route path="/deaf" element={<DeafAccessibilityPage />} />
        <Route path="/deafblind" element={<DeafblindAccessibilityPage />} />
        <Route path="/heart-health" element={<HeartHealthPage />} />
        <Route path="/kidney-health" element={<KidneyHealthPage />} />
        <Route path="/general-health" element={<GeneralHealthPage />} />

        {/* Existing Communication Bridge & Settings Routes */}
        <Route path="/patient" element={<PatientDashboard />} />
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/knowledge-hub" element={<KnowledgeHubPage />} />
        <Route path="/accessibility" element={<AccessibilitySettingsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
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
import { LoginPage } from '../pages/LoginPage';
import { PatientDashboard } from '../pages/PatientDashboard';
import { StaffAccessPage } from '../pages/StaffAccessPage';
import { StaffDashboard } from '../pages/StaffDashboard';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function RootEntry() {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#142B4A] px-4 text-[#FFFFFF]">
        <div className="flex items-center gap-3 rounded-lg border border-[#2C4F7B] bg-[#1B365D] px-5 py-4 text-sm font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
          <span>Loading Accessibility Bridge...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <LandingPage />;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/staff-access" element={<StaffAccessPage />} />

        {/* Eight Dedicated User Sections */}
        <Route path="/autism" element={<AutismSupportPage />} />
        <Route path="/adhd" element={<AdhdSupportPage />} />
        <Route path="/blind" element={<BlindAccessibilityPage />} />
        <Route path="/deaf" element={<DeafAccessibilityPage />} />
        <Route path="/deafblind" element={<DeafblindAccessibilityPage />} />
        <Route path="/heart-health" element={<HeartHealthPage />} />
        <Route path="/kidney-health" element={<KidneyHealthPage />} />
        <Route path="/general-health" element={<GeneralHealthPage />} />

        {/* Protected Role-Based Dashboards */}
        <Route
          path="/patient/dashboard"
          element={
            <ProtectedRoute allowedRole="patient">
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute allowedRole="staff">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Preserve legacy paths via clean role-protected redirects */}
        <Route path="/patient" element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />

        {/* Knowledge Hub & Accessibility Settings */}
        <Route path="/knowledge-hub" element={<KnowledgeHubPage />} />
        <Route path="/accessibility" element={<AccessibilitySettingsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

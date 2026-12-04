import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AccessibilityPanel } from '../components/AccessibilityPanel';
import { MainLayout } from '../layouts/MainLayout';

export function AccessibilitySettingsPage() {
  const location = useLocation();
  const returnPath = location.state?.from || '/patient';

  return (
    <MainLayout navVariant="landing">
      <div className="border-b border-[#284973] bg-[#142B4A] text-[#FFFFFF]">
        <div className="mx-auto w-full max-w-4xl px-4 py-7 sm:px-6">
          <Link
            to={returnPath}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DDF3F0] hover:text-[#FFFFFF] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to previous view</span>
          </Link>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
            Display &amp; Audio Preferences
          </h1>
          <p className="mt-1.5 text-sm text-[#C6D4E3]">
            Personalize text size, contrast, motion, speech output, and language. Preferences apply immediately across every workspace.
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <AccessibilityPanel />
      </div>
    </MainLayout>
  );
}

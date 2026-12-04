import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

export function MainLayout({ children, navVariant = 'landing' }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6F8] text-[#172B3A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#142B4A] focus:px-4 focus:py-2 text-sm font-semibold text-[#FFFFFF]"
      >
        Skip to main content
      </a>

      <Navbar variant={navVariant} />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>

      <Footer />
    </div>
  );
}

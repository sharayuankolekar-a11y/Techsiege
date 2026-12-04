import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Ear,
  Eye,
  Hand,
  Hospital,
  MessageSquare,
  MessageSquareText,
  Send,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ACCESSIBILITY_NEEDS } from '../data/communicationOptions';

const NEED_ICON_MAP = {
  MessageSquare,
  Ear,
  Eye,
  Hand,
  Brain,
};

const STEPS = [
  {
    number: '1',
    title: 'Express your need.',
    description:
      'Tap clear pictogram cards, type a custom message, or use voice dictation where supported.',
    Icon: Send,
  },
  {
    number: '2',
    title: 'Receive a clear response.',
    description:
      'Staff read your request immediately and reply in plain, calm language you can read or listen to.',
    Icon: MessageSquareText,
  },
  {
    number: '3',
    title: 'Confirm what happens next.',
    description:
      'Tap I Understand, hear it repeated, request a simpler explanation, or clarify if needed.',
    Icon: CheckCircle2,
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="landing" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-[#0F294A]">
              <ShieldCheck className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
              Inclusive Healthcare &amp; Public-Service Communication
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#0F294A] sm:text-5xl">
              Communication Without Barriers.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              An inclusive communication platform that helps everyone express
              their needs, understand responses and communicate independently.
            </p>
          </div>

          {/* Two prominent action cards */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="ab-card flex flex-col justify-between rounded-2xl p-6 shadow-sm sm:p-8">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                  <UserRound className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-slate-900">
                  Patient / Visitor
                </h2>
                <p className="mt-2 text-base leading-relaxed text-slate-600">
                  Express your needs in a way that works for you.
                </p>
              </div>

              <div className="mt-7">
                <Link
                  to="/patient"
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66] sm:w-auto"
                >
                  <span>Start Communicating</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="ab-card flex flex-col justify-between rounded-2xl p-6 shadow-sm sm:p-8">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                  <Hospital className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-slate-900">
                  Hospital / Staff
                </h2>
                <p className="mt-2 text-base leading-relaxed text-slate-600">
                  Understand requests and respond clearly.
                </p>
              </div>

              <div className="mt-7">
                <Link
                  to="/staff"
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D7A73] px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0b655f] sm:w-auto"
                >
                  <span>Open Staff Dashboard</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Three Steps Section */}
        <section
          id="how-it-works"
          className="border-y border-slate-200 bg-white py-12 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F294A]">
                How Accessibility Bridge Works
              </h2>
              <p className="mt-2 text-base text-slate-600">
                Three calm, guided steps designed for high-stress clinical and
                public-service environments.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.Icon;
                return (
                  <div
                    key={step.number}
                    className="ab-card rounded-2xl p-6 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0F294A]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Step {step.number}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      {step.number}. {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Supported Accessibility Needs */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F294A]">
                Designed for Diverse Accessibility Needs
              </h2>
              <p className="mt-2 text-base text-slate-600">
                Flexible communication modes and adjustable display controls
                work together on desktop, tablet, and mobile.
              </p>
            </div>

            <Link
              to="/accessibility"
              className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-[#0D7A73] hover:underline"
            >
              <span>Customize Display Settings</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ACCESSIBILITY_NEEDS.map((need) => {
              const Icon = NEED_ICON_MAP[need.iconName] || MessageSquare;
              return (
                <div
                  key={need.id}
                  className="ab-card rounded-2xl p-5 shadow-xs"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {need.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {need.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:px-6">
          <p className="font-medium">
            Accessibility Bridge &middot; Inclusive Communication Prototype (Local Demo Session)
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/patient" className="font-semibold text-[#0F294A] hover:underline">
              Patient View
            </Link>
            <Link to="/staff" className="font-semibold text-[#0F294A] hover:underline">
              Staff Dashboard
            </Link>
            <Link to="/accessibility" className="font-semibold text-[#0D7A73] hover:underline">
              Accessibility Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

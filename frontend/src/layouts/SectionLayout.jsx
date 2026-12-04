import { Link } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';
import { MainLayout } from './MainLayout';

export function SectionLayout({ categoryId, children }) {
  const category =
    PLATFORM_CATEGORIES.find((item) => item.id === categoryId) ||
    PLATFORM_CATEGORIES[0];

  return (
    <MainLayout>
      {/* Section Header Banner */}
      <section
        aria-labelledby="section-page-title"
        className={`border-b border-slate-200 bg-gradient-to-b ${category.gradient}`}
      >
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#0F294A] transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <Link
              to="/accessibility"
              state={{ from: category.route }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
              <span>Display &amp; Audio Settings</span>
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${category.accentBorder} ${category.accentBg} ${category.accentText}`}
            >
              <CategoryIcon name={category.iconName} className="h-7 w-7" />
            </span>

            <div className="max-w-3xl">
              <span
                className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold ${category.badgeBg}`}
              >
                {category.group}
              </span>
              <h1
                id="section-page-title"
                className="mt-2 text-2xl font-bold tracking-tight text-[#0F294A] sm:text-4xl"
              >
                {category.title}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                {category.description}
              </p>
            </div>
          </div>

          {/* Quick Section Switcher */}
          <nav
            aria-label="Switch between support sections"
            className="mt-6 flex gap-2 overflow-x-auto pb-1"
          >
            {PLATFORM_CATEGORIES.map((item) => {
              const active = item.id === category.id;
              return (
                <Link
                  key={item.id}
                  to={item.route}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#0F294A] bg-[#0F294A] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{item.shortTitle}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Section Main Content */}
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </div>
    </MainLayout>
  );
}

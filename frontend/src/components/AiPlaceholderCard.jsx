export function AiPlaceholderCard({
  title,
  modulePath,
  description,
  plannedCapabilities = [],
  safetyNote,
}) {
  return (
    <section
      aria-label={`${title} integration architecture`}
      className="border-t border-[#E1E8ED] pt-8"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base font-semibold text-[#172B3A]">{title}</h3>
            <span className="rounded bg-[#DDF3F0] px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6B]">
              Phase 2 Architecture
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#516170]">{description}</p>
        </div>

        <code className="self-start rounded border border-[#E1E8ED] bg-[#FFFFFF] px-2.5 py-1 font-mono text-xs text-[#245B85]">
          {modulePath}
        </code>
      </div>

      {plannedCapabilities.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs text-[#516170] sm:grid-cols-2 lg:grid-cols-3">
          {plannedCapabilities.map((item) => (
            <li key={item} className="flex items-baseline gap-2">
              <span className="text-[#159A96]" aria-hidden="true">&bull;</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {safetyNote && (
        <p className="mt-3 text-xs font-medium text-[#637381]">{safetyNote}</p>
      )}
    </section>
  );
}

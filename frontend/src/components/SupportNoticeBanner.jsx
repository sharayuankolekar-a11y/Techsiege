import { AlertCircle, Info, ShieldAlert } from 'lucide-react';

const TONE_STYLES = {
  info: {
    container: 'border-l-4 border-[#159A96] border border-[#A8DFD8] bg-[#DDF3F0]/65',
    title: 'text-[#0D6E6B]',
    Icon: Info,
    iconColor: 'text-[#0D6E6B]',
  },
  caution: {
    container: 'border-l-4 border-[#8A5300] border border-[#E6CFA0] bg-[#FEF6E6]',
    title: 'text-[#8A5300]',
    Icon: AlertCircle,
    iconColor: 'text-[#8A5300]',
  },
  clinical: {
    container: 'border-l-4 border-[#9E2A22] border border-[#E8B8B4] bg-[#FDF0EF]',
    title: 'text-[#9E2A22]',
    Icon: ShieldAlert,
    iconColor: 'text-[#9E2A22]',
  },
};

export function SupportNoticeBanner({
  tone = 'info',
  title,
  description,
  footnote,
  children,
  role = 'note',
}) {
  const style = TONE_STYLES[tone] || TONE_STYLES.info;
  const Icon = style.Icon;

  return (
    <div
      role={role}
      className={`flex items-start gap-3.5 rounded-xl px-4 py-4 text-sm text-[#172B3A] sm:px-5 ${style.container}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className={`font-bold ${style.title}`}>{title}</p>}
        {description && <p className="leading-relaxed text-[#172B3A]">{description}</p>}
        {footnote && <p className="text-xs font-medium text-[#516170]">{footnote}</p>}
        {children}
      </div>
    </div>
  );
}

import { CheckCircle2, Clock, MessageSquareText, Send } from 'lucide-react';

const STATUS_MAP = {
  sent: {
    label: 'Sent',
    className: 'border-[#CBD6DF] bg-[#E8EEF3] text-[#172B3A]',
    Icon: Send,
  },
  waiting: {
    label: 'Waiting',
    className: 'border-[#E6CFA0] bg-[#FEF6E6] text-[#8A5300]',
    Icon: Clock,
  },
  received: {
    label: 'Response Received',
    className: 'border-[#A8DFD8] bg-[#DDF3F0] text-[#0D6E6B]',
    Icon: MessageSquareText,
  },
  pending: {
    label: 'Pending',
    className: 'border-[#E6CFA0] bg-[#FEF6E6] text-[#8A5300]',
    Icon: Clock,
  },
  responded: {
    label: 'Responded',
    className: 'border-[#A8DFD8] bg-[#DDF3F0] text-[#0D6E6B]',
    Icon: CheckCircle2,
  },
  understood: {
    label: 'Confirmed',
    className: 'border-[#159A96] bg-[#159A96] text-[#FFFFFF]',
    Icon: CheckCircle2,
  },
};

export function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || STATUS_MAP.pending;
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold ${config.className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

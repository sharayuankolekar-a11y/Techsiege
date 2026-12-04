import { CheckCircle2, Clock, MessageSquareText, Send } from 'lucide-react';

const STATUS_MAP = {
  sent: {
    label: 'Request sent',
    className: 'border-sky-200 bg-sky-50 text-[#0F294A]',
    Icon: Send,
  },
  waiting: {
    label: 'Waiting for staff response',
    className: 'border-amber-200 bg-amber-50 text-amber-900',
    Icon: Clock,
  },
  received: {
    label: 'Response received',
    className: 'border-teal-200 bg-teal-50 text-[#0D7A73]',
    Icon: MessageSquareText,
  },
  pending: {
    label: 'Pending',
    className: 'border-amber-200 bg-amber-50 text-amber-900',
    Icon: Clock,
  },
  responded: {
    label: 'Responded',
    className: 'border-teal-200 bg-teal-50 text-[#0D7A73]',
    Icon: CheckCircle2,
  },
  understood: {
    label: 'Confirmed by visitor',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    Icon: CheckCircle2,
  },
};

const STATUS_LABELS = {
  kn: {
    sent: 'ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ', waiting: 'ಸಿಬ್ಬಂದಿಯ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ', received: 'ಉತ್ತರ ಬಂದಿದೆ',
    pending: 'ಬಾಕಿಯಿದೆ', responded: 'ಉತ್ತರಿಸಲಾಗಿದೆ', understood: 'ಬಳಕೆದಾರರು ದೃಢೀಕರಿಸಿದ್ದಾರೆ',
  },
  hi: {
    sent: 'अनुरोध भेजा गया', waiting: 'कर्मचारी के जवाब की प्रतीक्षा', received: 'जवाब मिला',
    pending: 'लंबित', responded: 'जवाब दिया गया', understood: 'उपयोगकर्ता ने पुष्टि की',
  },
};

export function StatusBadge({ status, language = 'en' }) {
  const config = STATUS_MAP[status] || STATUS_MAP.pending;
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{STATUS_LABELS[language]?.[status] || config.label}</span>
    </span>
  );
}

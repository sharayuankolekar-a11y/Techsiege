import {
  Droplets,
  EarOff,
  EyeOff,
  Hand,
  HeartPulse,
  Puzzle,
  Stethoscope,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Puzzle,
  Zap,
  EyeOff,
  EarOff,
  Hand,
  HeartPulse,
  Droplets,
  Stethoscope,
};

export function CategoryIcon({ name, className = 'h-6 w-6', ...props }) {
  const Icon = ICON_MAP[name] || Stethoscope;
  return <Icon className={className} aria-hidden="true" {...props} />;
}

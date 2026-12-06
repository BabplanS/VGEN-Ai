import { Check } from 'lucide-react';

export function SelectionCheck({
  selected,
  size = 'sm',
  showUnselected = true,
  className = '',
}: {
  selected: boolean;
  size?: 'xs' | 'sm' | 'md';
  showUnselected?: boolean;
  className?: string;
}) {
  if (!selected && !showUnselected) return null;

  const sizeMap = {
    xs: { box: 'w-4 h-4', icon: 'w-2.5 h-2.5' },
    sm: { box: 'w-[18px] h-[18px]', icon: 'w-2.5 h-2.5' },
    md: { box: 'w-5 h-5', icon: 'w-3 h-3' },
  };
  const s = sizeMap[size];

  return (
    <span
      aria-hidden="true"
      className={`${s.box} shrink-0 rounded-full flex items-center justify-center transition-all ${
        selected
          ? 'bg-[#0A84FF] text-white shadow-[0_2px_8px_rgba(10,132,255,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]'
          : 'border border-[var(--apple-separator-strong)] bg-black/10'
      } ${className}`}
    >
      {selected && <Check className={`${s.icon} stroke-[3] text-white`} />}
    </span>
  );
}

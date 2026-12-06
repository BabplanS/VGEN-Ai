import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';

export function Toast({ studio }: { studio: StudioState }) {
  const { toast } = studio;
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="apple-sheet fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-full border border-white/[0.14] flex items-center gap-2 text-xs text-[#F5F5F7]"
    >
      {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#30D158] shrink-0" />}
      {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-[#FF9F0A] shrink-0" />}
      {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-[#FF453A] shrink-0" />}
      <span>{toast.message}</span>
    </div>
  );
}

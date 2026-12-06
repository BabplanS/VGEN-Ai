import { RefreshCw } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';

export function GenerationProgressDialog({ studio }: { studio: StudioState }) {
  const { generatingTask } = studio;
  if (!generatingTask) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="apple-sheet w-full max-w-sm rounded-2xl border border-white/[0.12] p-5 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <RefreshCw className="w-4 h-4 text-[#0A84FF] animate-spin shrink-0" />
          <span className="text-xs font-semibold text-[#F5F5F7] truncate">{generatingTask.label}</span>
        </div>
        <div className="h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#64D2FF] to-[#0A84FF] transition-all duration-200"
            style={{ width: `${generatingTask.progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#A1A1A6]">
          <span>AI กำลังประมวลผลตามคำสั่งของคุณ...</span>
          <span className="font-mono tabular-nums text-[#F5F5F7]">{generatingTask.progress}%</span>
        </div>
      </div>
    </div>
  );
}

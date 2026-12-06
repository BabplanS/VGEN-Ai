import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';

export function ConfirmationDialog({ studio }: { studio: StudioState }) {
  const { confirmDialog, setConfirmDialog } = studio;
  if (!confirmDialog) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="apple-sheet w-full max-w-sm rounded-2xl border border-white/[0.12] p-5 space-y-4">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-[#F5F5F7]">{confirmDialog.title}</h3>
          <p className="text-xs text-[#A1A1A6] leading-relaxed">{confirmDialog.message}</p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={() => setConfirmDialog(null)}>
            ยกเลิก
          </Button>
          <Button variant="danger" onClick={confirmDialog.onConfirm}>
            {confirmDialog.confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

import { Sparkles, Wand2, X } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';

export function PromptModal({ studio }: { studio: StudioState }) {
  const {
    promptModal,
    setPromptModal,
    modalPromptText,
    setModalPromptText,
    modalNameText,
    setModalNameText,
    modalInsertIndex,
    setModalInsertIndex,
    activeProject,
    showToast,
  } = studio;

  if (!promptModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (promptModal.requirePrompt && modalPromptText.trim().length < 8) {
            showToast('กรุณาใส่ Prompt อย่างน้อย 8 ตัวอักษร', 'warning');
            return;
          }
          const action = promptModal.onConfirm;
          setPromptModal(null);
          action({ prompt: modalPromptText, name: modalNameText, insertIndex: modalInsertIndex });
        }}
        className="apple-sheet w-full max-w-lg rounded-2xl border border-white/[0.12] p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-[#0A84FF]" /> {promptModal.title}
            </h3>
            <p className="text-[11px] text-[#A1A1A6] mt-1 leading-relaxed">{promptModal.subtitle}</p>
          </div>
          <button
            type="button"
            aria-label="ปิด"
            onClick={() => setPromptModal(null)}
            className="text-[#8E8E93] hover:text-white cursor-pointer p-1 rounded-full hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {promptModal.nameLabel && (
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">{promptModal.nameLabel}</label>
              <input
                value={modalNameText}
                onChange={(e) => setModalNameText(e.target.value)}
                placeholder={promptModal.namePlaceholder}
                className="w-full px-3 py-2 text-xs"
              />
            </div>
          )}

          {promptModal.showInsertPosition && (
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">ตำแหน่งที่จะแทรกฉาก</label>
              <select
                value={modalInsertIndex}
                onChange={(e) => setModalInsertIndex(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs"
              >
                <option value={0}>แทรกไว้หน้าสุด (เป็นฉากที่ 1)</option>
                {activeProject.scenes.map((sc, idx) => (
                  <option key={sc.id} value={idx + 1}>
                    แทรกต่อจากฉากที่ {sc.sceneNumber}: {sc.thaiTitle} (เป็นฉากที่ {idx + 2})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">{promptModal.promptLabel}</label>
            <textarea
              rows={4}
              autoFocus
              value={modalPromptText}
              onChange={(e) => setModalPromptText(e.target.value)}
              placeholder={promptModal.promptPlaceholder}
              required={promptModal.requirePrompt}
              minLength={promptModal.requirePrompt ? 8 : undefined}
              className="w-full p-3 text-xs leading-relaxed"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <span className="text-[11px] text-[#A1A1A6]">
            ค่าใช้จ่าย: <strong className="font-mono tabular-nums text-[#F5F5F7]">{promptModal.creditCostNote ? `${promptModal.creditCostNote} (${promptModal.creditCost} เครดิต)` : `${promptModal.creditCost} เครดิต`}</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setPromptModal(null)}>
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary">
              <Sparkles className="w-3.5 h-3.5" /> {promptModal.confirmLabel}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

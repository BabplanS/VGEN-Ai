import { Film, Plus, X } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import type { AspectRatio } from '../types/domain';
import { Button } from '../components/Button';
import { VisualStylePicker } from '../components/VisualStylePicker';

export function NewProjectModal({ studio }: { studio: StudioState }) {
  const { newProjectModal, setNewProjectModal, newPrjForm, setNewPrjForm, handleCreateProject } = studio;
  if (!newProjectModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <form
        onSubmit={handleCreateProject}
        className="apple-sheet w-full max-w-2xl rounded-2xl border border-white/[0.12] p-5 space-y-4 my-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-2">
              <Film className="w-4 h-4 text-[#0A84FF]" /> สร้างโปรเจกต์ภาพยนตร์ใหม่
            </h3>
            <p className="text-[11px] text-[#A1A1A6] mt-0.5">
              สร้างโปรเจกต์ก่อน แล้วกำหนดแนวเรื่องและรายละเอียดในหน้าตั้งค่า
            </p>
          </div>

          <button
            type="button"
            aria-label="ปิด"
            onClick={() => setNewProjectModal(false)}
            className="text-[#8E8E93] hover:text-white cursor-pointer p-1 rounded-full hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">ชื่อโปรเจกต์</label>
            <input
              value={newPrjForm.name}
              onChange={(e) => setNewPrjForm({ ...newPrjForm, name: e.target.value })}
              placeholder="เช่น ตำนานกระบี่เทพ, นีโอบางกอก 2099..."
              className="w-full px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">แนวเรื่อง</label>
            <input
              value={newPrjForm.genre}
              onChange={(e) => setNewPrjForm({ ...newPrjForm, genre: e.target.value, autoGenre: false })}
              placeholder="เช่น ไซไฟลึกลับ, แฟนตาซีผจญภัย..."
              className="w-full px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">ความยาววิดีโอ (1 – 90 นาที)</label>
              <input
                type="number"
                min={1}
                max={90}
                value={newPrjForm.durationMinutes}
                onChange={(e) =>
                  setNewPrjForm({
                    ...newPrjForm,
                    durationMinutes: Math.max(1, Math.min(90, Number(e.target.value) || 1)),
                  })
                }
                className="w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">ภาษา</label>
              <select
                value={newPrjForm.language}
                onChange={(e) => setNewPrjForm({ ...newPrjForm, language: e.target.value as 'Thai' | 'English' })}
                className="w-full px-3 py-2 text-xs"
              >
                <option value="Thai">ภาษาไทย</option>
                <option value="English">ภาษาอังกฤษ</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">อัตราส่วนภาพ</label>
              <select
                value={newPrjForm.aspectRatio}
                onChange={(e) => setNewPrjForm({ ...newPrjForm, aspectRatio: e.target.value as AspectRatio })}
                className="w-full px-3 py-2 text-xs"
              >
                {['2.39:1', '16:9', '9:16', '1:1'].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <VisualStylePicker
            value={newPrjForm.visualStyle}
            onChange={(style) => setNewPrjForm({ ...newPrjForm, visualStyle: style })}
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <span className="text-[11px] text-[#A1A1A6]">
            หลังสร้างโปรเจกต์ คุณจะใส่ Prompt ในหน้าตั้งค่า ก่อนให้ AI สร้างโครงเรื่อง
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setNewProjectModal(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary" disabled={Boolean(studio.generatingTask)}>
              <Plus className="w-3.5 h-3.5" /> สร้างโปรเจกต์
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

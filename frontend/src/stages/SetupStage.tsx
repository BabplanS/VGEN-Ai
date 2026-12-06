import type { StudioState } from '../hooks/useStudioState';
import type { AspectRatio } from '../types/domain';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { VisualStylePicker } from '../components/VisualStylePicker';

export function SetupStage({ studio }: { studio: StudioState }) {
  const { activeProject, updateActiveProject, goNextStage, handleGenerateStory, generatingTask } = studio;
  const hasStory = activeProject.story.acts.length > 0;
  const promptReady = activeProject.initialPrompt.trim().length >= 8;
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">ตั้งค่าโปรเจกต์และรูปแบบการผลิต</h2>
          <p className="text-xs text-[#A1A1A6] mt-0.5">ตั้งค่าพื้นฐานของภาพยนตร์ สไตล์ภาพ ความยาว และอัตราส่วนหน้าจอ</p>
        </div>
        <StatusBadge status={activeProject.stageStatuses.setup} />
      </div>

      <div className="apple-card grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
        <div>
          <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">ชื่อโปรเจกต์</label>
          <input
            value={activeProject.name}
            onChange={(e) => updateActiveProject((p) => ({ ...p, name: e.target.value }))}
            className="w-full px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">แนวภาพยนตร์</label>
          <input
            value={activeProject.genre}
            onChange={(e) => updateActiveProject((p) => ({ ...p, genre: e.target.value }))}
            className="w-full px-3 py-2 text-xs"
          />
        </div>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">ความยาว (1 – 90 นาที)</label>
            <input
              type="number"
              min={1}
              max={90}
              value={activeProject.durationMinutes}
              onChange={(e) =>
                updateActiveProject((p) => ({
                  ...p,
                  durationMinutes: Math.max(1, Math.min(90, Number(e.target.value) || 1)),
                }))
              }
              className="w-full px-3 py-2 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">ภาษา</label>
            <select
              value={activeProject.language}
              onChange={(e) => updateActiveProject((p) => ({ ...p, language: e.target.value as 'Thai' | 'English' }))}
              className="w-full px-3 py-2 text-xs"
            >
              <option value="Thai">ภาษาไทย</option>
              <option value="English">ภาษาอังกฤษ</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">อัตราส่วนภาพ</label>
            <select
              value={activeProject.aspectRatio}
              onChange={(e) => updateActiveProject((p) => ({ ...p, aspectRatio: e.target.value as AspectRatio }))}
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

        <div className="md:col-span-2">
          <VisualStylePicker
            value={activeProject.visualStyle}
            onChange={(style) => updateActiveProject((p) => ({ ...p, visualStyle: style }))}
          />
        </div>

        {!hasStory && (
          <div className="md:col-span-2 border-t border-white/[0.08] pt-4">
            <div className="mb-2 flex items-end justify-between gap-3">
              <div>
                <label htmlFor="setup-story-prompt" className="text-xs font-semibold text-[#F5F5F7]">
                  เล่าไอเดียเรื่องที่อยากสร้าง
                </label>
                <p className="mt-1 text-[11px] text-[#A1A1A6]">
                  บอกพล็อต แนว อารมณ์ หรือองค์ประกอบสำคัญ แล้ว AI จะสร้างเรื่องแบ่งเป็น Chapter ให้ตามความยาวที่ตั้งไว้
                </p>
              </div>
              <span className="shrink-0 text-[10px] tabular-nums text-[#8E8E93]">
                {activeProject.initialPrompt.trim().length} ตัวอักษร
              </span>
            </div>
            <textarea
              id="setup-story-prompt"
              rows={5}
              value={activeProject.initialPrompt}
              onChange={(event) => updateActiveProject((project) => ({ ...project, initialPrompt: event.target.value }))}
              placeholder="ตัวอย่าง: อยากได้เรื่องแฟนตาซีผจญภัยเกี่ยวกับซุนหงอคง โทนยิ่งใหญ่แต่มีมุกตลก เล่าเส้นทางจากกำเนิดจนเริ่มเดินทางไปชมพูทวีป และให้ตัวละครเติบโตจากการเรียนรู้ความรับผิดชอบ..."
              className="w-full resize-y px-3 py-2.5 text-xs leading-relaxed"
            />
            <p className="mt-1.5 text-[10px] text-[#8E8E93]">อย่างน้อย 8 ตัวอักษร เพื่อให้ AI เข้าใจโจทย์เรื่อง</p>
          </div>
        )}

        <div className="md:col-span-2 flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <span className="text-[11px] text-[#A1A1A6]">
            {hasStory ? 'มีโครงเรื่องแล้ว กลับไปอ่านและปรับต่อใน AI Story Director' : 'AI จะสร้างโครงเรื่องก่อนเปิดหน้า AI Story Director'}
          </span>
          <Button
            variant="primary"
            size="md"
            disabled={Boolean(generatingTask) || (!hasStory && !promptReady)}
            onClick={() => hasStory ? goNextStage() : void handleGenerateStory(activeProject.initialPrompt)}
          >
            {hasStory ? 'ไปยัง AI Story Director' : 'สร้างโครงเรื่องและไปต่อ'}
          </Button>
        </div>
      </div>
    </div>
  );
}

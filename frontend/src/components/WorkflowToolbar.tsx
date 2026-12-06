import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';

export function WorkflowToolbar({ studio }: { studio: StudioState }) {
  const {
    navSection,
    activeStage,
    setActiveStage,
    STAGE_ORDER,
    STAGE_LABEL_MAP,
    currentStageIndex,
    goPrevStage,
    goNextStage,
    handleStartExport,
    projects,
    activeProject,
  } = studio;

  if (navSection !== 'workspace' || projects.length === 0) return null;

  return (
    <div className="apple-vibrancy-bar h-13 min-h-[52px] shrink-0 border-b border-white/[0.09] px-4 lg:px-5 flex items-center justify-between gap-3">
      <Button size="xs" variant="secondary" disabled={currentStageIndex === 0} onClick={goPrevStage}>
        <ChevronLeft className="w-3.5 h-3.5" /> ย้อนกลับ
      </Button>

      <div className="flex items-center gap-3 min-w-0">
        <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.05] border border-white/[0.08]">
          {STAGE_ORDER.map((stage, idx) => {
            const isActive = stage === activeStage;
            const isPast = idx < currentStageIndex;
            const isStoryLocked = stage === 'story' && activeProject.story.acts.length === 0;
            return (
              <button
                key={stage}
                type="button"
                title={isStoryLocked ? 'ใส่ Prompt และสร้างโครงเรื่องจากหน้าตั้งค่าโปรเจกต์ก่อน' : STAGE_LABEL_MAP[stage]}
                aria-label={`ไปยังขั้นตอน ${STAGE_LABEL_MAP[stage]}`}
                onClick={() => setActiveStage(stage)}
                disabled={isStoryLocked}
                className={`h-6 px-2 rounded-full text-[10.5px] font-medium tabular-nums transition-all cursor-pointer flex items-center gap-1 ${
                  isActive
                    ? 'bg-[#0A84FF] text-white shadow-[0_1px_6px_rgba(10,132,255,0.4)]'
                    : isPast
                    ? 'text-[#30D158] hover:bg-white/[0.07]'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7] hover:bg-white/[0.06]'
                } ${isStoryLocked ? 'cursor-not-allowed opacity-40' : ''}`}
              >
                <span>{idx + 1}</span>
                {isActive && <span className="hidden xl:inline pr-0.5">{STAGE_LABEL_MAP[stage]}</span>}
              </button>
            );
          })}
        </div>

        <div className="flex md:hidden items-center gap-2 text-xs truncate">
          <span className="tabular-nums text-[11px] px-2.5 py-0.5 rounded-full bg-[#0A84FF]/16 border border-[#0A84FF]/30 text-[#64D2FF]">
            {currentStageIndex + 1} / {STAGE_ORDER.length}
          </span>
          <span className="font-semibold text-[#F5F5F7] truncate">{STAGE_LABEL_MAP[activeStage]}</span>
        </div>
      </div>

      {currentStageIndex < STAGE_ORDER.length - 1 ? (
        <Button size="xs" variant="primary" onClick={goNextStage}>
          ถัดไป: {STAGE_LABEL_MAP[STAGE_ORDER[currentStageIndex + 1]]} <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      ) : (
        <Button size="xs" variant="success" onClick={handleStartExport}>
          <Download className="w-3.5 h-3.5" /> Export วิดีโอ
        </Button>
      )}
    </div>
  );
}

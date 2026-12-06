import { ChevronRight, Pause, Play, SkipBack, SkipForward, Subtitles, ZoomIn, ZoomOut } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';

export function CompositionStage({ studio }: { studio: StudioState }) {
  const {
    setActiveStage,
    compPlayhead,
    setCompPlayhead,
    compPlaying,
    setCompPlaying,
    compSubtitleLang,
    setCompSubtitleLang,
    timelineZoom,
    setTimelineZoom,
    trackMuted,
    setTrackMuted,
    showToast,
    activeProject,
    totalSequenceDuration,
    updateActiveProject,
  } = studio;

  let acc = 0;
  let currentCompScene = activeProject.scenes[0];
  for (const sc of activeProject.scenes) {
    if (compPlayhead >= acc && compPlayhead <= acc + sc.duration) {
      currentCompScene = sc;
      break;
    }
    acc += sc.duration;
  }

  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">ตัดต่อและรวมฉาก</h2>
            <StatusBadge status={activeProject.stageStatuses.composition} />
          </div>
          <p className="text-xs text-[#A1A1A6] mt-0.5">
            ตัดต่อและตรวจสอบความสมบูรณ์ของวิดีโอ เสียงพากย์ ดนตรี เอฟเฟกต์ และซับไตเติลบนไทม์ไลน์
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            updateActiveProject((p) => ({
              ...p,
              progress: Math.max(p.progress, 95),
              stageStatuses: { ...p.stageStatuses, composition: 'Approved' },
            }));
            setActiveStage('export');
            showToast('บันทึกลำดับภาพแล้ว เข้าสู่หน้าส่งออกวิดีโอ');
          }}
        >
          ไปหน้าส่งออกวิดีโอ <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Large Master Program Monitor */}
      <div className="apple-card p-3.5 space-y-3">
        <div data-keep-dark="true" className="relative aspect-[21/9] max-h-[340px] mx-auto bg-black rounded-xl overflow-hidden border border-white/[0.10]">
          <SceneCinematicArtwork
            artKey={currentCompScene.artKey}
            seed={currentCompScene.imageSeed}
            showLetterbox
            isPlaying={compPlaying}
          />
          <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/[0.12] font-mono text-[10px] text-[#F5F5F7]">
            PROGRAM • SC-0{currentCompScene.sceneNumber} ({currentCompScene.transition})
          </div>
          {compSubtitleLang !== 'off' && !trackMuted.subtitles && (
            <div className="absolute bottom-7 inset-x-8 flex justify-center pointer-events-none">
              <div className="px-3.5 py-1.5 rounded-lg bg-black/75 backdrop-blur-md text-xs text-white text-center max-w-xl">
                {compSubtitleLang === 'th' ? currentCompScene.subtitleTh : currentCompScene.subtitleEn}
              </div>
            </div>
          )}
        </div>

        {/* Transport Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <Button size="xs" variant="secondary" onClick={() => setCompPlayhead(0)}>
              <SkipBack className="w-3.5 h-3.5" />
            </Button>
            <Button size="xs" variant="primary" onClick={() => setCompPlaying((p) => !p)}>
              {compPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {compPlaying ? 'หยุดชั่วคราว' : 'เล่นทั้งหมด'}
            </Button>
            <Button size="xs" variant="secondary" onClick={() => setCompPlayhead(totalSequenceDuration)}>
              <SkipForward className="w-3.5 h-3.5" />
            </Button>
            <span className="font-mono tabular-nums text-xs text-[#F5F5F7] ml-2">
              00:00:{String(Math.floor(compPlayhead)).padStart(2, '0')}:00{' '}
              <span className="text-[#8E8E93]">/ 00:00:{String(totalSequenceDuration).padStart(2, '0')}:00</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Apple Segmented Control: Subtitle Language */}
            <div className="apple-segmented inline-flex">
              <Subtitles className="w-3.5 h-3.5 text-[#8E8E93] ml-1.5 mr-1" />
              {[
                { id: 'th', label: 'ซับไทย (TH)' },
                { id: 'en', label: 'ซับอังกฤษ (EN)' },
                { id: 'off', label: 'ปิดซับ' },
              ].map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  data-active={compSubtitleLang === sub.id}
                  onClick={() => {
                    setCompSubtitleLang(sub.id as 'th' | 'en' | 'off');
                    setTrackMuted((m) => ({ ...m, subtitles: sub.id === 'off' }));
                  }}
                  className="apple-segmented-item px-2.5 py-0.5 text-[11px] font-medium cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7]"
                >
                  {sub.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 bg-white/[0.05] border border-white/[0.08] rounded-lg px-2 py-1">
              <button
                onClick={() => setTimelineZoom((z) => Math.max(60, z - 20))}
                aria-label="ย่อไทม์ไลน์"
                className="p-0.5 text-[#A1A1A6] hover:text-white cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums text-[11px] text-[#A1A1A6] w-10 text-center">{timelineZoom}%</span>
              <button
                onClick={() => setTimelineZoom((z) => Math.min(180, z + 20))}
                aria-label="ขยายไทม์ไลน์"
                className="p-0.5 text-[#A1A1A6] hover:text-white cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

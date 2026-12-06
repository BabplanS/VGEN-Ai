import { Check, Edit3, Pause, Play } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';

export function VideoStage({ studio }: { studio: StudioState }) {
  const {
    setActiveStage,
    videoCompareMode,
    setVideoCompareMode,
    isPlayingVideo,
    setIsPlayingVideo,
    showToast,
    activeProject,
    selectedScene,
    updateActiveProject,
    handleGenerateSceneVideo,
  } = studio;

  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">สตูดิโอวิดีโอ</h2>
            <StatusBadge status={activeProject.stageStatuses.video} />
          </div>
          <p className="text-xs text-[#A1A1A6] mt-0.5">
            สร้างและตรวจสอบคลิปวิดีโอรายฉาก พร้อมเปรียบเทียบภาพนิ่ง (Before) กับวิดีโอ (After)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="apple-segmented inline-flex">
            {[
              { id: 'video', label: 'วิดีโอ (After)' },
              { id: 'split', label: 'เปรียบเทียบ 2 ฝั่ง' },
              { id: 'still', label: 'ภาพอ้างอิง (Before)' },
            ].map((m) => (
              <button
                key={m.id}
                data-active={videoCompareMode === m.id}
                onClick={() => setVideoCompareMode(m.id as 'video' | 'split' | 'still')}
                className="apple-segmented-item px-3 py-1 text-[11px] font-medium cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7]"
              >
                {m.label}
              </button>
            ))}
          </div>
          <Button
            variant="success"
            onClick={() => {
              updateActiveProject((p) => ({
                ...p,
                progress: Math.max(p.progress, 78),
                stageStatuses: { ...p.stageStatuses, video: 'Approved' },
                scenes: p.scenes.map((s) => ({ ...s, videoStatus: 'Approved' })),
              }));
              setActiveStage('audio');
              showToast('อนุมัติวิดีโอทั้งหมดแล้ว เข้าสู่สตูดิโอเสียงพากย์และดนตรี');
            }}
          >
            <Check className="w-3.5 h-3.5" /> อนุมัติทั้งหมดและไปต่อ
          </Button>
        </div>
      </div>

      {/* Large Video Preview Player */}
      <div className="apple-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-xs text-[#64D2FF]">SC-0{selectedScene.sceneNumber}</span>
            <span className="text-sm font-semibold text-[#F5F5F7]">{selectedScene.thaiTitle}</span>
            <StatusBadge status={selectedScene.videoStatus} />
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#8E8E93]">
            Motion: {selectedScene.motionIntensity}% • {selectedScene.cameraMovement}
          </span>
        </div>

        <div data-keep-dark="true" className="relative aspect-[21/9] rounded-xl overflow-hidden border border-white/[0.10] bg-black">
          {videoCompareMode === 'split' ? (
            <div className="grid grid-cols-2 w-full h-full">
              <div className="relative border-r border-[#0A84FF]">
                <SceneCinematicArtwork artKey={selectedScene.artKey} seed={selectedScene.imageSeed} showLetterbox />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] text-[#A1A1A6]">
                  BEFORE (Still)
                </span>
              </div>
              <div className="relative">
                <SceneCinematicArtwork
                  artKey={selectedScene.artKey}
                  seed={selectedScene.imageSeed}
                  showLetterbox
                  isPlaying={isPlayingVideo}
                />
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#0A84FF]/90 text-[10px] font-medium text-white">
                  AFTER (AI Video)
                </span>
              </div>
            </div>
          ) : (
            <SceneCinematicArtwork
              artKey={selectedScene.artKey}
              seed={selectedScene.imageSeed}
              showLetterbox
              isPlaying={videoCompareMode === 'video' && isPlayingVideo}
            />
          )}

          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isPlayingVideo ? 'หยุดวิดีโอ' : 'เล่นวิดีโอ'}
                onClick={() => setIsPlayingVideo((p) => !p)}
                className="w-8 h-8 rounded-full bg-black/65 backdrop-blur-md hover:bg-[#0A84FF] border border-white/[0.16] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                {isPlayingVideo ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
              <span className="px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/[0.10] font-mono tabular-nums text-[11px] text-[#F5F5F7]">
                {isPlayingVideo ? '00:00:04:12' : '00:00:00:00'} / 00:00:0{selectedScene.duration}:00
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button size="xs" variant="secondary" onClick={() => handleGenerateSceneVideo(selectedScene)}>
                <Edit3 className="w-3 h-3 text-[#64D2FF]" /> แก้ไขฉากนี้ (12 เครดิต)
              </Button>
              <Button
                size="xs"
                variant="success"
                onClick={() => {
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, videoStatus: 'Approved' } : sc)),
                  }));
                  showToast(`อนุมัติวิดีโอฉากที่ ${selectedScene.sceneNumber} แล้ว`);
                }}
              >
                <Check className="w-3 h-3" /> อนุมัติฉากนี้
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

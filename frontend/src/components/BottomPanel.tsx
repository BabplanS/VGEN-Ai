import { History, GripVertical, Scissors } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';
import { SelectionCheck } from '../components/SelectionCheck';

export function BottomPanel({ studio }: { studio: StudioState }) {
  const {
    navSection,
    activeStage,
    setSelectedSceneId,
    compPlayhead,
    setCompPlayhead,
    compSubtitleLang,
    timelineZoom,
    trackMuted,
    setTrackMuted,
    activeProject,
    selectedChar,
    selectedScene,
    totalSequenceDuration,
  } = studio;

  if (navSection !== 'workspace') return null;

  // COMPOSITION: FULL MULTI-TRACK TIMELINE (Final Cut Pro Inspired)
  if (activeStage === 'composition') {
    return (
      <div className="h-60 shrink-0 bg-[#141416] border-t border-white/[0.09] flex flex-col">
        <div className="px-4 py-2 bg-[#1C1C1E] border-b border-white/[0.08] flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#F5F5F7] flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-[#0A84FF]" /> Multi-Track Master Timeline
          </span>
          <span className="font-mono text-[#8E8E93]">คลิกที่ไทม์ไลน์เพื่อเลื่อน Playhead</span>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto relative">
          <div className="min-w-[780px] relative" style={{ width: `${timelineZoom}%` }}>
            {/* Vertical Playhead Marker spanning ruler + tracks */}
            {totalSequenceDuration > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 z-20"
                style={{
                  left: `calc(7rem + (100% - 7rem) * ${Math.max(0, Math.min(1, compPlayhead / totalSequenceDuration))})`,
                }}
              >
                <div className="w-2.5 h-2.5 -ml-[5px] bg-[#0A84FF] rounded-b-sm shadow-[0_0_8px_rgba(10,132,255,0.8)]" />
                <div className="w-[1.5px] h-full -ml-[0.75px] bg-[#0A84FF] shadow-[0_0_6px_rgba(10,132,255,0.65)]" />
              </div>
            )}

            {/* Playhead Scrubber Ruler */}
            <div className="h-6 bg-[#0D0D0F] border-b border-white/[0.08] flex items-center">
              <div className="w-28 shrink-0 h-full bg-[#1C1C1E] border-r border-white/[0.08] px-2.5 flex items-center text-[9px] font-mono tabular-nums text-[#8E8E93]">
                00:{String(Math.floor(compPlayhead)).padStart(2, '0')}
              </div>
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setCompPlayhead(+(pct * totalSequenceDuration).toFixed(1));
                }}
                className="flex-1 h-full flex items-center relative cursor-pointer"
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <div
                    key={i}
                    className="flex-1 text-[9px] font-mono tabular-nums text-[#8E8E93] border-l border-white/[0.08] pl-1"
                  >
                    00:{String(Math.round((totalSequenceDuration / 10) * i)).padStart(2, '0')}
                  </div>
                ))}
              </div>
            </div>

            {/* Tracks */}
            {[
              { id: 'v1', label: 'V1 Video', color: 'bg-[#0A84FF]/24 border-[#0A84FF]/55 text-[#E5F2FF]', muted: false },
              { id: 'dialogue', label: 'A1 Dialogue', color: 'bg-[#64D2FF]/20 border-[#64D2FF]/50 text-[#DDF6FF]', muted: trackMuted.dialogue },
              { id: 'bgm', label: 'A2 BGM', color: 'bg-[#30D158]/18 border-[#30D158]/45 text-[#D8FCE1]', muted: trackMuted.bgm },
              { id: 'sfx', label: 'A3 SFX', color: 'bg-[#FF9F0A]/18 border-[#FF9F0A]/45 text-[#FFE9C7]', muted: trackMuted.sfx },
              { id: 'subtitles', label: 'T1 Subtitles', color: 'bg-white/[0.10] border-white/[0.22] text-[#F5F5F7]', muted: trackMuted.subtitles },
            ].map((tr) => (
              <div key={tr.id} className="h-9 border-b border-white/[0.06] flex items-center">
                <div className="w-28 shrink-0 px-2.5 bg-[#1C1C1E] border-r border-white/[0.08] h-full flex items-center justify-between text-[10px]">
                  <span className="font-mono text-[#F5F5F7]">{tr.label}</span>
                  {tr.id !== 'v1' && (
                    <button
                      onClick={() => setTrackMuted((m) => ({ ...m, [tr.id]: !m[tr.id as keyof typeof m] }))}
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold cursor-pointer transition-colors ${
                        tr.muted ? 'bg-[#FF453A] text-white' : 'bg-white/[0.08] text-[#AEAEB2] hover:bg-white/[0.14]'
                      }`}
                    >
                      M
                    </button>
                  )}
                </div>
                <div className="flex-1 h-full flex items-center relative min-w-0">
                  {activeProject.scenes.map((sc) => {
                    const widthPct = totalSequenceDuration > 0 ? (sc.duration / totalSequenceDuration) * 100 : 0;
                    return (
                      <div
                        key={sc.id}
                        style={{ width: `${widthPct}%` }}
                        className="shrink-0 min-w-0 h-full px-0.5 flex items-center"
                      >
                        <div
                          onClick={() => setSelectedSceneId(sc.id)}
                          className={`w-full h-6 rounded-[6px] border px-2 flex items-center text-[10px] truncate cursor-pointer transition-all ${tr.color} ${
                            tr.muted ? 'opacity-25' : 'opacity-95'
                          } ${selectedScene.id === sc.id ? 'ring-1 ring-white/80' : ''}`}
                        >
                          {tr.id === 'v1' && `SC-0${sc.sceneNumber} ${sc.title}`}
                          {tr.id === 'dialogue' && sc.dialogue}
                          {tr.id === 'bgm' && sc.bgm}
                          {tr.id === 'sfx' && sc.sfx}
                          {tr.id === 'subtitles' && (compSubtitleLang === 'en' ? sc.subtitleEn : sc.subtitleTh)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // STORY / CHARACTERS: VERSION HISTORY PANEL
  if (activeStage === 'story' || activeStage === 'characters') {
    const items = activeStage === 'story' ? activeProject.story.versions : selectedChar?.versions ?? [];
    return (
      <div className="h-32 shrink-0 bg-[#141416] border-t border-white/[0.09] flex flex-col">
        <div className="px-4 py-1.5 bg-[#1C1C1E] border-b border-white/[0.08] flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#F5F5F7] flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[#0A84FF]" /> ประวัติเวอร์ชัน ({items.length})
          </span>
        </div>
        <div className="flex-1 px-4 py-2 flex items-center gap-3 overflow-x-auto">
          {items.map((v: any) => (
            <div
              key={v.id}
              className="min-w-[220px] p-2.5 rounded-xl bg-[#1C1C1E] border border-white/[0.09] text-xs shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-[#64D2FF]">{v.label}</span>
                <span className="text-[10px] text-[#8E8E93]">{v.timestamp}</span>
              </div>
              <p className="text-[11px] text-[#A1A1A6] truncate mt-1">{v.note || v.prompt}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export function ScenePicker({ studio }: { studio: StudioState }) {
  const {
    navSection,
    activeStage,
    activeProject,
    selectedScene,
    setSelectedSceneId,
    totalSequenceDuration,
    draggedSceneId,
    setDraggedSceneId,
    dragOverSceneId,
    setDragOverSceneId,
    handleReorderScenes,
  } = studio;

  if (navSection !== 'workspace' || !['storyboard', 'video', 'audio'].includes(activeStage)) return null;
  const canReorder = activeStage === 'storyboard';

  return (
    <section
      aria-label="เลือกรายการฉาก"
      className="apple-vibrancy-bar scene-picker-panel sticky top-0 z-20 border-b border-white/[0.09]"
    >
      <div className="flex min-h-9 items-center justify-between gap-3 border-b border-white/[0.06] px-3 sm:px-4">
        <h2 className="truncate text-[11px] font-semibold text-[#F5F5F7]">
          {canReorder ? 'เลือกและจัดลำดับฉาก' : 'รายการฉากทั้งหมด'} ({activeProject.scenes.length} ฉาก)
        </h2>
        <span className="shrink-0 font-mono tabular-nums text-[10px] text-[#A1A1A6]">
          {canReorder ? 'ลากเพื่อจัดลำดับ' : `ความยาวรวม: ${totalSequenceDuration} วินาที`}
        </span>
      </div>
      <div className="scene-picker-scroll flex gap-2 overflow-x-auto px-2 py-2 sm:px-3" aria-label="ฉากในโปรเจกต์">
        {activeProject.scenes.map((scene) => {
          const isSelected = selectedScene.id === scene.id;
          const isDragOver = dragOverSceneId === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`เลือกฉาก ${scene.sceneNumber}: ${scene.title}`}
              onClick={() => setSelectedSceneId(scene.id)}
              draggable={canReorder}
              onDragStart={() => canReorder && setDraggedSceneId(scene.id)}
              onDragOver={(event) => {
                if (!canReorder) return;
                event.preventDefault();
                setDragOverSceneId(scene.id);
              }}
              onDragLeave={() => canReorder && setDragOverSceneId(null)}
              onDrop={(event) => {
                if (!canReorder) return;
                event.preventDefault();
                if (draggedSceneId) handleReorderScenes(draggedSceneId, scene.id);
                setDraggedSceneId(null);
                setDragOverSceneId(null);
              }}
              onDragEnd={() => {
                setDraggedSceneId(null);
                setDragOverSceneId(null);
              }}
              className={`relative flex h-[60px] w-48 shrink-0 cursor-pointer items-center gap-2 rounded-2xl border px-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A84FF] ${
                isDragOver
                  ? 'border-[#0A84FF] bg-[#0A84FF]/20'
                  : isSelected
                  ? 'border-[#0A84FF]/75 bg-[#0A84FF]/14 shadow-[0_4px_14px_rgba(10,132,255,0.20)]'
                  : 'border-white/[0.09] bg-[#1C1C1E] hover:border-white/[0.20] hover:bg-[#2C2C2E]'
              }`}
            >
              {canReorder && <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-[#8E8E93]" aria-hidden="true" />}
              <span className="h-11 w-[60px] shrink-0 overflow-hidden rounded-xl bg-[#141416]">
                <SceneCinematicArtwork artKey={scene.artKey} seed={scene.imageSeed} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[10px] font-semibold tabular-nums ${isSelected ? 'text-[#64D2FF]' : 'text-[#A1A1A6]'}`}>
                  SC-{String(scene.sceneNumber).padStart(2, '0')}
                </span>
                <span className="block truncate text-[11px] font-medium text-[#F5F5F7]">{scene.title}</span>
                <span className="block truncate text-[10px] text-[#8E8E93]">
                  {activeStage === 'video' ? scene.videoStatus : scene.audioStatus}
                </span>
              </span>
              <SelectionCheck selected={isSelected} size="xs" />
            </button>
          );
        })}
      </div>
    </section>
  );
}

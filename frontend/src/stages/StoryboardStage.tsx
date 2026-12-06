import { Check, Copy, Plus, RefreshCw, Trash2 } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import type { SceneAsset } from '../types/domain';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';
import { SelectionCheck } from '../components/SelectionCheck';

export function StoryboardStage({ studio }: { studio: StudioState }) {
  const {
    setActiveStage,
    setSelectedSceneId,
    setConfirmDialog,
    showToast,
    activeProject,
    selectedScene,
    updateActiveProject,
    handleAddSceneWithPrompt,
    handleRegenerateSceneImage,
  } = studio;

  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">ฉากและสตอรีบอร์ด</h2>
            <StatusBadge status={activeProject.stageStatuses.storyboard} />
          </div>
          <p className="text-xs text-[#A1A1A6] mt-0.5">
            ลากวางเพื่อสลับลำดับฉาก (รีเลขฉากให้อัตโนมัติ) แก้ไขบทพูด มุมกล้อง และสร้างภาพสตอรีบอร์ดรายฉาก
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleAddSceneWithPrompt}>
            <Plus className="w-3.5 h-3.5" /> เพิ่มฉากใหม่
          </Button>
          <Button
            variant="success"
            onClick={() => {
              updateActiveProject((p) => ({
                ...p,
                progress: Math.max(p.progress, 65),
                stageStatuses: { ...p.stageStatuses, storyboard: 'Approved' },
                scenes: p.scenes.map((s) => ({ ...s, imageStatus: 'Approved' })),
              }));
              setActiveStage('video');
              showToast('อนุมัติสตอรีบอร์ดทั้งหมดแล้ว เข้าสู่สตูดิโอวิดีโอ');
            }}
          >
            <Check className="w-3.5 h-3.5" /> อนุมัติทั้งหมดและไปต่อ
          </Button>
        </div>
      </div>

      {/* Selected Storyboard Frame & Dialogue Editor */}
      <div>
        <div className="apple-card p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] font-mono tabular-nums text-[11px] text-[#64D2FF]">
                  SCENE 0{selectedScene.sceneNumber}
                </span>
                <h3 className="text-sm font-semibold text-[#F5F5F7]">{selectedScene.title}</h3>
                <StatusBadge status={selectedScene.imageStatus} />
              </div>
              <p className="text-xs text-[#A1A1A6] mt-1">
                {selectedScene.thaiTitle} • {selectedScene.location}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="secondary"
                onClick={() => {
                  const copy: SceneAsset = {
                    ...selectedScene,
                    id: `sc-${Date.now()}`,
                    sceneNumber: activeProject.scenes.length + 1,
                    title: `${selectedScene.title} (สำเนา)`,
                    imageStatus: 'Draft',
                  };
                  updateActiveProject((p) => ({ ...p, scenes: [...p.scenes, copy] }));
                  showToast('ทำสำเนาฉากแล้ว');
                }}
              >
                <Copy className="w-3 h-3" /> ทำสำเนา
              </Button>
              {activeProject.scenes.length > 1 && (
                <Button
                  size="xs"
                  variant="danger"
                  onClick={() =>
                    setConfirmDialog({
                      title: `ลบฉากที่ ${selectedScene.sceneNumber}`,
                      message: `ยืนยันการลบฉาก "${selectedScene.title}"?`,
                      confirmLabel: 'ลบฉาก',
                      onConfirm: () => {
                        const remaining = activeProject.scenes
                          .filter((s) => s.id !== selectedScene.id)
                          .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
                        updateActiveProject((p) => ({ ...p, scenes: remaining }));
                        setSelectedSceneId(remaining[0].id);
                        setConfirmDialog(null);
                        showToast('ลบฉากเรียบร้อยแล้ว');
                      },
                    })
                  }
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>

          {/* Large 2.39:1 Storyboard Preview */}
          <div data-keep-dark="true" className="relative aspect-[21/9] rounded-xl overflow-hidden border border-white/[0.10] bg-black">
            <SceneCinematicArtwork artKey={selectedScene.artKey} seed={selectedScene.imageSeed} showLetterbox />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md border border-white/[0.14] text-[10px] font-mono text-[#F5F5F7]">
                {selectedScene.shotType} • {selectedScene.cameraAngle}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md border border-white/[0.14] text-[10px] font-mono tabular-nums text-[#A1A1A6]">
                {selectedScene.duration}s
              </span>
            </div>
          </div>

          {/* Scene Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-[#A1A1A6]">ตัวละครในฉาก:</span>
              {activeProject.characters.map((ch) => {
                const active = selectedScene.characterIds.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() =>
                      updateActiveProject((p) => ({
                        ...p,
                        scenes: p.scenes.map((sc) =>
                          sc.id === selectedScene.id
                            ? {
                                ...sc,
                                characterIds: active
                                  ? sc.characterIds.filter((id) => id !== ch.id)
                                  : [...sc.characterIds, ch.id],
                              }
                            : sc
                        ),
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0A84FF]/18 border-[#0A84FF]/55 text-[#F5F5F7] font-medium'
                        : 'bg-[#141416] border-white/[0.10] text-[#A1A1A6] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <SelectionCheck selected={active} size="xs" />
                    <span>{ch.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scene Description & Dialogue Editor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">คำอธิบายฉาก</label>
              <textarea
                rows={3}
                value={selectedScene.description}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, description: e.target.value } : sc)),
                  }))
                }
                className="w-full p-2.5 text-xs leading-relaxed"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">บทพูดในฉาก (Dialogue)</label>
              <textarea
                rows={3}
                value={selectedScene.dialogue}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((sc) =>
                      sc.id === selectedScene.id ? { ...sc, dialogue: e.target.value, subtitleTh: e.target.value } : sc
                    ),
                  }))
                }
                className="w-full p-2.5 text-xs leading-relaxed"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-3">
          <Button size="xs" variant="secondary" onClick={() => handleRegenerateSceneImage(selectedScene)}>
            <RefreshCw className="w-3 h-3 text-[#0A84FF]" /> แก้ไข/สร้างภาพใหม่ (4 เครดิต)
          </Button>
          <Button
            size="xs"
            variant="success"
            onClick={() => {
              updateActiveProject((p) => ({
                ...p,
                scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, imageStatus: 'Approved' } : sc)),
              }));
              showToast(`อนุมัติภาพฉากที่ ${selectedScene.sceneNumber} แล้ว`);
            }}
          >
            <Check className="w-3 h-3" /> อนุมัติฉากนี้
          </Button>
        </div>
      </div>
    </div>
  );
}

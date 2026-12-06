import { Upload, Video, PanelRightClose } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import type { SceneAsset } from '../types/domain';
import { Button } from '../components/Button';

export function RightInspector({ studio }: { studio: StudioState }) {
  const {
    navSection,
    activeStage,
    inspectorOpen,
    setInspectorOpen,
    trackVolumes,
    setTrackVolumes,
    showToast,
    activeProject,
    selectedChar,
    selectedScene,
    updateActiveProject,
    STAGE_LABEL_MAP,
    handleGenerateSceneVideo,
  } = studio;

  if (!inspectorOpen || navSection !== 'workspace') return null;

  return (
    <aside
      className={`apple-vibrancy-sidebar w-80 shrink-0 border-l border-white/[0.09] flex flex-col overflow-y-auto max-lg:fixed max-lg:top-[54px] max-lg:right-0 max-lg:bottom-0 max-lg:z-40 max-lg:shadow-2xl ${
        inspectorOpen ? 'max-lg:block' : 'max-lg:hidden'
      }`}
    >
      <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[#A1A1A6]">
          แผงควบคุม — {STAGE_LABEL_MAP[activeStage]}
        </span>
        <button
          onClick={() => setInspectorOpen(false)}
          aria-label="ซ่อนแผงควบคุม"
          className="text-[#A1A1A6] hover:text-[#F5F5F7] cursor-pointer p-1 rounded-md hover:bg-white/[0.06] transition-colors"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {/* STORY INSPECTOR */}
        {activeStage === 'story' && (
          <>
            <div className="apple-well p-3.5 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#F5F5F7]">ผลกระทบต่อขั้นตอนถัดไป</p>
              <p className="text-[11px] text-[#A1A1A6] leading-relaxed">
                การปรับเรื่องจะสร้างเวอร์ชันใหม่ทั้งฉบับและคงตัวละครเดิมไว้ โปรดตรวจสอบความสอดคล้องก่อนอนุมัติ
              </p>
            </div>
          </>
        )}

        {/* CHARACTER INSPECTOR */}
        {activeStage === 'characters' && selectedChar && (
          <>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Character Name</label>
              <input
                value={selectedChar.name}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    characters: p.characters.map((c) => (c.id === selectedChar.id ? { ...c, name: e.target.value } : c)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Thai Name</label>
              <input
                value={selectedChar.thaiName}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    characters: p.characters.map((c) => (c.id === selectedChar.id ? { ...c, thaiName: e.target.value } : c)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Role</label>
              <input
                value={selectedChar.role}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    characters: p.characters.map((c) => (c.id === selectedChar.id ? { ...c, role: e.target.value } : c)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Generation Prompt</label>
              <textarea
                rows={5}
                value={selectedChar.prompt}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    characters: p.characters.map((c) => (c.id === selectedChar.id ? { ...c, prompt: e.target.value } : c)),
                  }))
                }
                className="w-full p-2.5 text-xs leading-relaxed"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">Reference Image Upload</label>
              <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/[0.16] hover:border-[#0A84FF]/70 bg-[#141416] cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span className="truncate">{selectedChar.refImageName || 'Upload reference image (.png/.jpg)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      updateActiveProject((p) => ({
                        ...p,
                        characters: p.characters.map((c) =>
                          c.id === selectedChar.id ? { ...c, refImageName: file.name } : c
                        ),
                      }));
                      showToast(`อัปโหลดภาพอ้างอิง "${file.name}" แล้ว`);
                    }
                  }}
                />
              </label>
            </div>
          </>
        )}

        {/* STORYBOARD INSPECTOR */}
        {activeStage === 'storyboard' && selectedScene && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Camera Angle</label>
                <select
                  value={selectedScene.cameraAngle}
                  onChange={(e) =>
                    updateActiveProject((p) => ({
                      ...p,
                      scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, cameraAngle: e.target.value } : s)),
                    }))
                  }
                  className="w-full px-2 py-1.5 text-xs"
                >
                  {['Low Angle', 'Eye Level', 'Dutch Low Angle', 'Heroic Wide Low', 'Dynamic Action Angle', 'Wide Silhouette'].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Shot Type</label>
                <select
                  value={selectedScene.shotType}
                  onChange={(e) =>
                    updateActiveProject((p) => ({
                      ...p,
                      scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, shotType: e.target.value } : s)),
                    }))
                  }
                  className="w-full px-2 py-1.5 text-xs"
                >
                  {['Wide Establishing', 'Medium Wide', 'Medium Close-Up', 'Epic Wide Shot', 'Two-Shot Action', 'Extreme Wide Shot'].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Camera Movement</label>
              <input
                value={selectedScene.cameraMovement}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, cameraMovement: e.target.value } : s)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Lighting</label>
              <input
                value={selectedScene.lighting}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, lighting: e.target.value } : s)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Color Palette & Atmosphere</label>
              <input
                value={selectedScene.colorPalette}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, colorPalette: e.target.value } : s)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Image Generation Prompt</label>
              <textarea
                rows={5}
                value={selectedScene.imagePrompt}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, imagePrompt: e.target.value } : s)),
                  }))
                }
                className="w-full p-2.5 text-xs leading-relaxed"
              />
            </div>
          </>
        )}

        {/* VIDEO INSPECTOR */}
        {activeStage === 'video' && selectedScene && (
          <>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Video Generation Prompt</label>
              <textarea
                rows={4}
                value={selectedScene.videoPrompt}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, videoPrompt: e.target.value } : s)),
                  }))
                }
                className="w-full p-2.5 text-xs"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-2">
                <span className="text-[#A1A1A6]">Motion Intensity</span>
                <span className="font-mono tabular-nums text-[#F5F5F7]">{selectedScene.motionIntensity}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={selectedScene.motionIntensity}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) =>
                      s.id === selectedScene.id ? { ...s, motionIntensity: Number(e.target.value) } : s
                    ),
                  }))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Video Duration (Seconds)</label>
              <input
                type="number"
                min={3}
                max={20}
                value={selectedScene.duration}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) =>
                      s.id === selectedScene.id ? { ...s, duration: Math.max(3, Number(e.target.value) || 5) } : s
                    ),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs tabular-nums"
              />
            </div>
            <Button variant="primary" className="w-full" onClick={() => handleGenerateSceneVideo(selectedScene)}>
              <Video className="w-3.5 h-3.5" /> สร้างวิดีโอฉากนี้ (12 เครดิต)
            </Button>
          </>
        )}

        {/* AUDIO INSPECTOR */}
        {activeStage === 'audio' && selectedScene && (
          <>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Voice Speaker</label>
              <select
                value={selectedScene.speakerId}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, speakerId: e.target.value } : s)),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              >
                {activeProject.characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.thaiName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-2">
                <span className="text-[#A1A1A6]">TTS Speed</span>
                <span className="font-mono tabular-nums text-[#F5F5F7]">{selectedScene.ttsSpeed}x</span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.35}
                step={0.05}
                value={selectedScene.ttsSpeed}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, ttsSpeed: Number(e.target.value) } : s)),
                  }))
                }
                className="w-full"
              />
            </div>
            <div className="space-y-3 pt-3 border-t border-white/[0.08]">
              <p className="text-[11px] font-semibold text-[#F5F5F7]">Track Mixer Volume</p>
              {(['dialogue', 'bgm', 'sfx'] as const).map((k) => (
                <div key={k}>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-[#A1A1A6] uppercase">{k}</span>
                    <span className="font-mono tabular-nums text-[#F5F5F7]">{trackVolumes[k]}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={trackVolumes[k]}
                    onChange={(e) => setTrackVolumes((v) => ({ ...v, [k]: Number(e.target.value) }))}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {/* COMPOSITION INSPECTOR */}
        {activeStage === 'composition' && selectedScene && (
          <>
            <div className="apple-well p-3">
              <label className="text-[10.5px] text-[#8E8E93] block mb-0.5">Selected Clip</label>
              <p className="text-xs font-semibold text-[#F5F5F7]">
                SC-0{selectedScene.sceneNumber}: {selectedScene.title}
              </p>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">Scene Transition</label>
              <select
                value={selectedScene.transition}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) =>
                      s.id === selectedScene.id ? { ...s, transition: e.target.value as SceneAsset['transition'] } : s
                    ),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs"
              >
                {['Cut', 'Cross Dissolve', 'Fade to Black', 'Whip Pan'].map((tr) => (
                  <option key={tr}>{tr}</option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-2">
                <span className="text-[#A1A1A6]">Trim Clip Duration</span>
                <span className="font-mono tabular-nums text-[#F5F5F7]">{selectedScene.duration}s</span>
              </div>
              <input
                type="range"
                min={3}
                max={15}
                value={selectedScene.duration}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((s) => (s.id === selectedScene.id ? { ...s, duration: Number(e.target.value) } : s)),
                  }))
                }
                className="w-full"
              />
            </div>
          </>
        )}

        {(activeStage === 'setup' || activeStage === 'export') && (
          <div className="apple-well p-3.5 space-y-2">
            <p className="text-[11px] font-semibold text-[#F5F5F7]">สรุปข้อมูลโปรเจกต์</p>
            <div className="space-y-1.5 text-[11px] text-[#A1A1A6]">
              <p className="flex justify-between">
                <span>สไตล์ภาพ</span>
                <span className="text-[#F5F5F7] font-medium">{activeProject.visualStyle}</span>
              </p>
              <p className="flex justify-between">
                <span>อัตราส่วน</span>
                <span className="text-[#F5F5F7] font-mono tabular-nums">{activeProject.aspectRatio}</span>
              </p>
              <p className="flex justify-between">
                <span>จำนวนตัวละคร</span>
                <span className="text-[#F5F5F7] tabular-nums">{activeProject.characters.length} ตัว</span>
              </p>
              <p className="flex justify-between">
                <span>จำนวนฉาก</span>
                <span className="text-[#F5F5F7] tabular-nums">{activeProject.scenes.length} ฉาก</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

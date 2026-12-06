import { Check, Edit3, Mic, Music, Pause, Play, Subtitles, Volume2 } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { WaveformSVG } from '../components/Waveform';

export function AudioStage({ studio }: { studio: StudioState }) {
  const {
    setActiveStage,
    isPlayingVoice,
    setIsPlayingVoice,
    audioLanguage,
    setAudioLanguage,
    getSceneAudioParts,
    updateSceneAudioPart,
    showToast,
    activeProject,
    selectedScene,
    updateActiveProject,
    handleGenerateAudio,
  } = studio;

  const audioParts = getSceneAudioParts(selectedScene);

  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">สตูดิโอเสียงพากย์และดนตรี</h2>
            <StatusBadge status={activeProject.stageStatuses.audio} />
          </div>
          <p className="text-xs text-[#A1A1A6] mt-0.5">
            เลือกภาษาเสียงพากย์ แก้ไขและอนุมัติแยกทีละส่วนได้ (เสียงพากย์ / BGM / SFX / คำบรรยาย)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Apple Segmented Control: TH / EN */}
          <div className="apple-segmented inline-flex">
            <button
              type="button"
              data-active={audioLanguage === 'th'}
              onClick={() => {
                setAudioLanguage('th');
                showToast('เปลี่ยนภาษาเสียงพากย์เป็น ภาษาไทย (TH)');
              }}
              className="apple-segmented-item px-3 py-1 text-[11px] font-medium cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7]"
            >
              เสียงไทย (TH)
            </button>
            <button
              type="button"
              data-active={audioLanguage === 'en'}
              onClick={() => {
                setAudioLanguage('en');
                showToast('เปลี่ยนภาษาเสียงพากย์เป็น ภาษาอังกฤษ (EN)');
              }}
              className="apple-segmented-item px-3 py-1 text-[11px] font-medium cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7]"
            >
              เสียงอังกฤษ (EN)
            </button>
          </div>

          <Button
            variant="success"
            onClick={() => {
              updateActiveProject((p) => ({
                ...p,
                progress: Math.max(p.progress, 88),
                stageStatuses: { ...p.stageStatuses, audio: 'Approved' },
                scenes: p.scenes.map((s) => ({ ...s, audioStatus: 'Approved' })),
              }));
              setActiveStage('composition');
              showToast('อนุมัติระบบเสียงเรียบร้อย เข้าสู่หน้าตัดต่อและรวมฉาก');
            }}
          >
            <Check className="w-3.5 h-3.5" /> อนุมัติทั้งหมดและไปตัดต่อ
          </Button>
        </div>
      </div>

      {/* Scene Header & Voice Preview */}
      <div className="apple-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-xs text-[#64D2FF]">SC-0{selectedScene.sceneNumber}</span>
            <span className="text-xs font-semibold text-[#F5F5F7]">{selectedScene.thaiTitle}</span>
            <StatusBadge status={selectedScene.audioStatus} />
          </div>
          <Button
            size="xs"
            variant="secondary"
            onClick={() => {
              setIsPlayingVoice((p) => !p);
              showToast(
                isPlayingVoice
                  ? 'หยุดเล่นตัวอย่างเสียง'
                  : `กำลังเล่นตัวอย่างเสียงพากย์ (${audioLanguage === 'th' ? 'ภาษาไทย' : 'English'})...`
              );
            }}
          >
            {isPlayingVoice ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />} ทดลองฟังเสียง (
            {audioLanguage.toUpperCase()})
          </Button>
        </div>

        {/* Part 1: Dialogue / TTS */}
        <div className="apple-well p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Mic className="w-3.5 h-3.5 text-[#0A84FF]" />
              <span className="font-semibold text-[#F5F5F7]">
                1. เสียงพากย์ ({audioLanguage === 'th' ? 'ภาษาไทย' : 'ภาษาอังกฤษ'}) —{' '}
                {activeProject.characters.find((c) => c.id === selectedScene.speakerId)?.name || 'Narrator'}
              </span>
              <StatusBadge status={audioParts.voice} />
            </div>
            <div className="flex items-center gap-1.5">
              <Button size="xs" variant="secondary" onClick={() => handleGenerateAudio(selectedScene, 'voice')}>
                <Edit3 className="w-3 h-3 text-[#64D2FF]" /> แก้ไขเสียงพากย์ (3 เครดิต)
              </Button>
              <Button
                size="xs"
                variant={audioParts.voice === 'Approved' ? 'secondary' : 'success'}
                onClick={() => {
                  updateSceneAudioPart(selectedScene, 'voice', 'Approved');
                  showToast('อนุมัติส่วนเสียงพากย์ของฉากนี้แล้ว');
                }}
              >
                <Check className="w-3 h-3" /> {audioParts.voice === 'Approved' ? 'อนุมัติแล้ว' : 'อนุมัติเสียงพากย์'}
              </Button>
            </div>
          </div>
          <WaveformSVG color="#0A84FF" active={isPlayingVoice} seed={selectedScene.sceneNumber} />
          <textarea
            rows={2}
            value={audioLanguage === 'th' ? selectedScene.dialogue : selectedScene.subtitleEn}
            onChange={(e) =>
              updateActiveProject((p) => ({
                ...p,
                scenes: p.scenes.map((sc) =>
                  sc.id === selectedScene.id
                    ? audioLanguage === 'th'
                      ? { ...sc, dialogue: e.target.value, subtitleTh: e.target.value }
                      : { ...sc, subtitleEn: e.target.value }
                    : sc
                ),
              }))
            }
            className="w-full px-3 py-2 text-xs"
          />
        </div>

        {/* Part 2 & 3: BGM & SFX */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* BGM */}
          <div className="apple-well p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Music className="w-3.5 h-3.5 text-[#30D158]" />
                <span className="font-semibold text-[#F5F5F7]">2. ดนตรีพื้นหลัง (BGM)</span>
                <StatusBadge status={audioParts.bgm} />
              </div>
            </div>
            <input
              value={selectedScene.bgm}
              onChange={(e) =>
                updateActiveProject((p) => ({
                  ...p,
                  scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, bgm: e.target.value } : sc)),
                }))
              }
              className="w-full px-2.5 py-1.5 text-xs"
            />
            <WaveformSVG color="#30D158" seed={selectedScene.sceneNumber + 4} />
            <div className="flex items-center justify-end gap-1.5">
              <Button size="xs" variant="secondary" onClick={() => handleGenerateAudio(selectedScene, 'bgm')}>
                <Edit3 className="w-3 h-3 text-[#30D158]" /> แก้ไข BGM (3 เครดิต)
              </Button>
              <Button
                size="xs"
                variant={audioParts.bgm === 'Approved' ? 'secondary' : 'success'}
                onClick={() => {
                  updateSceneAudioPart(selectedScene, 'bgm', 'Approved');
                  showToast('อนุมัติส่วนดนตรี BGM ของฉากนี้แล้ว');
                }}
              >
                <Check className="w-3 h-3" /> {audioParts.bgm === 'Approved' ? 'อนุมัติแล้ว' : 'อนุมัติ BGM'}
              </Button>
            </div>
          </div>

          {/* SFX */}
          <div className="apple-well p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Volume2 className="w-3.5 h-3.5 text-[#FF9F0A]" />
                <span className="font-semibold text-[#F5F5F7]">3. เสียงประกอบ (SFX)</span>
                <StatusBadge status={audioParts.sfx} />
              </div>
            </div>
            <input
              value={selectedScene.sfx}
              onChange={(e) =>
                updateActiveProject((p) => ({
                  ...p,
                  scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, sfx: e.target.value } : sc)),
                }))
              }
              className="w-full px-2.5 py-1.5 text-xs"
            />
            <WaveformSVG color="#FF9F0A" seed={selectedScene.sceneNumber + 8} />
            <div className="flex items-center justify-end gap-1.5">
              <Button size="xs" variant="secondary" onClick={() => handleGenerateAudio(selectedScene, 'sfx')}>
                <Edit3 className="w-3 h-3 text-[#FF9F0A]" /> แก้ไข SFX (3 เครดิต)
              </Button>
              <Button
                size="xs"
                variant={audioParts.sfx === 'Approved' ? 'secondary' : 'success'}
                onClick={() => {
                  updateSceneAudioPart(selectedScene, 'sfx', 'Approved');
                  showToast('อนุมัติส่วนเสียงประกอบ SFX ของฉากนี้แล้ว');
                }}
              >
                <Check className="w-3 h-3" /> {audioParts.sfx === 'Approved' ? 'อนุมัติแล้ว' : 'อนุมัติ SFX'}
              </Button>
            </div>
          </div>
        </div>

        {/* Part 4: Subtitle Editor */}
        <div className="apple-well p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Subtitles className="w-3.5 h-3.5 text-[#A1A1A6]" />
              <span className="font-semibold text-[#F5F5F7]">4. คำบรรยาย (Subtitles ไทย / อังกฤษ)</span>
              <StatusBadge status={audioParts.subtitle} />
            </div>
            <Button
              size="xs"
              variant={audioParts.subtitle === 'Approved' ? 'secondary' : 'success'}
              onClick={() => {
                updateSceneAudioPart(selectedScene, 'subtitle', 'Approved');
                showToast('อนุมัติส่วนคำบรรยายของฉากนี้แล้ว');
              }}
            >
              <Check className="w-3 h-3" /> {audioParts.subtitle === 'Approved' ? 'อนุมัติแล้ว' : 'อนุมัติคำบรรยาย'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">คำบรรยาย (ภาษาไทย)</label>
              <textarea
                rows={2}
                value={selectedScene.subtitleTh}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, subtitleTh: e.target.value } : sc)),
                  }))
                }
                className="w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">คำบรรยาย (ภาษาอังกฤษ)</label>
              <textarea
                rows={2}
                value={selectedScene.subtitleEn}
                onChange={(e) =>
                  updateActiveProject((p) => ({
                    ...p,
                    scenes: p.scenes.map((sc) => (sc.id === selectedScene.id ? { ...sc, subtitleEn: e.target.value } : sc)),
                  }))
                }
                className="w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

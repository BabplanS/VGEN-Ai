import { Download, Film } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import type { AspectRatio } from '../types/domain';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';

export function ExportStage({ studio }: { studio: StudioState }) {
  const { exportProgress, exportConfig, setExportConfig, showToast, activeProject, totalSequenceDuration, handleStartExport } =
    studio;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">ส่งออกและดาวน์โหลดวิดีโอ</h2>
          <p className="text-xs text-[#A1A1A6] mt-0.5">
            ตั้งค่าความละเอียด ฟอร์แมตไฟล์ และซับไตเติลสำหรับการส่งออกไฟล์ภาพยนตร์ฉบับสมบูรณ์
          </p>
        </div>
        <StatusBadge status={activeProject.stageStatuses.export} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 apple-card p-4 space-y-3">
          <div className="aspect-[21/9] rounded-xl overflow-hidden border border-white/[0.10] bg-black">
            <SceneCinematicArtwork artKey="rebellion" showLetterbox />
          </div>
          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="font-semibold text-[#F5F5F7]">{activeProject.name}</span>
            <span className="font-mono tabular-nums text-[#8E8E93]">
              {activeProject.scenes.length} Scenes • {totalSequenceDuration}s Master Cut
            </span>
          </div>
          {exportProgress !== null && (
            <div className="apple-well p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F5F5F7]">
                  {exportProgress >= 100 ? 'Master Render Completed' : 'FFmpeg Compositing & Encoding...'}
                </span>
                <span className="font-mono tabular-nums text-[#64D2FF]">{exportProgress}%</span>
              </div>
              <div className="h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#64D2FF] to-[#0A84FF] transition-all"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 apple-card p-5 space-y-4">
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">Resolution</label>
            <select
              value={exportConfig.resolution}
              onChange={(e) => setExportConfig({ ...exportConfig, resolution: e.target.value })}
              className="w-full px-3 py-2 text-xs"
            >
              <option>720p HD (1280×536)</option>
              <option>1080p Full HD (1920×804)</option>
              <option>4K UHD (3840×1608)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">Aspect Ratio</label>
              <select
                value={exportConfig.aspectRatio}
                onChange={(e) => setExportConfig({ ...exportConfig, aspectRatio: e.target.value as AspectRatio })}
                className="w-full px-3 py-2 text-xs"
              >
                <option value="2.39:1">2.39:1 Anamorphic</option>
                <option value="16:9">16:9 Widescreen</option>
                <option value="9:16">9:16 Vertical</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">Video Format</label>
              <select
                value={exportConfig.format}
                onChange={(e) => setExportConfig({ ...exportConfig, format: e.target.value })}
                className="w-full px-3 py-2 text-xs"
              >
                <option>MP4 (H.264 High)</option>
                <option>MOV (ProRes 422)</option>
                <option>WebM (VP9)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">Subtitle Options</label>
            <select
              value={exportConfig.subtitles}
              onChange={(e) => setExportConfig({ ...exportConfig, subtitles: e.target.value })}
              className="w-full px-3 py-2 text-xs"
            >
              <option>Burn-in Thai + SRT Sidecar</option>
              <option>Burn-in English + SRT Sidecar</option>
              <option>Soft Subtitles Only (.SRT)</option>
              <option>No Subtitles</option>
            </select>
          </div>

          <div className="apple-well p-3 flex items-center justify-between text-xs">
            <span className="text-[#A1A1A6]">Estimated File Size</span>
            <span className="font-mono tabular-nums font-semibold text-[#F5F5F7]">
              {exportConfig.resolution.startsWith('4K')
                ? '1.42 GB'
                : exportConfig.resolution.startsWith('1080p')
                ? '480 MB'
                : '195 MB'}
            </span>
          </div>

          <div className="flex gap-2">
            <Button variant="primary" size="md" className="flex-1" onClick={handleStartExport}>
              <Film className="w-4 h-4" /> เริ่มเรนเดอร์วิดีโอ
            </Button>
            {exportProgress === 100 && (
              <Button
                variant="success"
                size="md"
                onClick={() => showToast(`กำลังดาวน์โหลด "${activeProject.name}.mp4"`)}
              >
                <Download className="w-4 h-4" /> ดาวน์โหลด
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

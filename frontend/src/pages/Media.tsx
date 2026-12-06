import type { StudioState } from '../hooks/useStudioState';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';

export function Media({ studio }: { studio: StudioState }) {
  const { navSection, activeProject } = studio;
  if (navSection !== 'media') return null;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">คลังสื่อทั้งหมด</h1>
        <p className="text-xs text-[#A1A1A6] mt-1">ภาพสตอรีบอร์ดและฉากทั้งหมดในโปรเจกต์ {activeProject.name}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeProject.scenes.map((sc) => (
          <div key={sc.id} className="gallery-card overflow-hidden">
            <div className="aspect-video bg-[#141416]">
              <SceneCinematicArtwork artKey={sc.artKey} seed={sc.imageSeed} showLetterbox />
            </div>
            <div className="p-3.5 flex items-center justify-between text-xs">
              <span className="text-[#F5F5F7] font-medium truncate">
                ฉากที่ {sc.sceneNumber} {sc.thaiTitle}
              </span>
              <span className="font-mono tabular-nums text-[#8E8E93] shrink-0 ml-2">{sc.duration} วิ</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

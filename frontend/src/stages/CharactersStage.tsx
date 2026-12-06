import { AlertTriangle, Check, Edit3, ImagePlus, Plus, Sparkles } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';

export function CharactersStage({ studio }: { studio: StudioState }) {
  const {
    setSelectedCharId,
    activeProject,
    selectedChar,
    handleAddCharacterWithPrompt,
    handleGenerateCharacterCast,
    handleRegenerateCharacter,
    handleApproveCharacter,
    handleApproveAllCharacters,
  } = studio;
  const characters = activeProject.characters;

  if (studio.projectLoadState === 'loading') {
    return <div className="p-8 text-center text-sm text-[#A1A1A6]">กำลังโหลดโปรเจกต์จากฐานข้อมูล…</div>;
  }
  if (studio.projectLoadState === 'error') {
    return <div className="p-8 text-center text-sm text-[#FF6961]">โหลดโปรเจกต์จากฐานข้อมูลไม่สำเร็จ กรุณาตรวจการเชื่อมต่อ Backend</div>;
  }
  if (studio.projects.length === 0) {
    return <div className="p-8 text-center text-sm text-[#A1A1A6]">ยังไม่มีโปรเจกต์จริงในฐานข้อมูล กรุณาสร้างหรือเลือกโปรเจกต์ก่อน</div>;
  }

  return (
    <div className="p-5 space-y-4">
      {activeProject.stageStatuses.characters === 'Needs Update' && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FF9F0A]/14 border border-[#FF9F0A]/30 flex items-center gap-2 text-xs text-[#FFB340]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>โครงเรื่องมีการอัปเดต — ตรวจสอบว่ารายชื่อตัวละครและรายละเอียดสอดคล้องกับฉบับล่าสุด</span>
        </div>
      )}

      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">สตูดิโอตัวละคร</h2>
            <StatusBadge status={activeProject.stageStatuses.characters} />
          </div>
          <p className="text-xs text-[#A1A1A6] mt-0.5">{characters.length} ตัวละคร · เลือกการ์ดเพื่อดูและปรับทีละตัว</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={handleGenerateCharacterCast}>
            <Sparkles className="w-3.5 h-3.5" /> วิเคราะห์ตัวละครจากทุกบท
          </Button>
          <Button variant="secondary" onClick={handleAddCharacterWithPrompt}>
            <Plus className="w-3.5 h-3.5" /> เพิ่มตัวละคร
          </Button>
          {characters.length > 0 && (
            <Button variant="success" onClick={() => void handleApproveAllCharacters()}>
              <Check className="w-3.5 h-3.5" /> อนุมัติทั้งหมดและไปต่อ
            </Button>
          )}
        </div>
      </header>

      {characters.length === 0 ? (
        <section className="apple-card px-5 py-12 text-center">
          <h3 className="text-sm font-semibold text-[#F5F5F7]">ยังไม่มีตัวละครในโปรเจกต์นี้</h3>
          <p className="mt-1.5 text-xs text-[#A1A1A6]">วิเคราะห์โครงเรื่องที่อนุมัติแล้ว เพื่อสร้างการ์ดตัวละครจากข้อมูลจริง</p>
          <div className="mt-4 flex justify-center">
            <Button variant="primary" onClick={handleGenerateCharacterCast}>
              <Sparkles className="w-3.5 h-3.5" /> วิเคราะห์ตัวละครจากทุกบท
            </Button>
          </div>
        </section>
      ) : (
        <>
          <nav aria-label="เลือกตัวละคร" className="apple-vibrancy-bar -mx-5 border-b border-white/[0.08] px-5 py-2.5">
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {characters.map((character, index) => {
                const isSelected = character.id === selectedChar.id;
                return (
                  <button
                    key={character.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`แสดงตัวละคร ${character.name}`}
                    onClick={() => setSelectedCharId(character.id)}
                    className={`flex h-[76px] w-[236px] shrink-0 items-center gap-2.5 rounded-xl border p-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[#0A84FF]/65 bg-[#0A84FF]/15'
                        : 'border-white/[0.08] bg-[#1C1C1E] hover:border-white/[0.18]'
                    }`}
                  >
                    <span className="h-[58px] w-[48px] shrink-0 overflow-hidden rounded-lg border border-white/[0.08] bg-[#111114]">
                      {character.imageUrl ? (
                        <img src={character.imageUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[#8E8E93]"><ImagePlus className="h-4 w-4" /></span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-[#F5F5F7]">{character.name}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#A1A1A6]">{character.role}</span>
                      <span className="mt-1 block text-[10px] font-mono text-[#64D2FF]">{String(index + 1).padStart(2, '0')} · {character.code}</span>
                    </span>
                    <StatusBadge status={character.status} />
                  </button>
                );
              })}
            </div>
          </nav>

          <article className="apple-card p-4 md:p-5">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.8fr)] gap-5">
              <div className="space-y-3">
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114]">
                  {selectedChar.imageUrl ? (
                    <img src={selectedChar.imageUrl} alt={`ภาพอ้างอิงตัวละคร ${selectedChar.name}`} className="h-full w-full object-contain" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-[#8E8E93]">
                      <ImagePlus className="h-7 w-7" />
                      <span className="text-xs">ยังไม่มีภาพอ้างอิงจริง</span>
                    </div>
                  )}
                </div>
                <p className="text-center text-[11px] text-[#8E8E93]">ยังไม่สร้างภาพ — ขั้นนี้ใช้ Gemini ทำข้อมูลตัวละครเท่านั้น</p>
              </div>

              <div className="min-w-0 space-y-4">
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] text-[#64D2FF]">{selectedChar.code}</span>
                      <StatusBadge status={selectedChar.status} />
                    </div>
                    <h3 className="mt-1 text-lg font-semibold text-[#F5F5F7]">{selectedChar.name}</h3>
                    {selectedChar.thaiName && selectedChar.thaiName !== selectedChar.name && (
                      <p className="text-sm text-[#A1A1A6]">{selectedChar.thaiName}</p>
                    )}
                    <p className="mt-1 text-xs text-[#64D2FF]">{selectedChar.role}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="xs" variant="primary" onClick={() => handleRegenerateCharacter(selectedChar)}>
                      <Edit3 className="w-3 h-3" /> ปรับข้อมูลด้วย Gemini
                    </Button>
                    {selectedChar.status !== 'Approved' && (
                      <Button size="xs" variant="success" onClick={() => void handleApproveCharacter(selectedChar)}>
                        <Check className="w-3 h-3" /> อนุมัติตัวละครนี้
                      </Button>
                    )}
                  </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <section className="apple-well p-3.5 md:col-span-2">
                    <h4 className="mb-1 text-[11px] font-semibold text-[#8E8E93]">บุคลิก</h4>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#F5F5F7]">{selectedChar.personality}</p>
                    {!!selectedChar.traits?.length && <p className="mt-2 text-[11px] leading-relaxed text-[#A1A1A6]">{selectedChar.traits.join(' · ')}</p>}
                  </section>
                  <section className="apple-well p-3.5">
                    <h4 className="mb-1 text-[11px] font-semibold text-[#8E8E93]">ลักษณะกายภาพ</h4>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#F5F5F7]">{selectedChar.appearance}</p>
                  </section>
                  <section className="apple-well p-3.5">
                    <h4 className="mb-1 text-[11px] font-semibold text-[#8E8E93]">เครื่องแต่งกาย</h4>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#F5F5F7]">{selectedChar.costume}</p>
                  </section>
                </div>
              </div>
            </div>
          </article>
        </>
      )}
    </div>
  );
}

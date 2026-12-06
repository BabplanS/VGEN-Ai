import { Check, RefreshCw, ShieldCheck, Wand2 } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';

export function StoryStage({ studio }: { studio: StudioState }) {
  const {
    activeProject,
    updateActiveProject,
    handleRegenerateStory,
    handleApproveStory,
  } = studio;

  const updateChapter = (chapterId: string, content: string) => {
    updateActiveProject((project) => ({
      ...project,
      story: {
        ...project.story,
        acts: project.story.acts.map((chapter) =>
          chapter.id === chapterId ? { ...chapter, content } : chapter
        ),
      },
    }));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">AI Story Director — โครงเรื่องหลัก</h2>
            <StatusBadge status={activeProject.stageStatuses.story} />
          </div>
          <p className="text-xs text-[#A1A1A6] mt-0.5">อ่านและปรับเรื่องทั้งฉบับในหน้าเดียว แบ่งเนื้อหาเป็น Chapter ต่อเนื่องกัน</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => handleRegenerateStory(activeProject.story.acts.length > 0)}>
            {activeProject.story.acts.length > 0 ? <Wand2 className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
            {activeProject.story.acts.length > 0 ? 'ปรับทั้งเรื่องด้วย AI (4 เครดิต)' : 'ใส่ Prompt เพื่อสร้างเรื่อง (4 เครดิต)'}
          </Button>
          <Button variant="success" onClick={handleApproveStory}>
            <Check className="w-3.5 h-3.5" /> อนุมัติและไปต่อ
          </Button>
        </div>
      </div>

      <section className="apple-card p-5 space-y-4" aria-label="เรื่องย่อและแกนเรื่อง">
        <div>
          <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5" htmlFor="story-title">ชื่อเรื่อง</label>
          <input
            id="story-title"
            value={activeProject.story.title}
            onChange={(event) => updateActiveProject((project) => ({ ...project, story: { ...project.story, title: event.target.value } }))}
            className="w-full px-3 py-2 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5" htmlFor="story-synopsis">เรื่องย่อ</label>
          <textarea
            id="story-synopsis"
            rows={4}
            value={activeProject.story.synopsis}
            onChange={(event) => updateActiveProject((project) => ({ ...project, story: { ...project.story, synopsis: event.target.value } }))}
            className="w-full px-3 py-2 text-xs leading-relaxed"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5" htmlFor="story-conflict">ปมขัดแย้งหลัก</label>
          <textarea
            id="story-conflict"
            rows={2}
            value={activeProject.story.conflict}
            onChange={(event) => updateActiveProject((project) => ({ ...project, story: { ...project.story, conflict: event.target.value } }))}
            className="w-full px-3 py-2 text-xs leading-relaxed"
          />
        </div>
      </section>

      <section className="space-y-3" aria-label="เนื้อเรื่องแบ่งตาม Chapter">
        <div className="border-b border-white/[0.08] pb-3">
          <h3 className="text-sm font-semibold text-[#F5F5F7]">เนื้อเรื่อง · {activeProject.story.acts.length} Chapters</h3>
          <p className="text-[11px] text-[#A1A1A6] mt-1">Chapter เรียงต่อกันตามลำดับเหตุการณ์ หากต้องการเปลี่ยนเนื้อหา ใช้คำสั่งเดียวเพื่อให้ AI ปรับทั้งเรื่องและรักษาความต่อเนื่อง</p>
        </div>

        <div className="apple-card divide-y divide-white/[0.08] px-4">
          {activeProject.story.acts.length > 0 ? (
            activeProject.story.acts.map((chapter, index) => (
              <article key={chapter.id} className="py-4 first:pt-4 last:pb-4 space-y-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wide text-[#64D2FF]">
                    Chapter {index + 1}
                  </span>
                  <h4 className="text-xs font-semibold text-[#F5F5F7]">{chapter.title}</h4>
                </div>
                <textarea
                  aria-label={`เนื้อหา Chapter ${index + 1}: ${chapter.title}`}
                  rows={Math.min(12, Math.max(5, Math.ceil(chapter.content.length / 115)))}
                  value={chapter.content}
                  onChange={(event) => updateChapter(chapter.id, event.target.value)}
                  className="w-full px-3 py-2.5 text-xs leading-relaxed"
                  placeholder="เนื้อหาของ Chapter นี้..."
                />
              </article>
            ))
          ) : (
            <p className="py-6 text-center text-xs text-[#A1A1A6]">
              ใส่ Prompt แล้วสร้างเรื่อง เพื่อแสดง Chapter ทั้งหมดในกล่องนี้
            </p>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="apple-card p-3.5">
          <span className="text-[10.5px] text-[#8E8E93]">โครงสร้างเรื่อง</span>
          <p className="text-xs font-semibold text-[#F5F5F7] mt-1">{activeProject.story.structure}</p>
        </div>
        <div className="apple-card p-3.5">
          <span className="text-[10.5px] text-[#8E8E93]">แนวภาพยนตร์</span>
          <p className="text-xs font-semibold text-[#F5F5F7] mt-1">{activeProject.story.genre}</p>
        </div>
        <div className="apple-card p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[10.5px] text-[#8E8E93]">ความเสี่ยงพล็อตซ้ำในหมวดที่เลือก</span>
            {activeProject.story.similarityNote ? (
              <>
                <p className={`text-xs font-semibold tabular-nums mt-1 ${activeProject.story.similarityScore < 25 ? 'text-[#30D158]' : 'text-[#FFB340]'}`}>
                  {activeProject.story.similarityScore}%
                </p>
                <p className="mt-1 max-w-[420px] text-[10px] leading-relaxed text-[#A1A1A6]">
                  {activeProject.story.similarityNote}
                </p>
              </>
            ) : (
              <p className="text-xs font-medium text-[#A1A1A6] mt-1">ยังไม่ได้ประเมินรูปแบบพล็อตในหมวดนี้</p>
            )}
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#30D158]/14 text-[#30D158]">
            <ShieldCheck className="w-4 h-4" />
          </span>
        </div>
      </div>
    </div>
  );
}

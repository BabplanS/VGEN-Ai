import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Clapperboard,
  Edit3,
  FolderKanban,
  FolderOpen,
  Images,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';

export function DashboardHome({ studio }: { studio: StudioState }) {
  const { setNavSection, setActiveStage, setActiveProjectId, history, setSelectedSceneId, setNewProjectModal, activeProject } =
    studio;
  const activeScenes = activeProject.scenes.slice(0, 3);
  const taskRows = [
    {
      id: 'story',
      title: activeProject.story.title || 'พัฒนาเรื่องราวภาพยนตร์',
      description: activeProject.story.synopsis,
      meta: 'Story development',
      status: activeProject.stageStatuses.story,
      icon: <BookOpen className="h-4 w-4" />,
      onClick: () => {
        setActiveStage('story');
        setNavSection('workspace');
      },
    },
    ...activeScenes.map((scene) => ({
      id: scene.id,
      title: `ฉากที่ ${scene.sceneNumber} · ${scene.thaiTitle}`,
      description: scene.description,
      meta: `${scene.duration}s · ${scene.shotType}`,
      status: scene.imageStatus,
      icon: <Clapperboard className="h-4 w-4" />,
      onClick: () => {
        setSelectedSceneId(scene.id);
        setActiveStage('storyboard');
        setNavSection('workspace');
      },
    })),
  ];
  const completed = activeProject.scenes.filter((scene) => scene.imageStatus === 'Approved').length;
  const completion = Math.round((completed / Math.max(activeProject.scenes.length, 1)) * 100);

  return (
    <div className="relative min-h-full overflow-hidden bg-[#0D0D0F]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 76% 4%, rgba(10,132,255,.10), transparent 32%), radial-gradient(circle at 18% 78%, rgba(100,210,255,.06), transparent 34%)',
        }}
      />

      <div className="relative mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#A1A1A6]">
            <button type="button" className="cursor-pointer transition-colors hover:text-white" onClick={() => setNavSection('dashboard')}>
              Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-[#6E6E73]" />
            <span className="text-[#F5F5F7]">Dashboard</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#6E6E73]" />
            <span className="text-[#64D2FF]">{activeProject.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden -space-x-2 sm:flex">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0D0D0F] bg-gradient-to-br from-[#64D2FF] to-[#0A84FF] text-[10px] font-bold text-white"
                >
                  {['AI', 'DP', 'MK'][i]}
                </div>
              ))}
              <button
                type="button"
                aria-label="เพิ่มสมาชิก"
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0D0D0F] bg-[#0A84FF] text-white cursor-pointer"
              >
                +
              </button>
            </div>
            <button
              type="button"
              aria-label="ค้นหา"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.10] bg-[#1C1C1E] text-[#F5F5F7] cursor-pointer hover:bg-[#2C2C2E]"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="การแจ้งเตือน"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.10] bg-[#1C1C1E] text-[#F5F5F7] cursor-pointer hover:bg-[#2C2C2E]"
            >
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,.82fr)]">
          <section className="min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#64D2FF]">VGEN AI workspace</p>
                <h1 className="mt-2 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.03em] text-[#F5F5F7] sm:text-5xl">
                  Make your production <span className="text-[#0A84FF]">simple.</span>
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#A1A1A6]">
                  จัดการเรื่องราว ฉาก ตัวละคร และเสียงในโปรเจกต์เดียว เพื่อให้ทีมสร้างภาพยนตร์ได้เร็วขึ้น
                </p>
              </div>
              <Button variant="primary" size="md" className="!rounded-full !px-5" onClick={() => setNewProjectModal(true)}>
                <Plus className="h-4 w-4" /> สร้างงานใหม่
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {[
                { label: 'กำลังทำ', icon: <CircleDot className="h-3.5 w-3.5 text-[#30D158]" /> },
                { label: 'โปรเจกต์', icon: <FolderKanban className="h-3.5 w-3.5" /> },
                { label: 'ความสำคัญสูง', icon: <Sparkles className="h-3.5 w-3.5" /> },
              ].map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.10] bg-[#1C1C1E] px-3 py-1.5 text-[11px] text-[#F5F5F7] transition-colors hover:bg-[#2C2C2E] cursor-pointer"
                >
                  {filter.icon}
                  {filter.label}
                  <ChevronDown className="h-3 w-3 text-[#8E8E93]" />
                </button>
              ))}
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.10] bg-[#1C1C1E] shadow-xl">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
                <div>
                  <p className="text-xs font-semibold text-[#F5F5F7]">งานที่กำลังทำ</p>
                  <p className="mt-0.5 text-[11px] text-[#8E8E93]">{activeProject.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProjectId(activeProject.id);
                    setNavSection('workspace');
                  }}
                  className="text-[11px] font-medium text-[#0A84FF] hover:text-[#64D2FF] cursor-pointer"
                >
                  เปิดสตูดิโอ <ChevronRight className="ml-0.5 inline h-3.5 w-3.5" />
                </button>
              </div>
              <div className="divide-y divide-white/[0.07]">
                {taskRows.map((task, index) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={task.onClick}
                    className={`group flex w-full items-start gap-3 px-4 py-4 text-left transition-all sm:px-5 ${
                      index === 1 ? 'bg-[#0A84FF]/12 shadow-[inset_3px_0_0_#0A84FF]' : 'hover:bg-white/[0.04]'
                    } cursor-pointer`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                        index === 1
                          ? 'border-[#0A84FF]/40 bg-[#0A84FF]/20 text-[#64D2FF]'
                          : 'border-white/[0.09] bg-[#141416] text-[#0A84FF]'
                      }`}
                    >
                      {task.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#F5F5F7]">{task.title}</span>
                        <StatusBadge status={task.status} />
                      </span>
                      <span className="mt-1 block line-clamp-2 text-xs leading-5 text-[#A1A1A6]">
                        {task.description || 'ยังไม่มีรายละเอียดเพิ่มเติมสำหรับงานนี้'}
                      </span>
                      <span className="mt-2 block text-[10px] text-[#8E8E93]">{task.meta}</span>
                    </span>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#6E6E73] transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3 sm:px-5">
                <span className="text-[11px] text-[#8E8E93]">ความคืบหน้าโปรเจกต์</span>
                <span className="text-xs font-semibold tabular-nums text-[#F5F5F7]">{activeProject.progress}%</span>
              </div>
              <div className="mx-4 mb-4 h-1.5 overflow-hidden rounded-full bg-white/[0.08] sm:mx-5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#64D2FF] to-[#0A84FF]"
                  style={{ width: `${activeProject.progress}%` }}
                />
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="apple-card p-4 text-[#F5F5F7]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Today note</p>
                  <p className="mt-2.5 text-xs leading-5 text-[#A1A1A6]">
                    โปรเจกต์วันนี้พร้อมเดินหน้าต่อ วางแผนฉากถัดไปและตรวจสอบเสียงก่อนส่งออก
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="แก้ไขบันทึก"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-[#F5F5F7] cursor-pointer hover:bg-white/[0.14]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#141416] px-3 py-2 text-[11px]">
                <span className="text-[#30D158]">● อัปเดตล่าสุด</span>
                <span className="font-medium text-[#A1A1A6]">เมื่อสักครู่</span>
              </div>
            </div>

            <div className="apple-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F5F5F7]">My files</h2>
                <button
                  type="button"
                  onClick={() => setNavSection('media')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-[#A1A1A6] cursor-pointer hover:bg-white/[0.12]"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.14] bg-[#141416] px-4 py-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl apple-app-icon text-white">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs text-[#F5F5F7]">ไฟล์สื่อจากโปรเจกต์นี้</p>
                <p className="mt-1 text-[10px] text-[#8E8E93]">{activeProject.scenes.length} scene assets พร้อมใช้งาน</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-1.5">
                  {['W', 'S', 'A'].map((letter) => (
                    <span
                      key={letter}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-[#1C1C1E] bg-[#0A84FF] text-[9px] font-bold text-white"
                    >
                      {letter}
                    </span>
                  ))}
                </div>
                <Button size="xs" variant="secondary" onClick={() => setNavSection('media')}>
                  <Images className="h-3.5 w-3.5" /> เปิดคลังสื่อ
                </Button>
              </div>
            </div>

            <div className="apple-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#F5F5F7]">Activity</h2>
                  <p className="mt-1 text-[10px] text-[#8E8E93]">{history.length} tasks completed</p>
                </div>
                <span className="rounded-full border border-[#0A84FF]/35 bg-[#0A84FF]/15 px-2.5 py-0.5 text-[10px] tabular-nums text-[#64D2FF]">
                  {completion}%
                </span>
              </div>
              <div className="mt-5 flex h-16 items-end gap-1.5">
                {[24, 42, 34, 58, 45, 70, 52, 82, 62, 76, 50, 88].map((height, index) => (
                  <div
                    key={index}
                    className={`flex-1 rounded-t-sm ${
                      index === 7 ? 'bg-[#64D2FF]' : 'bg-gradient-to-t from-[#0A84FF]/40 to-[#0A84FF]'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[9px] text-[#6E6E73]">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
                <span>Sun</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

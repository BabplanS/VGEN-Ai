import {
  Film,
  FolderKanban,
  FolderOpen,
  Grid,
  List,
  ChevronRight,
  CheckCircle2,
  Clock,
  Sparkles,
  BookOpen,
  Clapperboard,
  Video,
  Mic,
  Download,
  Trash2,
  Plus,
  Search,
  Zap,
  Users,
} from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { SceneCinematicArtwork } from '../components/SceneCinematicArtwork';
import { SelectionCheck } from '../components/SelectionCheck';

export function Projects({ studio, isMyProjectsOnly = false }: { studio: StudioState; isMyProjectsOnly?: boolean }) {
  const {
    setNavSection,
    projects,
    projectLoadState,
    reloadProjects,
    activeProjectId,
    setActiveProjectId,
    quota,
    history,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    setConfirmDialog,
    setNewProjectModal,
    showToast,
    handleDeleteProject,
    activeProject,
  } = studio;

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const projectHistory = history.filter((entry) => projects.some((project) => project.id === entry.projectId));
  const featuredScene = activeProject.scenes[0];
  const productionModules = [
    { label: 'เรื่องราว', detail: 'Story development', icon: <BookOpen className="w-4 h-4" />, status: activeProject.stageStatuses.story },
    { label: 'ตัวละคร', detail: 'Character bible', icon: <Users className="w-4 h-4" />, status: activeProject.stageStatuses.characters },
    { label: 'สตอรี่บอร์ด', detail: 'Shot planning', icon: <Clapperboard className="w-4 h-4" />, status: activeProject.stageStatuses.storyboard },
    { label: 'วิดีโอ', detail: 'Scene generation', icon: <Video className="w-4 h-4" />, status: activeProject.stageStatuses.video },
    { label: 'เสียง', detail: 'Voice & music', icon: <Mic className="w-4 h-4" />, status: activeProject.stageStatuses.audio },
    { label: 'ส่งออก', detail: 'Final master', icon: <Download className="w-4 h-4" />, status: activeProject.stageStatuses.export },
  ];

  return (
    <div className="relative min-h-full overflow-hidden bg-[#0D0D0F]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 75% -10%, rgba(10, 132, 255, 0.09), transparent 40%), radial-gradient(circle at 18% 95%, rgba(100, 210, 255, 0.05), transparent 36%)',
        }}
      />

      <div className="relative mx-auto max-w-[1540px] space-y-5 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        {!isMyProjectsOnly ? (
          <section className="apple-hero relative overflow-hidden rounded-[22px]">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 55% at 50% 0%, rgba(10, 132, 255, 0.14), transparent 72%)',
              }}
            />
            <div className="relative px-5 pb-7 pt-6 sm:px-8 lg:px-12 lg:pb-8 lg:pt-8">
              <div className="mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-[#64D2FF]">
                  <Sparkles className="h-3 w-3" /> AI Film Production Workspace
                </span>
                <h1 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#F5F5F7] sm:text-5xl lg:text-[50px]">
                  เปลี่ยนเรื่องราวให้กลายเป็น
                  <br className="hidden sm:block" />{' '}
                  <span className="bg-gradient-to-r from-[#64D2FF] via-[#0A84FF] to-[#5E5CE6] bg-clip-text text-transparent">
                    ภาพยนตร์ที่มีชีวิต
                  </span>
                </h1>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#A1A1A6] sm:text-[15px]">
                  วางแผน สร้าง และกำกับทุกฉากด้วย VGEN AI ตั้งแต่ไอเดียแรกจนถึงไฟล์ภาพยนตร์พร้อมส่งออก
                </p>
                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button variant="primary" size="md" className="!rounded-full !px-6" onClick={() => setNewProjectModal(true)}>
                    <Plus className="h-4 w-4" /> สร้างโปรเจกต์ใหม่ <ChevronRight className="h-4 w-4" />
                  </Button>
                {projects.length > 0 && (
                  <Button
                    variant="secondary"
                    size="md"
                    className="!rounded-full !px-6"
                    onClick={() => {
                      setActiveProjectId(activeProject.id);
                      setNavSection('workspace');
                    }}
                  >
                    เปิดสตูดิโอ <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7]">โปรเจกต์ของฉัน</h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#A1A1A6]">
                รวมผลงานภาพยนตร์ทั้งหมดของคุณไว้ในที่เดียว
              </p>
            </div>
            <Button variant="primary" size="md" className="!rounded-full !px-5" onClick={() => setNewProjectModal(true)}>
              <Plus className="h-4 w-4" /> สร้างโปรเจกต์ใหม่
            </Button>
          </div>
        )}

        {!isMyProjectsOnly && (
          <section className="ios-stats grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="apple-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A1A1A6]">โปรเจกต์ทั้งหมด</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0A84FF]/15 text-[#0A84FF]">
                  <FolderKanban className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-[#F5F5F7]">{projects.length}</p>
              <p className={`mt-1 text-xs ${projects.length ? 'text-[#30D158]' : 'text-[#8E8E93]'}`}>
                {projects.length ? 'พร้อมทำงานต่อได้ทันที' : 'ยังไม่มีโปรเจกต์ในฐานข้อมูล'}
              </p>
            </div>

            <div className="apple-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A1A1A6]">โควต้าคงเหลือ</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#64D2FF]/15 text-[#64D2FF]">
                  <Zap className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-[#F5F5F7]">
                {quota.remaining}
                <span className="ml-1 text-xs font-normal text-[#8E8E93]">/ {quota.total}</span>
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#64D2FF] to-[#0A84FF]"
                  style={{ width: `${Math.min(100, (quota.remaining / quota.total) * 100)}%` }}
                />
              </div>
            </div>

            <div className="apple-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A1A1A6]">ฉากที่อนุมัติแล้ว</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#30D158]/15 text-[#30D158]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-[#F5F5F7]">
                {projects.length ? activeProject.scenes.filter((s) => s.imageStatus === 'Approved').length : 0}
                <span className="ml-1 text-xs font-normal text-[#8E8E93]">/ {projects.length ? activeProject.scenes.length : 0}</span>
              </p>
              <p className="mt-1 text-xs text-[#8E8E93]">จากโปรเจกต์ที่กำลังเปิดอยู่</p>
            </div>

            <div className="apple-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A1A1A6]">การสร้างด้วย AI</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF9F0A]/15 text-[#FF9F0A]">
                  <Sparkles className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-[#F5F5F7]">{projectHistory.length}</p>
              <p className="mt-1 text-xs text-[#8E8E93]">{projectHistory[0] ? `ล่าสุด ${projectHistory[0].timestamp}` : 'ยังไม่มีประวัติการสร้าง'}</p>
            </div>
          </section>
        )}

        {/* Toolbar: Apple Search Field & Segmented View Toggle */}
        <div className="apple-card flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              aria-label="ค้นหาโปรเจกต์"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อโปรเจกต์หรือแนวภาพยนตร์..."
              className="w-full !rounded-full py-2 pl-9 pr-4 text-xs"
            />
          </div>
          <div className="apple-segmented inline-flex">
            <button
              aria-label="แสดงโปรเจกต์แบบตาราง"
              aria-pressed={viewMode === 'grid'}
              data-active={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className="apple-segmented-item min-h-8 min-w-9 cursor-pointer px-2.5 flex items-center justify-center text-[#A1A1A6] hover:text-[#F5F5F7]"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              aria-label="แสดงโปรเจกต์แบบรายการ"
              aria-pressed={viewMode === 'list'}
              data-active={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className="apple-segmented-item min-h-8 min-w-9 cursor-pointer px-2.5 flex items-center justify-center text-[#A1A1A6] hover:text-[#F5F5F7]"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Projects Grid / List */}
        {filtered.length === 0 ? (
          <section className="apple-card flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.10] bg-white/[0.04] text-[#64D2FF]">
              <FolderOpen className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-sm font-semibold text-[#F5F5F7]">
              {projectLoadState === 'loading'
                ? 'กำลังโหลดโปรเจกต์จากฐานข้อมูล…'
                : projectLoadState === 'error'
                  ? 'เชื่อมต่อฐานข้อมูลไม่ได้'
                  : projects.length === 0
                    ? 'ยังไม่มีโปรเจกต์'
                    : 'ไม่พบโปรเจกต์ที่ค้นหา'}
            </h2>
            <p className="mt-1.5 max-w-sm text-xs leading-5 text-[#A1A1A6]">
              {projectLoadState === 'error'
                ? 'ตรวจว่า Backend เชื่อมต่อฐานข้อมูลได้ แล้วลองโหลดรายการอีกครั้ง'
                : projects.length === 0
                  ? 'โปรเจกต์ที่สร้างและบันทึกในฐานข้อมูลจะแสดงที่นี่'
                  : 'ลองเปลี่ยนคำค้นหา หรือสร้างโปรเจกต์ใหม่'}
            </p>
            {projectLoadState === 'error' ? (
              <Button variant="secondary" size="sm" className="mt-4 !rounded-full" onClick={reloadProjects}>
                ลองโหลดอีกครั้ง
              </Button>
            ) : projectLoadState === 'ready' && projects.length === 0 ? (
              <Button variant="primary" size="sm" className="mt-4 !rounded-full" onClick={() => setNewProjectModal(true)}>
                <Plus className="h-3.5 w-3.5" /> สร้างโปรเจกต์ใหม่
              </Button>
            ) : null}
          </section>
        ) : viewMode === 'grid' ? (
          <div className="gallery-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr">
            {filtered.map((prj, i) => (
              <div key={prj.id} className="gallery-card overflow-hidden flex flex-col">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`เปิดโปรเจกต์ ${prj.name}`}
                  data-keep-dark="true"
                  className="gallery-card-art relative h-40 sm:h-44 cursor-pointer"
                  onClick={() => {
                    setActiveProjectId(prj.id);
                    setNavSection('workspace');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setActiveProjectId(prj.id);
                      setNavSection('workspace');
                    }
                  }}
                >
                  <SceneCinematicArtwork
                    artKey={i === 0 ? featuredScene.artKey : i === 1 ? 'erlang' : 'training'}
                    seed={i === 0 ? featuredScene.imageSeed : undefined}
                  />
                  <div className="absolute top-2.5 right-2.5">
                    <SelectionCheck selected={prj.id === activeProjectId} size="md" showUnselected={false} />
                  </div>
                  {i === 0 && (
                    <div className="absolute left-3.5 bottom-3.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/[0.18] text-[10px] font-medium text-[#64D2FF]">
                      โปรเจกต์ที่กำลังเปิด
                    </div>
                  )}
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/[0.12] text-[10.5px] font-mono tabular-nums text-[#F5F5F7]">
                    {prj.aspectRatio} • {prj.durationMinutes}m
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/[0.12] text-[10.5px] text-[#D1D1D6]">
                    {prj.visualStyle}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3.5 p-4">
                  <div>
                    <h3 className="line-clamp-2 text-[14px] font-semibold tracking-tight text-[#F5F5F7]">{prj.name}</h3>
                    <p className="text-[11px] text-[#A1A1A6] mt-0.5">{prj.genre}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className={`meta-chip ${prj.progress === 100 ? 'meta-chip-success' : 'meta-chip-accent'}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {prj.progress === 100 ? 'เสร็จแล้ว' : 'กำลังทำ'}
                      </span>
                      <span className="meta-chip">
                        <Film className="h-3 w-3" /> {prj.scenes.length} ฉาก
                      </span>
                      <span className="meta-chip">
                        <Clock className="h-3 w-3" /> {prj.durationMinutes} นาที
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#A1A1A6]">ความคืบหน้าการผลิต</span>
                      <span className="font-mono tabular-nums text-[#F5F5F7]">{prj.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#64D2FF] to-[#0A84FF]"
                        style={{ width: `${prj.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="text-[11px] text-[#8E8E93]">แก้ไขล่าสุด: {prj.lastEdited}</span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => {
                          setActiveProjectId(prj.id);
                          setNavSection('workspace');
                        }}
                      >
                        เปิดสตูดิโอ
                      </Button>
                      <Button
                        size="xs"
                        variant="danger"
                        ariaLabel={`ลบโปรเจกต์ ${prj.name}`}
                        onClick={() =>
                          setConfirmDialog({
                            title: 'ลบโปรเจกต์',
                            message: `ยืนยันลบโปรเจกต์ "${prj.name}" จากฐานข้อมูลหรือไม่? เรื่อง ตัวละคร และข้อมูลที่เกี่ยวข้องจะถูกลบถาวร`,
                            confirmLabel: 'ลบโปรเจกต์',
                            onConfirm: () => { void handleDeleteProject(prj.id); },
                          })
                        }
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="apple-card overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.03] text-[#A1A1A6] border-b border-white/[0.08]">
                <tr>
                  <th className="py-3 px-4 font-medium">ชื่อโปรเจกต์</th>
                  <th className="py-3 px-4 font-medium">แนวภาพยนตร์</th>
                  <th className="py-3 px-4 font-medium">สไตล์ภาพ</th>
                  <th className="py-3 px-4 font-medium">ความคืบหน้า</th>
                  <th className="py-3 px-4 font-medium text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((prj) => (
                  <tr key={prj.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3 px-4 font-medium text-[#F5F5F7]">{prj.name}</td>
                    <td className="py-3 px-4 text-[#A1A1A6]">{prj.genre}</td>
                    <td className="py-3 px-4 text-[#A1A1A6]">{prj.visualStyle}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#64D2FF]">{prj.progress}%</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => {
                          setActiveProjectId(prj.id);
                          setNavSection('workspace');
                        }}
                      >
                        เปิดสตูดิโอ
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isMyProjectsOnly && projects.length > 0 && (
          <section className="apple-card p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#F5F5F7]">เส้นทางการผลิตภาพยนตร์</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveProjectId(activeProject.id);
                  setNavSection('workspace');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0A84FF] hover:text-[#64D2FF] cursor-pointer transition-colors"
              >
                เปิดสตูดิโอ <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {productionModules.map((module) => (
                <button
                  key={module.label}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(activeProject.id);
                    setNavSection('workspace');
                  }}
                  className="group rounded-xl border border-white/[0.08] bg-[#141416] p-3.5 text-left transition-all hover:border-[#0A84FF]/45 hover:bg-[#242426] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A84FF]/14 text-[#0A84FF]">
                      {module.icon}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
                  </div>
                  <p className="mt-3.5 text-xs font-semibold text-[#F5F5F7]">{module.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#8E8E93]">{module.detail}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

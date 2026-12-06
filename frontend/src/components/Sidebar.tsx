import {
  Film,
  LayoutDashboard,
  FolderKanban,
  Images,
  History,
  CreditCard,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import type { NavSection } from '../types/domain';
import { Button } from '../components/Button';

export function Sidebar({ studio }: { studio: StudioState }) {
  const {
    navSection,
    setNavSection,
    mobileNavOpen,
    setMobileNavOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    setNewProjectModal,
  } = studio;

  const navItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'หน้าหลัก (แดชบอร์ด)', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'workspace', label: 'สตูดิโอผลิตหนัง', icon: <Film className="w-4 h-4 shrink-0" /> },
    { id: 'projects', label: 'โปรเจกต์ของฉัน', icon: <FolderKanban className="w-4 h-4 shrink-0" /> },
    { id: 'media', label: 'คลังสื่อ', icon: <Images className="w-4 h-4 shrink-0" /> },
    { id: 'history', label: 'ประวัติการสร้าง', icon: <History className="w-4 h-4 shrink-0" /> },
    { id: 'subscription', label: 'แพ็กเกจสมาชิก', icon: <CreditCard className="w-4 h-4 shrink-0" /> },
    { id: 'settings', label: 'ตั้งค่า', icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <>
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="ปิดเมนูหลัก"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 top-[54px] z-30 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={`apple-vibrancy-sidebar compact-nav fixed lg:static top-[54px] bottom-0 left-0 z-40 ${
          sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-56'
        } w-60 shrink-0 border-r border-white/[0.09] flex flex-col overflow-y-auto transition-[width,transform] duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="hidden items-center justify-between px-3 pt-3 pb-1 lg:flex">
          {!sidebarCollapsed && (
            <span className="px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8E8E93]">
              เมนูหลัก
            </span>
          )}
          <button
            type="button"
            aria-label={sidebarCollapsed ? 'ขยาย Sidebar' : 'หุบ Sidebar'}
            aria-expanded={!sidebarCollapsed}
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            className="ml-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1A6] transition-colors hover:bg-white/[0.10] hover:text-[#F5F5F7]"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="space-y-0.5 p-2.5 lg:p-2">
          <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E8E93] lg:hidden">
            เมนูหลัก
          </p>
          {navItems.map((item) => {
            const active = navSection === item.id;
            return (
              <button
                key={item.id}
                title={item.label}
                aria-label={item.label}
                onClick={() => {
                  setNavSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full rounded-[10px] px-2.5 py-2 text-xs lg:text-[11.5px] flex items-center gap-2.5 transition-all cursor-pointer ${
                  sidebarCollapsed ? 'lg:justify-center' : 'lg:justify-start'
                } ${
                  active
                    ? 'bg-[#0A84FF]/18 text-[var(--apple-label)] border border-[#0A84FF]/35 font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-white/[0.06] border border-transparent'
                }`}
              >
                <span className={active ? 'text-[#0A84FF]' : 'text-[#8E8E93]'}>{item.icon}</span>
                <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : 'lg:inline'}`}>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto border-t border-white/[0.08] p-3 lg:p-2.5">
          <Button
            variant="primary"
            size="xs"
            ariaLabel="สร้างโปรเจกต์ใหม่"
            className={`w-full ${sidebarCollapsed ? 'lg:mx-auto lg:h-10 lg:w-10 lg:px-0' : 'lg:w-full'}`}
            onClick={() => {
              setNewProjectModal(true);
              setMobileNavOpen(false);
            }}
          >
            <Plus className="w-3.5 h-3.5" />{' '}
            <span className={sidebarCollapsed ? 'lg:hidden' : 'lg:inline'}>สร้างโปรเจกต์ใหม่</span>
          </Button>
        </div>
      </aside>
    </>
  );
}

import {
  Film,
  ChevronRight,
  CheckCircle2,
  Menu,
  Zap,
  PanelRightOpen,
  LogIn,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';

export function Topbar({ studio }: { studio: StudioState }) {
  const {
    navSection,
    setNavSection,
    activeStage,
    themeMode,
    setThemeMode,
    inspectorOpen,
    setInspectorOpen,
    mobileNavOpen,
    setMobileNavOpen,
    quota,
    autosaveStatus,
    currentUser,
    setCurrentUser,
    setAuthModal,
    setAuthForm,
    showToast,
    activeProject,
    projects,
    STAGE_LABEL_MAP,
  } = studio;

  return (
    <header className="apple-vibrancy-bar h-[54px] shrink-0 border-b border-white/[0.09] px-3 lg:px-5 flex items-center justify-between gap-3 relative z-50">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="เปิดเมนูหลัก"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
          className="lg:hidden w-9 h-9 rounded-[10px] bg-white/[0.07] border border-white/[0.10] text-[#F5F5F7] flex items-center justify-center cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          onClick={() => setNavSection('dashboard')}
          className="flex items-center gap-2.5 pr-3 border-r border-white/[0.09] cursor-pointer shrink-0"
        >
          <div className="apple-app-icon w-7 h-7 rounded-[8px] flex items-center justify-center">
            <Film className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[13px] font-semibold tracking-tight text-[#F5F5F7]">VGEN AI</span>
          <span className="hidden xl:inline text-[11px] text-[#AEAEB2]">Film Studio</span>
        </button>

        {/* Breadcrumb */}
        <div className="hidden md:flex items-center gap-1.5 text-[11px] text-[#A1A1A6] truncate">
          <span className="hover:text-[#F5F5F7] cursor-pointer transition-colors" onClick={() => setNavSection('dashboard')}>
            พื้นที่ทำงาน
          </span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#6E6E73]" />
          <span className="text-[#F5F5F7] font-medium truncate max-w-[240px]">
            {projects.length > 0 ? activeProject.name : 'ยังไม่มีโปรเจกต์'}
          </span>
          {navSection === 'workspace' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#6E6E73]" />
              <span className="text-[#64D2FF] font-medium">{STAGE_LABEL_MAP[activeStage]}</span>
            </>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-[#A1A1A6] pr-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#30D158]" /> {autosaveStatus}
        </span>

        <button
          onClick={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
          type="button"
          title={themeMode === 'dark' ? 'สลับเป็นโหมดสว่าง (Light Mode)' : 'สลับเป็นโหมดมืด (Dark Mode)'}
          aria-label={themeMode === 'dark' ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
          className="h-8 w-8 sm:w-auto sm:px-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.10] text-[11px] font-medium text-[#F5F5F7] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          {themeMode === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#FF9F0A]" /> : <Moon className="w-3.5 h-3.5 text-[#007AFF]" />}
          <span className="hidden xl:inline">{themeMode === 'dark' ? 'สว่าง' : 'มืด'}</span>
        </button>

        <button
          onClick={() => setNavSection('subscription')}
          type="button"
          aria-label="ดูเครดิตคงเหลือ"
          className="max-sm:h-8 max-sm:w-8 max-sm:px-0 px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.10] text-[11px] font-medium tabular-nums text-[#F5F5F7] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Zap className="w-3 h-3 text-[#0A84FF]" />
          <span className="hidden sm:inline">{quota.remaining} เครดิต</span>
        </button>

        {navSection === 'workspace' && (
          <Button
            size="xs"
            variant="secondary"
            ariaLabel={inspectorOpen ? 'ซ่อนแผงควบคุม' : 'เปิดแผงควบคุม'}
            onClick={() => setInspectorOpen((open) => !open)}
            className={inspectorOpen ? 'lg:hidden' : ''}
          >
            <PanelRightOpen className="w-3.5 h-3.5" />
          </Button>
        )}

        {/* Account Controls */}
        <div className="flex items-center gap-2 pl-2.5 border-l border-white/[0.09]">
          {currentUser ? (
            <>
              <button
                type="button"
                aria-label={`เปิดโปรไฟล์ ${currentUser.name}`}
                onClick={() => setNavSection('profile')}
                className={`flex items-center gap-2 px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                  navSection === 'profile'
                    ? 'bg-[#0A84FF]/18 border-[#0A84FF]/50 text-[#FFFFFF]'
                    : 'bg-white/[0.07] hover:bg-white/[0.12] border-white/[0.10] text-[#F5F5F7]'
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-[#0A84FF] flex items-center justify-center text-[10px] font-semibold text-white">
                  {currentUser.initials}
                </div>
                <span className="hidden sm:inline text-[11px] font-medium max-w-[110px] truncate">
                  {currentUser.name}
                </span>
              </button>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setCurrentUser(null);
                  if (navSection === 'profile') setNavSection('dashboard');
                  showToast('ออกจากระบบเรียบร้อยแล้ว');
                }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ออก</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                size="xs"
                variant="secondary"
                ariaLabel="เข้าสู่ระบบ"
                className="max-sm:h-8 max-sm:w-8 max-sm:px-0"
                onClick={() => {
                  setAuthForm({ name: '', email: '', password: '', confirmPassword: '' });
                  setAuthModal('login');
                }}
              >
                <LogIn className="w-3.5 h-3.5" /> <span className="hidden sm:inline">เข้าสู่ระบบ</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

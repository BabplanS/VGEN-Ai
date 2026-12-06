import { Plus, Check, LogIn, LogOut } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';

export function Profile({ studio }: { studio: StudioState }) {
  const { setNavSection, projects, quota, history, currentUser, setCurrentUser, setAuthModal, setNewProjectModal, showToast } =
    studio;

  if (!currentUser) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="apple-card p-7 text-center space-y-3">
          <p className="text-sm font-semibold text-[#F5F5F7]">ยังไม่ได้เข้าสู่ระบบ</p>
          <p className="text-xs text-[#A1A1A6]">กรุณาเข้าสู่ระบบเพื่อดูข้อมูลบัญชีและโปรเจกต์ของคุณ</p>
          <div className="pt-1">
            <Button variant="primary" size="md" onClick={() => setAuthModal('login')}>
              <LogIn className="w-4 h-4" /> เข้าสู่ระบบ
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* User Header Card */}
      <div className="apple-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full apple-app-icon flex items-center justify-center text-lg font-semibold text-white">
            {currentUser.initials}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">{currentUser.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#0A84FF]/16 border border-[#0A84FF]/35 text-[11px] font-medium text-[#64D2FF]">
                แพ็กเกจ {quota.plan}
              </span>
            </div>
            <p className="text-xs text-[#A1A1A6] mt-1">{currentUser.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setNewProjectModal(true)}>
            <Plus className="w-3.5 h-3.5" /> สร้างโปรเจกต์ใหม่
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentUser(null);
              setNavSection('dashboard');
              showToast('ออกจากระบบเรียบร้อยแล้ว');
            }}
          >
            <LogOut className="w-3.5 h-3.5" /> ออกจากระบบ
          </Button>
        </div>
      </div>

      {/* Account Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="apple-card p-4">
          <p className="text-[11px] text-[#A1A1A6]">โปรเจกต์ของคุณ</p>
          <p className="text-2xl font-semibold tabular-nums text-[#F5F5F7] mt-1">{projects.length} เรื่อง</p>
          <button
            onClick={() => setNavSection('projects')}
            className="text-[11px] text-[#0A84FF] hover:text-[#64D2FF] mt-1.5 cursor-pointer font-medium"
          >
            ดูโปรเจกต์ทั้งหมด →
          </button>
        </div>
        <div className="apple-card p-4">
          <p className="text-[11px] text-[#A1A1A6]">โควต้าคงเหลือ</p>
          <p className="text-2xl font-semibold tabular-nums text-[#F5F5F7] mt-1">
            {quota.remaining} <span className="text-xs font-normal text-[#8E8E93]">/ {quota.total} เครดิต</span>
          </p>
          <button
            onClick={() => setNavSection('subscription')}
            className="text-[11px] text-[#0A84FF] hover:text-[#64D2FF] mt-1.5 cursor-pointer font-medium"
          >
            จัดการแพ็กเกจสมาชิก →
          </button>
        </div>
        <div className="apple-card p-4">
          <p className="text-[11px] text-[#A1A1A6]">ประวัติการสร้างด้วย AI</p>
          <p className="text-2xl font-semibold tabular-nums text-[#F5F5F7] mt-1">{history.length} รายการ</p>
          <button
            onClick={() => setNavSection('history')}
            className="text-[11px] text-[#0A84FF] hover:text-[#64D2FF] mt-1.5 cursor-pointer font-medium"
          >
            ดูประวัติทั้งหมด →
          </button>
        </div>
      </div>

      {/* Profile Edit Box */}
      <div className="apple-card p-5 space-y-4">
        <div className="border-b border-white/[0.08] pb-3">
          <h2 className="text-sm font-semibold text-[#F5F5F7]">ข้อมูลผู้ใช้งาน</h2>
          <p className="text-[11px] text-[#A1A1A6] mt-0.5">แสดงเฉพาะชื่อจริง (ไม่ต้องใส่นามสกุล)</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">ชื่อ (ไม่ต้องใส่นามสกุล)</label>
            <input
              value={currentUser.name}
              onChange={(e) => {
                const onlyFirst = e.target.value.split(/\s+/)[0] || '';
                setCurrentUser({
                  ...currentUser,
                  name: onlyFirst,
                  initials: (onlyFirst || 'U').slice(0, 2).toUpperCase(),
                });
              }}
              placeholder="เช่น แบบแปลน"
              className="w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1.5">อีเมลบัญชี</label>
            <input value={currentUser.email} readOnly className="w-full px-3 py-2 text-xs opacity-70" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <Button variant="secondary" size="sm" onClick={() => setNavSection('dashboard')}>
            กลับหน้าหลัก (แดชบอร์ด)
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => showToast(`บันทึกชื่อผู้ใช้ "${currentUser.name}" เรียบร้อยแล้ว`)}
          >
            <Check className="w-3.5 h-3.5" /> บันทึกข้อมูล
          </Button>
        </div>
      </div>
    </div>
  );
}

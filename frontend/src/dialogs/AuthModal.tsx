import { LogIn, UserPlus, X } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';

export function AuthModal({ studio }: { studio: StudioState }) {
  const { authModal, setAuthModal, authForm, setAuthForm, handleAuthSubmit } = studio;
  if (!authModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleAuthSubmit}
        className="apple-sheet w-full max-w-md rounded-2xl border border-white/[0.12] p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F7] flex items-center gap-2">
              {authModal === 'login' ? (
                <>
                  <LogIn className="w-4 h-4 text-[#0A84FF]" /> เข้าสู่ระบบ (Log in)
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-[#0A84FF]" /> สมัครสมาชิก (Sign up)
                </>
              )}
            </h3>
            <p className="text-[11px] text-[#A1A1A6] mt-0.5">
              {authModal === 'login'
                ? 'เข้าสู่ระบบ VGEN AI เพื่อจัดการโปรเจกต์ภาพยนตร์และโควต้าของคุณ'
                : 'สร้างบัญชีใหม่เพื่อเริ่มต้นสร้างภาพยนตร์ด้วย VGEN AI'}
            </p>
          </div>
          <button
            type="button"
            aria-label="ปิด"
            onClick={() => setAuthModal(null)}
            className="text-[#8E8E93] hover:text-white cursor-pointer p-1 rounded-full hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Apple Segmented Control: Log in / Sign up (50/50 split) */}
        <div className="apple-segmented grid grid-cols-2 w-full">
          <button
            type="button"
            data-active={authModal === 'login'}
            onClick={() => setAuthModal('login')}
            className="apple-segmented-item w-full py-1.5 text-center text-xs font-medium cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7]"
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            data-active={authModal === 'signup'}
            onClick={() => setAuthModal('signup')}
            className="apple-segmented-item w-full py-1.5 text-center text-xs font-medium cursor-pointer text-[#A1A1A6] hover:text-[#F5F5F7]"
          >
            สมัครสมาชิก
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {authModal === 'signup' && (
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">ชื่อ (ไม่ต้องใส่นามสกุล)</label>
              <input
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                placeholder="เช่น แบบแปลน"
                className="w-full px-3 py-2 text-xs"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">อีเมล</label>
            <input
              type="email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              placeholder="name@studio.com"
              className="w-full px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">รหัสผ่าน</label>
            <input
              type="password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs"
            />
          </div>

          {authModal === 'signup' && (
            <div>
              <label className="text-[11px] font-medium text-[#A1A1A6] block mb-1">ยืนยันรหัสผ่าน</label>
              <input
                type="password"
                value={authForm.confirmPassword}
                onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
          <Button variant="secondary" onClick={() => setAuthModal(null)}>
            ยกเลิก
          </Button>
          <Button type="submit" variant="primary">
            {authModal === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชีผู้ใช้'}
          </Button>
        </div>
      </form>
    </div>
  );
}

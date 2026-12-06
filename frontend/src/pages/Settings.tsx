import { Moon, Sun } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';

export function SettingsPage({ studio }: { studio: StudioState }) {
  const { navSection, themeMode, setThemeMode, showToast } = studio;
  if (navSection !== 'settings') return null;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">ตั้งค่าสตูดิโอ</h1>
        <p className="text-xs text-[#A1A1A6] mt-1">การตั้งค่ารูปแบบการแสดงผล Liquid Glass และค่าเริ่มต้นของพื้นที่ทำงาน</p>
      </div>
      <div className="apple-card divide-y divide-white/[0.07] text-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="font-medium text-[#F5F5F7]">โหมดสีหน้าจอ (Appearance)</p>
            <p className="text-[#A1A1A6] mt-0.5">เลือกระหว่างโหมดมืดและโหมดสว่างพร้อมวัสดุ Liquid Glass</p>
          </div>
          <div className="apple-segmented inline-flex">
            <button
              type="button"
              data-active={themeMode === 'dark'}
              onClick={() => {
                setThemeMode('dark');
                showToast('เปลี่ยนเป็นโหมดมืด (Dark Liquid Glass) แล้ว');
              }}
              className="apple-segmented-item px-3 py-1.5 text-[11px] font-medium cursor-pointer flex items-center gap-1.5 text-[#A1A1A6] hover:text-[#F5F5F7]"
            >
              <Moon className="w-3.5 h-3.5" /> โหมดมืด
            </button>
            <button
              type="button"
              data-active={themeMode === 'light'}
              onClick={() => {
                setThemeMode('light');
                showToast('เปลี่ยนเป็นโหมดสว่าง (Light Liquid Glass) แล้ว');
              }}
              className="apple-segmented-item px-3 py-1.5 text-[11px] font-medium cursor-pointer flex items-center gap-1.5 text-[#A1A1A6] hover:text-[#F5F5F7]"
            >
              <Sun className="w-3.5 h-3.5" /> โหมดสว่าง
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="font-medium text-[#F5F5F7]">ภาษาของระบบ</p>
            <p className="text-[#A1A1A6] mt-0.5">แสดงผลเมนูและปุ่มควบคุมเป็นภาษาไทย</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/[0.10] text-[#F5F5F7] font-medium">
            ภาษาไทย
          </span>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="font-medium text-[#F5F5F7]">บันทึกงานอัตโนมัติ</p>
            <p className="text-[#A1A1A6] mt-0.5">บันทึกโปรเจกต์อัตโนมัติเมื่อมีการแก้ไข</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#30D158]/14 border border-[#30D158]/28 text-[#30D158] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#30D158]" />
            เปิดใช้งาน
          </span>
        </div>
      </div>
    </div>
  );
}

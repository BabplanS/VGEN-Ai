import React from 'react';
import type { StageStatus, AssetStatus } from '../types/domain';

export const StatusBadge: React.FC<{ status: StageStatus | AssetStatus }> = ({ status }) => {
  const styles: Record<string, string> = {
    Approved: 'bg-[#30D158]/14 text-[#30D158] border-[#30D158]/28',
    'In Progress': 'bg-[#0A84FF]/15 text-[#64D2FF] border-[#0A84FF]/30',
    Generating: 'bg-[#0A84FF]/20 text-[#64D2FF] border-[#0A84FF]/40 animate-pulse',
    'Awaiting Approval': 'bg-[#FF9F0A]/15 text-[#FFB340] border-[#FF9F0A]/30',
    'Needs Update': 'bg-[#FF9F0A]/18 text-[#FFD426] border-[#FF9F0A]/35',
    Failed: 'bg-[#FF453A]/15 text-[#FF6961] border-[#FF453A]/30',
    'Not Started': 'bg-white/[0.06] text-[#A1A1A6] border-white/[0.10]',
    Draft: 'bg-white/[0.06] text-[#A1A1A6] border-white/[0.10]',
  };
  const dotColors: Record<string, string> = {
    Approved: 'bg-[#30D158]',
    'In Progress': 'bg-[#0A84FF]',
    Generating: 'bg-[#64D2FF]',
    'Awaiting Approval': 'bg-[#FF9F0A]',
    'Needs Update': 'bg-[#FFD426]',
    Failed: 'bg-[#FF453A]',
    'Not Started': 'bg-[#8E8E93]',
    Draft: 'bg-[#8E8E93]',
  };
  const thaiLabels: Record<string, string> = {
    Approved: 'อนุมัติแล้ว',
    'In Progress': 'กำลังดำเนินการ',
    Generating: 'กำลังสร้าง...',
    'Awaiting Approval': 'รออนุมัติ',
    'Needs Update': 'ควรอัปเดต',
    Failed: 'ล้มเหลว',
    'Not Started': 'ยังไม่เริ่ม',
    Draft: 'ฉบับร่าง',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${styles[status] || styles.Draft}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status] || 'bg-[#8E8E93]'}`} />
      {thaiLabels[status] || status}
    </span>
  );
};

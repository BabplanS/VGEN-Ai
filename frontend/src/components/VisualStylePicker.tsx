import React from 'react';
import type { VisualStyle } from '../types/domain';
import { SelectionCheck } from './SelectionCheck';
const VISUAL_STYLE_OPTIONS: {
  id: VisualStyle;
  label: string;
  thaiLabel: string;
  desc: string;
}[] = [
  { id: 'Cinematic Realistic', label: 'Cinematic Realistic', thaiLabel: 'ภาพยนตร์สมจริง', desc: 'แสงเงาคมชัดระดับ IMAX' },
  { id: 'Anime', label: 'Anime', thaiLabel: 'อนิเมะญี่ปุ่น', desc: 'เส้นคม สีสดใส ท้องฟ้าพาสเทล' },
  { id: '3D Animation', label: '3D Animation', thaiLabel: 'แอนิเมชัน 3D', desc: 'แสงนุ่ม มีมิติแบบสตูดิโอ 3D' },
  { id: 'Fantasy', label: 'Fantasy', thaiLabel: 'แฟนตาซีเหนือจริง', desc: 'เวทมนตร์ ละอองแสง อลังการ' },
  { id: 'Illustration', label: 'Illustration', thaiLabel: 'ภาพวาดดิจิทัล', desc: 'ลายเส้นฝีแปรง ศิลปะสีน้ำ' },
];

const VisualStylePreviewArt: React.FC<{ styleId: VisualStyle }> = ({ styleId }) => {
  const uid = `vstyle-${styleId.replace(/\s+/g, '-')}`;
  return (
    <svg viewBox="0 0 180 100" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
      <defs>
        {styleId === 'Cinematic Realistic' && (
          <>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#7C2D12" />
            </linearGradient>
            <radialGradient id={`${uid}-flare`} cx="72%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </>
        )}
        {styleId === 'Anime' && (
          <>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </>
        )}
        {styleId === '3D Animation' && (
          <>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#312E81" />
              <stop offset="55%" stopColor="#6D28D9" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <radialGradient id={`${uid}-orb`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#4C1D95" />
            </radialGradient>
          </>
        )}
        {styleId === 'Fantasy' && (
          <>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="45%" stopColor="#581C87" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <radialGradient id={`${uid}-magic`} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#A855F7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
            </radialGradient>
          </>
        )}
        {styleId === 'Illustration' && (
          <>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#292524" />
              <stop offset="50%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </>
        )}
      </defs>

      <rect width="180" height="100" fill={`url(#${uid}-bg)`} />

      {styleId === 'Cinematic Realistic' && (
        <g>
          <rect width="180" height="100" fill={`url(#${uid}-flare)`} />
          <line x1="25" y1="38" x2="175" y2="38" stroke="#FDE68A" strokeWidth="1.2" opacity="0.45" />
          <path d="M 0 100 L 0 70 L 42 46 L 82 68 L 128 40 L 180 65 L 180 100 Z" fill="#090A0D" />
          <circle cx="92" cy="58" r="5" fill="#090A0D" />
          <path d="M 85 88 L 88 64 L 96 64 L 100 88 Z" fill="#090A0D" />
          <rect x="0" y="0" width="180" height="8" fill="#000000" />
          <rect x="0" y="92" width="180" height="8" fill="#000000" />
        </g>
      )}

      {styleId === 'Anime' && (
        <g>
          {/* Crisp cel-shaded clouds */}
          <path d="M 10 56 Q 28 34 52 44 Q 72 26 98 44 Q 118 36 135 56 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M 18 56 Q 48 46 84 52 Q 110 46 135 56 Z" fill="#BAE6FD" opacity="0.7" />
          <circle cx="145" cy="24" r="11" fill="#FEF9C3" />
          {/* Anime hilltop & silhouette */}
          <path d="M 0 100 Q 55 68 115 80 T 180 72 L 180 100 Z" fill="#0F766E" />
          <path d="M 0 100 Q 70 78 180 86 L 180 100 Z" fill="#115E59" />
          {/* Sparkling star accent */}
          <path d="M 40 20 L 42 26 L 48 28 L 42 30 L 40 36 L 38 30 L 32 28 L 38 26 Z" fill="#FFFFFF" />
        </g>
      )}

      {styleId === '3D Animation' && (
        <g>
          <ellipse cx="90" cy="82" rx="52" ry="11" fill="#1E1B4B" opacity="0.55" />
          <circle cx="90" cy="48" r="24" fill={`url(#${uid}-orb)`} />
          <circle cx="44" cy="60" r="12" fill="#F472B6" opacity="0.85" />
          <circle cx="40" cy="56" r="4" fill="#FFFFFF" opacity="0.55" />
          <circle cx="138" cy="36" r="9" fill="#38BDF8" opacity="0.9" />
          <circle cx="135" cy="33" r="3" fill="#FFFFFF" opacity="0.65" />
        </g>
      )}

      {styleId === 'Fantasy' && (
        <g>
          <rect width="180" height="100" fill={`url(#${uid}-magic)`} />
          {/* Floating mythic citadel */}
          <polygon points="62,62 90,82 118,62" fill="#1C1917" />
          <path d="M 70 62 L 75 44 L 83 44 L 86 30 L 94 30 L 97 44 L 105 44 L 110 62 Z" fill="#18181B" stroke="#F59E0B" strokeWidth="1" />
          {/* Glowing magic ring & particles */}
          <ellipse cx="90" cy="54" rx="46" ry="12" fill="none" stroke="#FDE047" strokeWidth="1.2" opacity="0.7" />
          <circle cx="34" cy="28" r="2" fill="#FEF08A" />
          <circle cx="148" cy="24" r="2.2" fill="#E879F9" />
          <circle cx="136" cy="70" r="1.8" fill="#FEF08A" />
          <circle cx="48" cy="74" r="1.5" fill="#C084FC" />
        </g>
      )}

      {styleId === 'Illustration' && (
        <g>
          {/* Painterly warm sun & ink-wash peaks */}
          <circle cx="132" cy="34" r="18" fill="#FEF3C7" opacity="0.85" />
          <path d="M 0 100 Q 38 48 82 72 Q 124 44 180 68 L 180 100 Z" fill="#451A03" opacity="0.75" />
          <path d="M 0 100 Q 60 66 120 82 T 180 76 L 180 100 Z" fill="#1C1917" opacity="0.9" />
          {/* Stylized brush strokes */}
          <path d="M 16 26 Q 48 16 86 24" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.45" />
          <path d="M 24 34 Q 56 28 76 34" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.4" />
        </g>
      )}
    </svg>
  );
};

export const VisualStylePicker: React.FC<{
  value: VisualStyle;
  onChange: (style: VisualStyle) => void;
}> = ({ value, onChange }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <label className="text-[11px] font-medium text-[#A1A1A6]">
        สไตล์ภาพ (เลือกฟีลและโทนภาพที่ต้องการ)
      </label>
      <span className="text-[11px] font-medium text-[#64D2FF]">{value}</span>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
      {VISUAL_STYLE_OPTIONS.map((opt) => {
        const selected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`group rounded-xl overflow-hidden border text-left transition-all cursor-pointer flex flex-col ${
              selected
                ? 'border-[#0A84FF] bg-[#0A84FF]/14 ring-1 ring-[#0A84FF]/60 shadow-[0_6px_18px_rgba(10,132,255,0.18)]'
                : 'border-white/[0.10] bg-[#141416] hover:border-white/[0.22]'
            }`}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0D0D0F]">
              <VisualStylePreviewArt styleId={opt.id} />
              <div className="absolute top-1.5 right-1.5">
                <SelectionCheck selected={selected} size="xs" />
              </div>
            </div>
            <div className="p-2 flex-1 flex flex-col justify-between">
              <p className={`text-[11px] font-semibold leading-tight ${selected ? 'text-[#FFFFFF]' : 'text-[#F5F5F7]'}`}>
                {opt.thaiLabel}
              </p>
              <p className="text-[10px] text-[#A1A1A6] mt-0.5 leading-snug line-clamp-1">{opt.desc}</p>
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

// ============================================================================
// 4. REUSABLE UI PRIMITIVES (PROFESSIONAL DARK DESIGN SYSTEM)
// ============================================================================

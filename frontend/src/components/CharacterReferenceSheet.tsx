import React from 'react';
import type { CharacterAsset } from '../types/domain';
export const CharacterReferenceSheet: React.FC<{
  character: CharacterAsset;
  compact?: boolean;
}> = ({ character, compact = false }) => {
  const { archetype, primaryColor, accentColor } = character;
  const skin = archetype === 'wukong' ? '#D6A477' : '#EBC9AE';
  const armor = primaryColor;
  const trim = accentColor;

  const renderFullBody = (view: 'front' | 'side' | 'back') => {
    const isSide = view === 'side';
    const isBack = view === 'back';
    const w = isSide ? 0.52 : 1;

    return (
      <svg viewBox="0 0 140 220" className="w-full h-full">
        {/* Subtle studio calibration lines */}
        {[46, 86, 134, 194].map((y) => (
          <line key={y} x1="10" y1={y} x2="130" y2={y} stroke="rgba(255,255,255,0.10)" strokeWidth="0.7" strokeDasharray="3 3" />
        ))}
        <ellipse cx="70" cy="198" rx={isSide ? 18 : 28} ry="5" fill="#000" opacity="0.45" />

        {/* Cape / Cloak */}
        {(archetype === 'wukong' || archetype === 'erlang' || archetype === 'tang') && (
          <path
            d={`M ${70 - 24 * w} 68 L ${70 + 24 * w} 68 L ${70 + (isSide ? 18 : 34)} 184 L ${70 - (isSide ? 24 : 34)} 184 Z`}
            fill={archetype === 'tang' ? '#991B1B' : trim}
            opacity={isBack ? 0.95 : 0.72}
          />
        )}

        {/* Legs / Robe lower */}
        {archetype === 'jade' || archetype === 'tang' ? (
          <path
            d={`M ${70 - 20 * w} 118 L ${70 + 20 * w} 118 L ${70 + 28 * w} 194 L ${70 - 28 * w} 194 Z`}
            fill={armor}
            stroke={trim}
            strokeWidth="1.2"
          />
        ) : (
          <g>
            <rect x={70 - 15 * w} y="122" width={12 * w + 3} height="70" rx="3" fill="#18181B" />
            {!isSide && <rect x={70 + 3} y="122" width={12 * w + 3} height="70" rx="3" fill="#18181B" />}
            <rect x={70 - 16 * w} y="166" width={13 * w + 3} height="28" rx="2" fill={armor} stroke={trim} strokeWidth="0.9" />
            {!isSide && <rect x={70 + 2} y="166" width={13 * w + 3} height="28" rx="2" fill={armor} stroke={trim} strokeWidth="0.9" />}
          </g>
        )}

        {/* Torso / Armor */}
        <path
          d={`M ${70 - 24 * w} 68 L ${70 + 24 * w} 68 L ${70 + 18 * w} 122 L ${70 - 18 * w} 122 Z`}
          fill={armor}
          stroke={trim}
          strokeWidth="1.2"
        />
        {!isBack && (
          <path
            d={`M ${70 - 14 * w} 74 L ${70 + 14 * w} 74 L ${70 + 10 * w} 102 L ${70 - 10 * w} 102 Z`}
            fill={trim}
            opacity="0.35"
          />
        )}

        {/* Arms */}
        <rect x={70 - 30 * w} y="70" width={9} height="54" rx="4" fill={armor} stroke="#30323A" strokeWidth="0.8" />
        {!isSide && <rect x={70 + 21 * w} y="70" width={9} height="54" rx="4" fill={armor} stroke="#30323A" strokeWidth="0.8" />}

        {/* Head */}
        <rect x="65" y="56" width="10" height="12" rx="3" fill={skin} />
        <ellipse cx="70" cy="44" rx={isSide ? 13 : 14} ry="16" fill={skin} />

        {/* Archetype Signature Headgear & Features */}
        {archetype === 'wukong' && (
          <g>
            <path d="M 55 36 Q 70 28 85 36" fill="none" stroke="#F59E0B" strokeWidth="3.5" />
            <path d="M 66 30 Q 42 10 28 18" fill="none" stroke="#EF4444" strokeWidth="1.8" />
            <path d="M 74 30 Q 98 10 112 18" fill="none" stroke="#EF4444" strokeWidth="1.8" />
            {!isBack && (
              <>
                <circle cx={isSide ? 77 : 65} cy="43" r="1.8" fill="#F59E0B" />
                {!isSide && <circle cx="75" cy="43" r="1.8" fill="#F59E0B" />}
              </>
            )}
          </g>
        )}

        {archetype === 'jade' && (
          <g>
            <rect x="50" y="23" width="40" height="6" rx="1" fill="#EAB308" />
            {[54, 62, 70, 78, 86].map((x) => (
              <line key={x} x1={x} y1="29" x2={x} y2="39" stroke="#FDE047" strokeWidth="1" />
            ))}
            {!isBack && <path d="M 63 54 L 70 76 L 77 54 Z" fill="#E4E4E7" />}
          </g>
        )}

        {archetype === 'erlang' && (
          <g>
            <polygon points="62,30 70,16 78,30" fill="#94A3B8" stroke="#38BDF8" strokeWidth="1" />
            {!isBack && (
              <>
                <circle cx={isSide ? 79 : 70} cy="36" r="2.2" fill="#38BDF8" />
                <circle cx={isSide ? 76 : 65} cy="44" r="1.6" fill="#0F172A" />
                {!isSide && <circle cx="75" cy="44" r="1.6" fill="#0F172A" />}
              </>
            )}
          </g>
        )}

        {archetype === 'tang' && (
          <g>
            <path d="M 55 40 Q 70 22 85 40 Z" fill="#DC2626" stroke="#F59E0B" strokeWidth="1.2" />
            {!isBack && (
              <>
                <circle cx={isSide ? 76 : 65} cy="45" r="1.5" fill="#18181B" />
                {!isSide && <circle cx="75" cy="45" r="1.5" fill="#18181B" />}
              </>
            )}
          </g>
        )}
      </svg>
    );
  };

  const renderCloseUp = () => (
    <svg viewBox="0 0 140 220" className="w-full h-full">
      <rect width="140" height="220" fill="#14161B" />
      <circle cx="70" cy="95" r="56" fill={trim} opacity="0.12" />
      <path d="M 18 220 Q 28 164 70 164 Q 112 164 122 220 Z" fill={armor} stroke={trim} strokeWidth="1.5" />
      <rect x="56" y="138" width="28" height="30" rx="8" fill={skin} />
      <ellipse cx="70" cy="100" rx="36" ry="44" fill={skin} />

      {/* Eyes & Brows */}
      <line x1="48" y1="88" x2="62" y2="90" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
      <line x1="92" y1="88" x2="78" y2="90" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
      <circle cx="55" cy="100" r="4.5" fill={archetype === 'wukong' ? '#F59E0B' : '#18181B'} />
      <circle cx="85" cy="100" r="4.5" fill={archetype === 'wukong' ? '#F59E0B' : '#18181B'} />
      <path d="M 60 124 Q 70 128 80 124" fill="none" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />

      {archetype === 'wukong' && <path d="M 32 76 Q 70 60 108 76" fill="none" stroke="#F59E0B" strokeWidth="6" />}
      {archetype === 'erlang' && (
        <g>
          <ellipse cx="70" cy="76" rx="4" ry="7" fill="#38BDF8" />
          <ellipse cx="70" cy="76" rx="1.6" ry="3.5" fill="#FFFFFF" />
        </g>
      )}
      {archetype === 'jade' && (
        <g>
          <rect x="28" y="46" width="84" height="10" fill="#EAB308" />
          <path d="M 48 130 L 70 185 L 92 130 Z" fill="#E4E4E7" opacity="0.9" />
        </g>
      )}
      {archetype === 'tang' && <path d="M 32 82 Q 70 36 108 82 Z" fill="#DC2626" stroke="#F59E0B" strokeWidth="2" />}
    </svg>
  );

  if (character.imageUrl) {
    if (compact) {
      return <img src={character.imageUrl} alt={`ภาพอ้างอิง ${character.name}`} className="w-full h-full rounded-lg object-cover" />;
    }
    return (
      <figure className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D0D0F]">
        <img
          src={character.imageUrl}
          alt={`ภาพอ้างอิงตัวละคร ${character.name}: ด้านหน้า ด้านข้าง ด้านหลัง และใบหน้า`}
          className="mx-auto max-h-[680px] w-full object-contain"
        />
        <figcaption className="border-t border-white/[0.08] px-3 py-2 text-center text-[11px] text-[#A1A1A6]">
          ภาพ Character Turnaround 4 มุม สร้างด้วย Gemini Image
        </figcaption>
      </figure>
    );
  }

  if (compact) {
    return (
      <div className="w-full h-full bg-[#141416] rounded-lg overflow-hidden border border-white/[0.08]">
        {renderCloseUp()}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[
        { key: 'front', label: 'FRONT VIEW', sub: 'ด้านหน้าเต็มตัว', el: renderFullBody('front') },
        { key: 'side', label: 'SIDE VIEW', sub: 'ด้านข้าง (Profile)', el: renderFullBody('side') },
        { key: 'back', label: 'BACK VIEW', sub: 'ด้านหลัง / ผ้าคลุม', el: renderFullBody('back') },
        { key: 'closeup', label: 'FACIAL CLOSE-UP', sub: 'รายละเอียดใบหน้า', el: renderCloseUp() },
      ].map((panel) => (
        <div key={panel.key} className="bg-[#141416] border border-white/[0.08] rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-[#1C1C1E] border-b border-white/[0.07] flex items-center justify-between">
            <span className="text-[10px] font-mono font-semibold tracking-wider text-[#F5F5F7]">{panel.label}</span>
            <span className="text-[10px] text-[#A1A1A6]">{panel.sub}</span>
          </div>
          <div className="aspect-[3/4] p-2">{panel.el}</div>
        </div>
      ))}
    </div>
  );
};

// Visual Style Preview Cards (แสดงภาพตัวอย่างโทนและฟีลของแต่ละสไตล์)

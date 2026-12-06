import React from 'react';
import type { SceneAsset } from '../types/domain';
export const SceneCinematicArtwork: React.FC<{
  artKey: SceneAsset['artKey'];
  seed?: number;
  aspectClass?: string;
  showLetterbox?: boolean;
  isPlaying?: boolean;
}> = ({ artKey, seed = 100, aspectClass = 'w-full h-full', showLetterbox = false, isPlaying = false }) => {
  const uid = `art-${artKey}-${seed}`;

  return (
    <div className={`relative overflow-hidden bg-[#0A0B0D] ${aspectClass}`}>
      <svg
        viewBox="0 0 640 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full transition-transform duration-[2500ms] ease-out ${isPlaying ? 'scale-110' : 'scale-100'}`}
      >
        <defs>
          {artKey === 'birth' && (
            <>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="55%" stopColor="#1E1B4B" />
                <stop offset="100%" stopColor="#27272A" />
              </linearGradient>
              <radialGradient id={`${uid}-core`} cx="50%" cy="60%" r="48%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="1" />
                <stop offset="32%" stopColor="#F59E0B" stopOpacity="0.85" />
                <stop offset="70%" stopColor="#7C2D12" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </radialGradient>
            </>
          )}
          {artKey === 'training' && (
            <>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#164E63" />
                <stop offset="48%" stopColor="#334155" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
              <radialGradient id={`${uid}-sun`} cx="75%" cy="32%" r="45%">
                <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </radialGradient>
            </>
          )}
          {artKey === 'staff' && (
            <>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#042F2E" />
                <stop offset="50%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>
              <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#14B8A6" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0" />
              </radialGradient>
            </>
          )}
          {artKey === 'rebellion' && (
            <>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#450A0A" />
                <stop offset="48%" stopColor="#7C2D12" />
                <stop offset="100%" stopColor="#18181B" />
              </linearGradient>
              <radialGradient id={`${uid}-fire`} cx="50%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.8" />
                <stop offset="45%" stopColor="#EA580C" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#18181B" stopOpacity="0" />
              </radialGradient>
            </>
          )}
          {artKey === 'erlang' && (
            <>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0C4A6E" />
                <stop offset="50%" stopColor="#1E1B4B" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
              <radialGradient id={`${uid}-clash`} cx="50%" cy="48%" r="42%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="25%" stopColor="#38BDF8" stopOpacity="0.85" />
                <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </radialGradient>
            </>
          )}
          {(artKey === 'journey' || artKey === 'generic') && (
            <>
              <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" />
                <stop offset="45%" stopColor="#9A3412" />
                <stop offset="82%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
              <radialGradient id={`${uid}-dawn`} cx="52%" cy="68%" r="48%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
              </radialGradient>
            </>
          )}
        </defs>

        {/* Base cinematic sky */}
        <rect width="640" height="300" fill={`url(#${uid}-sky)`} />

        {/* SCENE 1: BIRTH OF THE MONKEY KING */}
        {artKey === 'birth' && (
          <g>
            <rect width="640" height="300" fill={`url(#${uid}-core)`} />
            {/* Lightning bolts */}
            <path d="M 150 0 L 185 75 L 165 82 L 210 155" stroke="#BAE6FD" strokeWidth="2.5" fill="none" opacity="0.7" />
            <path d="M 490 0 L 455 80 L 472 88 L 430 165" stroke="#FDE047" strokeWidth="2" fill="none" opacity="0.65" />
            {/* Mountain range */}
            <path d="M 0 300 L 0 210 L 110 145 L 220 205 L 320 135 L 430 198 L 545 140 L 640 205 L 640 300 Z" fill="#111216" />
            {/* Cracking sacred monolith */}
            <polygon points="275,260 295,125 320,108 345,125 365,260" fill="#1C1D24" stroke="#F59E0B" strokeWidth="1.2" />
            <path d="M 320 108 L 312 162 L 328 195 L 315 248" stroke="#FEF08A" strokeWidth="4" fill="none" />
            {/* Golden energy beam */}
            <polygon points="308,112 332,112 360,0 280,0" fill="#FEF08A" opacity="0.28" />
            {/* Emerging Monkey King silhouette */}
            <circle cx="320" cy="148" r="10" fill="#09090B" />
            <path d="M 304 198 L 310 160 L 330 160 L 338 198 Z" fill="#09090B" />
            <circle cx="316" cy="147" r="1.8" fill="#FDE047" />
            <circle cx="324" cy="147" r="1.8" fill="#FDE047" />
          </g>
        )}

        {/* SCENE 2: TRAINING IN THE MOUNTAINS */}
        {artKey === 'training' && (
          <g>
            <rect width="640" height="300" fill={`url(#${uid}-sun)`} />
            {/* Distant Zhangjiajie pillars */}
            <path d="M 45 300 L 62 95 L 95 95 L 112 300 Z" fill="#1E293B" opacity="0.7" />
            <path d="M 145 300 L 160 125 L 195 125 L 210 300 Z" fill="#1E293B" opacity="0.55" />
            <path d="M 455 300 L 472 100 L 515 100 L 530 300 Z" fill="#1E293B" opacity="0.65" />
            {/* Sea of mist */}
            <ellipse cx="320" cy="245" rx="380" ry="48" fill="#E2E8F0" opacity="0.18" />
            <ellipse cx="220" cy="272" rx="340" ry="42" fill="#FEF3C7" opacity="0.16" />
            {/* Foreground cliff */}
            <path d="M 180 300 L 235 205 L 405 205 L 455 300 Z" fill="#0F1116" />
            {/* Wukong martial arts silhouette + golden staff */}
            <circle cx="318" cy="152" r="8" fill="#09090B" />
            <path d="M 318 160 L 302 184 L 292 205 M 318 160 L 336 184 L 348 205" stroke="#09090B" strokeWidth="6" strokeLinecap="round" />
            <line x1="255" y1="180" x2="385" y2="150" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
            {/* Phoenix feathers */}
            <path d="M 316 144 Q 290 120 268 128" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
            <path d="M 320 144 Q 302 114 282 116" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
          </g>
        )}

        {/* SCENE 3: DISCOVERING THE MAGICAL STAFF */}
        {artKey === 'staff' && (
          <g>
            <rect width="640" height="300" fill={`url(#${uid}-glow)`} />
            {/* Underwater palace columns */}
            <rect x="65" y="20" width="24" height="280" fill="#0B1922" opacity="0.8" />
            <rect x="550" y="20" width="24" height="280" fill="#0B1922" opacity="0.8" />
            {/* Giant glowing Ruyi Jingu Bang pillar */}
            <rect x="304" y="18" width="32" height="265" rx="4" fill="#18181B" stroke="#F59E0B" strokeWidth="2.5" />
            <rect x="302" y="24" width="36" height="26" fill="#D97706" />
            <rect x="302" y="246" width="36" height="26" fill="#D97706" />
            {/* Golden runes */}
            {[80, 112, 144, 176, 208].map((y) => (
              <line key={y} x1="312" y1={y} x2="328" y2={y} stroke="#FEF08A" strokeWidth="2.5" />
            ))}
            {/* Shockwave rings */}
            <ellipse cx="320" cy="155" rx="95" ry="26" fill="none" stroke="#FDE047" strokeWidth="1.5" opacity="0.6" />
            <ellipse cx="320" cy="155" rx="145" ry="40" fill="none" stroke="#2DD4BF" strokeWidth="1" opacity="0.4" />
            {/* Wukong silhouette reaching */}
            <circle cx="255" cy="168" r="9" fill="#09090B" />
            <path d="M 255 178 L 245 235 L 268 235 Z" fill="#09090B" />
            <line x1="260" y1="185" x2="304" y2="170" stroke="#09090B" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {/* SCENE 4: REBELLION AGAINST THE HEAVENLY PALACE */}
        {artKey === 'rebellion' && (
          <g>
            <rect width="640" height="300" fill={`url(#${uid}-fire)`} />
            {/* Celestial palace roofline */}
            <path d="M 140 125 Q 320 65 500 125 L 475 142 L 165 142 Z" fill="#1C1917" stroke="#F59E0B" strokeWidth="1.5" />
            <path d="M 185 88 Q 320 42 455 88 L 435 102 L 205 102 Z" fill="#292524" stroke="#F59E0B" strokeWidth="1.2" />
            {[210, 265, 375, 430].map((x) => (
              <rect key={x} x={x} y="142" width="12" height="75" fill="#1C1917" />
            ))}
            {/* Shattered celestial stairs */}
            <polygon points="110,300 220,215 420,215 530,300" fill="#18181B" />
            {/* Wukong with billowing crimson cape */}
            <path d="M 315 182 Q 245 198 195 258 L 285 250 Z" fill="#DC2626" opacity="0.9" />
            <circle cx="320" cy="172" r="9" fill="#09090B" />
            <rect x="312" y="182" width="16" height="42" fill="#09090B" />
            <line x1="270" y1="162" x2="385" y2="215" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {/* SCENE 5: BATTLE AGAINST ERLANG SHEN */}
        {artKey === 'erlang' && (
          <g>
            <rect width="640" height="300" fill={`url(#${uid}-clash)`} />
            {/* Left golden lightning */}
            <path d="M 0 180 L 140 155 L 280 148" stroke="#F59E0B" strokeWidth="4" fill="none" opacity="0.9" />
            {/* Right electric cyan spear beam */}
            <path d="M 640 115 L 485 138 L 355 146" stroke="#38BDF8" strokeWidth="4" fill="none" opacity="0.9" />
            {/* Clash core */}
            <circle cx="320" cy="146" r="24" fill="#FFFFFF" opacity="0.9" />
            <circle cx="320" cy="146" r="54" fill="none" stroke="#BAE6FD" strokeWidth="2" opacity="0.7" />
            <circle cx="320" cy="146" r="88" fill="none" stroke="#FDE047" strokeWidth="1.5" opacity="0.45" />
            {/* Wukong left silhouette */}
            <circle cx="218" cy="138" r="10" fill="#09090B" />
            <path d="M 212 148 L 175 198 L 222 192 Z" fill="#B91C1C" />
            {/* Erlang Shen right silhouette + third eye */}
            <circle cx="425" cy="132" r="10" fill="#09090B" />
            <circle cx="421" cy="129" r="2" fill="#38BDF8" />
            <path d="M 428 144 L 468 196 L 420 190 Z" fill="#1E3A8A" />
          </g>
        )}

        {/* SCENE 6: THE JOURNEY BEGINS */}
        {(artKey === 'journey' || artKey === 'generic') && (
          <g>
            <rect width="640" height="300" fill={`url(#${uid}-dawn)`} />
            {/* Rising sun */}
            <circle cx="330" cy="198" r="46" fill="#FEF3C7" opacity="0.88" />
            {/* Vast desert dunes */}
            <path d="M 0 300 L 0 218 Q 160 182 320 214 T 640 202 L 640 300 Z" fill="#27170F" />
            <path d="M 0 300 L 0 245 Q 210 220 420 250 T 640 238 L 640 300 Z" fill="#140C08" />
            {/* Tang Sanzang silhouette */}
            <circle cx="288" cy="194" r="7" fill="#09090B" />
            <path d="M 280 202 L 296 202 L 302 246 L 274 246 Z" fill="#09090B" />
            <line x1="270" y1="186" x2="270" y2="246" stroke="#F59E0B" strokeWidth="2" />
            {/* Sun Wukong silhouette with staff over shoulder */}
            <circle cx="352" cy="192" r="7" fill="#09090B" />
            <path d="M 344 200 L 360 200 L 364 246 L 340 246 Z" fill="#09090B" />
            <line x1="322" y1="205" x2="390" y2="188" stroke="#F59E0B" strokeWidth="2.5" />
          </g>
        )}
      </svg>

      {/* Optional 2.39:1 Anamorphic Letterbox Bars */}
      {showLetterbox && (
        <>
          <div className="absolute top-0 inset-x-0 h-[8%] bg-black pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-[8%] bg-black pointer-events-none" />
        </>
      )}
    </div>
  );
};

// Detailed 4-Panel Character Reference Sheet (Front / Side / Back / Facial Close-Up)

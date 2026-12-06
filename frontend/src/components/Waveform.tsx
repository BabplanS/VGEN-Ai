import React from 'react';

export const WaveformSVG: React.FC<{ color?: string; active?: boolean; seed?: number }> = ({
  color = '#0A84FF',
  active = false,
  seed = 1,
}) => {
  const bars = Array.from({ length: 48 }, (_, i) => {
    const h = 16 + Math.abs(Math.sin((i + seed * 3) * 0.45) * 48 + Math.cos(i * 0.9) * 18);
    return Math.min(88, Math.max(12, Math.round(h)));
  });
  return (
    <svg viewBox="0 0 240 48" preserveAspectRatio="none" className="w-full h-10">
      {bars.map((h, i) => (
        <rect
          key={i}
          x={i * 5 + 1}
          y={24 - (h / 100) * 20}
          width="3"
          height={(h / 100) * 40}
          rx="1.5"
          fill={color}
          opacity={active ? 0.95 : 0.65}
        />
      ))}
    </svg>
  );
};

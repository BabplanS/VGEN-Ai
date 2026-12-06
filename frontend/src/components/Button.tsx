import React from 'react';

export const Button: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'xs' | 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}> = ({
  children,
  onClick,
  variant = 'secondary',
  size = 'sm',
  disabled = false,
  className = '',
  type = 'button',
  ariaLabel,
}) => {
  const base =
    'inline-flex items-center justify-center gap-1.5 font-medium rounded-full transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer select-none';
  const variants = {
    primary: 'liquid-btn-primary text-white border border-white/[0.20]',
    secondary: 'liquid-btn-glass text-[#F5F5F7] border',
    ghost: 'bg-transparent hover:bg-white/[0.08] text-[#A1A1A6] hover:text-[#F5F5F7] border border-transparent',
    danger: 'bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF6961] hover:text-white border border-[#FF453A]/30',
    success:
      'bg-[#30D158]/16 hover:bg-[#30D158]/26 text-[#30D158] hover:text-white font-semibold border border-[#30D158]/30',
  };
  const sizes = {
    xs: 'min-h-8 px-3 py-1.5 text-[13px]',
    sm: 'min-h-9 px-4 py-2 text-[14px]',
    md: 'min-h-10 px-5 py-2.5 text-[14px]',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

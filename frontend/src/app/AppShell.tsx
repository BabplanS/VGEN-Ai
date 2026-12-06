import type { ReactNode } from 'react';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="apple-shell flex h-dvh min-h-0 w-full flex-col overflow-hidden"
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Noto Sans Thai', system-ui, sans-serif",
      }}
    >
      {children}
    </div>
  );
}

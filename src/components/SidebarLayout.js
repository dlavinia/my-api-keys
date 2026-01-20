'use client';

import { useSidebar } from '@/contexts/SidebarContext';

export default function SidebarLayout({ children }) {
  const { isCollapsed } = useSidebar();

  return (
    <div
      className={`transition-all duration-300 ease-in-out ${
        isCollapsed ? 'ml-16' : 'ml-64'
      }`}
    >
      {children}
    </div>
  );
}

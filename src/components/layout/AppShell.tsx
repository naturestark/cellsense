import React from 'react';
import type { SectionId } from '../../types/cellsense';
import { Sidebar } from './Sidebar';
import { MobileDrawer } from './MobileDrawer';
import { TopBar } from './TopBar';
import { ErrorBoundary } from '../common/ErrorBoundary';

interface AppShellProps {
  activeSection: SectionId;
  mobileMenuOpen: boolean;
  onSelectSection: (id: SectionId) => void;
  onOpenMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  mobileMenuOpen,
  onSelectSection,
  onOpenMobileMenu,
  onCloseMobileMenu,
  children,
}) => (
  <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
    <Sidebar activeSection={activeSection} onSelect={onSelectSection} />
    <MobileDrawer
      open={mobileMenuOpen}
      activeSection={activeSection}
      onSelect={onSelectSection}
      onClose={onCloseMobileMenu}
    />
    <div className="flex min-w-0 flex-1 flex-col">
      <TopBar
        activeSection={activeSection}
        onOpenMobileMenu={onOpenMobileMenu}
        onSelectSection={onSelectSection}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 sm:px-6">
        CellSense — Educational Battery Research and Backup Runtime Simulation Platform.
      </footer>
    </div>
  </div>
);

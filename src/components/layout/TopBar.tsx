import React from 'react';
import { Archive, Menu } from 'lucide-react';
import type { SectionId } from '../../types/cellsense';
import { getNavItem } from '../../utils/navigation';

interface TopBarProps {
  activeSection: SectionId;
  onOpenMobileMenu: () => void;
  onSelectSection: (id: SectionId) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onOpenMobileMenu,
  onSelectSection,
}) => {
  const current = getNavItem(activeSection);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-semibold text-slate-900 sm:text-sm">{current.label}</p>
            <p className="hidden text-[11px] text-slate-500 sm:block">
              AI-Powered Battery Health Monitoring, Degradation Prediction &amp; Backup Runtime Estimation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 md:inline-flex">
            <Archive className="h-3.5 w-3.5 text-blue-700" />
            v1.0 · Local Browser App
          </span>
          <button
            type="button"
            onClick={() => onSelectSection('about')}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            About CellSense
          </button>
        </div>
      </header>
      <div className="border-b border-slate-200 bg-slate-100 px-4 py-2 text-[11px] text-slate-600 sm:px-6">
        <span className="font-semibold text-slate-800">Research Prototype Notice:</span> CellSense is an educational research platform, not a certified industrial monitoring or battery safety system. All demo metrics are explicitly labelled as simulated.
      </div>
    </>
  );
};

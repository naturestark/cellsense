import React from 'react';
import { BatteryCharging, X } from 'lucide-react';
import type { SectionId } from '../../types/cellsense';
import { SidebarNavList } from './Sidebar';

interface MobileDrawerProps {
  open: boolean;
  activeSection: SectionId;
  onSelect: (id: SectionId) => void;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  open,
  activeSection,
  onSelect,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div className="fixed inset-0 bg-slate-950/60" onClick={onClose} />
      <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy-950 text-slate-100 shadow-xl">
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <BatteryCharging className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-white">CellSense</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <SidebarNavList activeSection={activeSection} onSelect={onSelect} />
      </aside>
    </div>
  );
};

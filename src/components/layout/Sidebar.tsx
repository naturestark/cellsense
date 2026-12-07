import React from 'react';
import { BatteryCharging } from 'lucide-react';
import type { NavItem, SectionId } from '../../types/cellsense';
import { NAV_ITEMS } from '../../utils/navigation';

interface SidebarProps {
  activeSection: SectionId;
  onSelect: (id: SectionId) => void;
}

const GROUPS: { key: NavItem['group']; heading: string }[] = [
  { key: 'core', heading: 'Overview' },
  { key: 'research', heading: 'Scientific Research' },
  { key: 'simulation', heading: 'Backup Power' },
  { key: 'reference', heading: 'Reports & Reference' },
];

export const SidebarNavList: React.FC<SidebarProps> = ({ activeSection, onSelect }) => (
  <nav aria-label="Main navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
    {GROUPS.map((group) => {
      const items = NAV_ITEMS.filter((item) => item.group === group.key);
      return (
        <div key={group.key}>
          <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            {group.heading}
          </p>
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeSection;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600/20 text-cyan-300 ring-1 ring-inset ring-cyan-500/40'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      );
    })}
  </nav>
);

export const Sidebar: React.FC<SidebarProps> = ({ activeSection, onSelect }) => (
  <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-navy-950 text-slate-100 lg:flex">
    <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
        <BatteryCharging className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-white">CellSense</p>
        <p className="truncate text-[10px] font-medium uppercase tracking-wider text-cyan-400">
          Battery Analytics
        </p>
      </div>
    </div>

    <SidebarNavList activeSection={activeSection} onSelect={onSelect} />

    <div className="border-t border-slate-800 p-4">
      <div className="rounded-md border border-slate-700/80 bg-slate-900/80 p-3">
        <p className="text-[11px] font-semibold text-slate-200">Educational Prototype</p>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
          Static browser foundation (Task 001). Not a certified industrial BMS or battery safety system.
        </p>
      </div>
    </div>
  </aside>
);

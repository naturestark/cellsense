import React from 'react';
import { Atom } from 'lucide-react';
import { CHEMISTRY_CONCEPTS } from '../../data/chemistryData';

export const ChemistryContextSection: React.FC = () => (
  <div className="space-y-4">
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <Atom className="h-5 w-5 text-blue-700" />
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Electrochemical Battery Degradation — Beginner-Friendly Guide
          </h2>
          <p className="text-xs text-slate-600">
            Core applied chemistry concepts explaining how lithium-ion cells store energy and why they age over time.
          </p>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {CHEMISTRY_CONCEPTS.map((concept, index) => (
        <article
          key={concept.id}
          className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div>
            <span className="font-mono text-[11px] font-semibold text-cyan-700">
              0{index + 1} · CHEMISTRY
            </span>
            <h3 className="mt-1.5 text-sm font-semibold text-slate-900">{concept.title}</h3>
            <p className="text-xs font-medium text-blue-700">{concept.subtitle}</p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{concept.explanation}</p>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
            <strong className="text-slate-700">System relevance:</strong> {concept.impact}
          </div>
        </article>
      ))}
    </div>
  </div>
);

import React, { useState } from 'react';
import { Atom, ShieldAlert } from 'lucide-react';
import { SectionHeader } from '../components/common/SectionHeader';
import { ChemistryContextSection } from '../components/research/ChemistryContextSection';

export const AboutPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'chemistry'>('overview');

  return (
    <div className="space-y-6">
      <SectionHeader
        title="About CellSense & Chemistry Context"
        subtitle="Interdisciplinary educational research prototype connecting electrochemistry, data science, and critical backup power simulation."
        origin="simulated"
        originLabel="Educational Prototype"
        rightSlot={
          <div className="inline-flex rounded-md border border-slate-200 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Project Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chemistry')}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                activeTab === 'chemistry' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Chemistry Foundation
            </button>
          </div>
        }
      />

      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Project Introduction</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              <strong>CellSense</strong> is an AI-powered battery health monitoring, degradation prediction, and backup runtime estimation prototype. It demonstrates how scientific analysis of experimental lithium-ion datasets can inform maintenance planning and runtime reliability for critical data-centre uninterruptible power supply (UPS) systems.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                'Applied Chemistry',
                'Electrochemical Battery Degradation',
                'Data Science',
                'Machine Learning',
                'Critical Backup Power Simulation',
              ].map((pillar) => (
                <div
                  key={pillar}
                  className="rounded-md border border-blue-100 bg-blue-50/60 px-3 py-2.5 text-center text-xs font-semibold text-blue-950"
                >
                  {pillar}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Problem Statement</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Data centres rely on backup battery banks to bridge utility outages until generators stabilize. However, lithium-ion cells degrade non-linearly due to cycling, elevated ambient temperatures, and internal chemical side reactions. Without visibility into State of Health (SOH) and capacity fade, operators risk premature replacement or unexpected runtime shortfalls.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Research Objectives</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
                <li>Inspect and validate real experimental lithium-ion cycling datasets without data fabrication.</li>
                <li>Quantify capacity fade, thermal stress, and internal resistance progression statistically.</li>
                <li>Benchmark interpretable and ensemble machine-learning models (Linear, Polynomial, Random Forest).</li>
                <li>Translate battery health indicators into intuitive UPS backup runtime scenarios for planning.</li>
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Technology Stack</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  'React',
                  'TypeScript (Strict)',
                  'Vite',
                  'Tailwind CSS',
                  'Recharts',
                  'Lucide React',
                  'Vitest',
                  'React Testing Library',
                  'GitHub Pages (Static)',
                ].map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Zero paid APIs, zero external AI APIs, zero backend servers, and zero authentication requirements.
              </p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-700" />
                <h3 className="text-sm font-semibold text-amber-950">Project Limitations</h3>
              </div>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-amber-900">
                <li>Educational research prototype only — <strong>not</strong> a certified industrial monitoring or battery safety system.</li>
                <li>Does not connect to live Battery Management Systems (BMS), UPS hardware, or physical sensors.</li>
                <li>Task 001 establishes the UI foundation; CSV parsing, statistical engines, ML training, and physics-based runtime simulation are scheduled for subsequent tasks.</li>
              </ul>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Explore the Chemistry Foundation</h3>
              <p className="mt-1 text-xs text-slate-600">
                Review beginner-friendly explanations of lithium-ion electrodes, redox reactions, SEI growth, capacity fade, and internal resistance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('chemistry')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Atom className="h-4 w-4" />
              Open Chemistry Context
            </button>
          </div>
        </div>
      ) : (
        <ChemistryContextSection />
      )}
    </div>
  );
};

import React from 'react';
import { Atom } from 'lucide-react';

const MECHANISMS = [
  {
    name: 'Solid Electrolyte Interphase (SEI) Growth',
    chemical: 'Electrolyte reduction at the graphite anode forms and thickens a passivating film.',
    effect: 'Consumes cyclable lithium and raises interfacial impedance.',
    supporting: 'Gradual capacity fade paired with steady EIS/internal resistance rise.',
    limit: 'Macroscopic capacity fade alone cannot separate SEI growth from other lithium-loss pathways.',
  },
  {
    name: 'Loss of Cyclable Lithium (LLI)',
    chemical: 'Active Li⁺ ions become irreversibly immobilized in SEI films or metallic lithium plating.',
    effect: 'Reduces reversible discharge capacity (Ah) and State of Health (SOH %).',
    supporting: 'Capacity fade curves and Coulombic efficiency deficits.',
    limit: 'Requires differential voltage (dV/dQ) or half-cell reference testing to isolate from active material loss.',
  },
  {
    name: 'Electrode Degradation (LAM)',
    chemical: 'Mechanical cracking, binder fatigue, or structural lattice collapse in cathode/anode particles.',
    effect: 'Accelerates late-life fade and reduces high-rate power capability.',
    supporting: 'Steepening rolling degradation rate and voltage profile distortion.',
    limit: 'Cycling CSV summaries cannot confirm microstructural cracking without post-mortem microscopy.',
  },
  {
    name: 'Electrolyte Decomposition',
    chemical: 'Solvent oxidation/reduction at high voltage or elevated temperature produces resistive films and gas.',
    effect: 'Increases internal resistance and accelerates capacity fade.',
    supporting: 'Rising Re/Rct impedance under elevated temperature profiles.',
    limit: 'Requires gas chromatography or electrolyte composition analysis for proof.',
  },
  {
    name: 'Increased Internal Resistance',
    chemical: 'Thickening surface layers, electrolyte dry-out, and loss of electronic contact.',
    effect: 'Greater I²R heating and earlier low-voltage cutoff under load.',
    supporting: 'Direct EIS (Re, Rct) or pulse-resistance measurements over cycle life.',
    limit: 'Depends heavily on SOC and cell temperature at the moment of measurement.',
  },
  {
    name: 'Temperature-Related Ageing',
    chemical: 'High temperature accelerates Arrhenius side reactions; low temperature promotes lithium plating.',
    effect: 'Shifts fade rate and usable capacity across thermal regimes.',
    supporting: 'Multi-cell temperature-grouped comparisons under controlled protocols.',
    limit: 'Correlation in uncontrolled datasets cannot prove thermal causation.',
  },
  {
    name: 'Calendar Ageing vs. Cycle Ageing',
    chemical: 'Time-dependent storage degradation vs. charge-throughput mechanical/electrochemical wear.',
    effect: 'Both contribute to total SOH loss in standby UPS batteries.',
    supporting: 'Timestamped rest durations alongside equivalent full cycle counts.',
    limit: 'Continuous cycling datasets cannot cleanly separate calendar from cycle contributions without rest-only control cells.',
  },
];

export const ChemistryResearchPanel: React.FC = () => (
  <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
    <div className="flex items-center gap-2">
      <Atom className="h-5 w-5 text-blue-700" />
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Chemistry Research Connection &amp; Epistemic Limits</h2>
        <p className="text-xs text-slate-500">Capacity fade alone never proves a specific internal chemical mechanism.</p>
      </div>
    </div>

    <div className="overflow-x-auto rounded border border-slate-200">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
          <tr>
            <th className="px-3 py-2">Mechanism</th>
            <th className="px-3 py-2">1. What Happens Chemically</th>
            <th className="px-3 py-2">2. Performance Effect</th>
            <th className="px-3 py-2">3. Supporting Measurements</th>
            <th className="px-3 py-2">4. Why CSV Alone May Not Prove It</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {MECHANISMS.map((m) => (
            <tr key={m.name} className="align-top">
              <td className="px-3 py-2.5 font-semibold text-slate-900">{m.name}</td>
              <td className="px-3 py-2.5 text-slate-600">{m.chemical}</td>
              <td className="px-3 py-2.5 text-slate-600">{m.effect}</td>
              <td className="px-3 py-2.5 text-blue-900">{m.supporting}</td>
              <td className="px-3 py-2.5 text-amber-900">{m.limit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

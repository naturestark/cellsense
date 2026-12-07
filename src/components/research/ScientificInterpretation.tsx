import React from 'react';
import { Atom, ShieldAlert } from 'lucide-react';

const MECHANISMS = [
  {
    title: 'Why Lithium-Ion Batteries Lose Capacity',
    detail: 'Repeated charge–discharge cycles and calendar time trigger side reactions and structural stress that reduce reversible charge storage (Ah).',
    link: 'Observed through declining discharge capacity and rising capacity fade (%).',
  },
  {
    title: 'Solid Electrolyte Interphase (SEI) Growth',
    detail: 'Gradual thickening and repair of the passivating SEI film on the graphite anode consumes electrolyte and active lithium.',
    link: 'Often associated with gradual capacity fade and rising internal resistance.',
  },
  {
    title: 'Loss of Cyclable Lithium (LLI)',
    detail: 'Lithium ions trapped in SEI layers or plating can no longer shuttle between anode and cathode during cycling.',
    link: 'Directly lowers measurable discharge capacity (Ah) and SOH (%).',
  },
  {
    title: 'Electrode Degradation',
    detail: 'Particle cracking, binder fatigue, and active material isolation reduce the host lattice available for lithium intercalation.',
    link: 'Can contribute to accelerated fade rates at higher cycle counts.',
  },
  {
    title: 'Electrolyte Decomposition',
    detail: 'High voltage or elevated temperature slowly breaks down organic carbonate solvents, increasing interfacial impedance.',
    link: 'Monitored indirectly via resistance trends when impedance columns are present.',
  },
  {
    title: 'Internal Resistance Increase',
    detail: 'Higher ohmic and charge-transfer resistance causes greater voltage drop under load and extra I²R heating.',
    link: 'Tracked directly only when an experimental resistance column is uploaded.',
  },
  {
    title: 'Temperature Effects & Cycle Ageing',
    detail: 'Higher temperatures can accelerate chemical side reactions while low temperatures increase polarization; cycle throughput drives cumulative wear.',
    link: 'Explored via cycle-indexed capacity fade and temperature association metrics.',
  },
];

export const ScientificInterpretation: React.FC = () => (
  <section aria-labelledby="sci-interp-heading" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-center gap-2">
      <Atom className="h-5 w-5 text-blue-700" />
      <div>
        <h2 id="sci-interp-heading" className="text-sm font-semibold text-slate-900">
          Scientific Interpretation &amp; Epistemic Boundaries
        </h2>
        <p className="text-xs text-slate-500">
          Connecting electrochemical battery degradation concepts to what CellSense actually measures and calculates.
        </p>
      </div>
    </div>

    <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
      <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-3 text-xs">
        <p className="font-semibold text-emerald-950">1. Directly Measured Values</p>
        <p className="mt-1 text-emerald-900">
          Cycle number, discharge capacity (Ah), temperature (°C), voltage (V), current (A), and internal resistance (Ω) read verbatim from your uploaded CSV.
        </p>
      </div>
      <div className="rounded-md border border-blue-200 bg-blue-50/60 p-3 text-xs">
        <p className="font-semibold text-blue-950">2. Calculated Values</p>
        <p className="mt-1 text-blue-900">
          SOH (%), capacity retention (%), capacity fade (%), absolute loss (Ah), per-cycle deltas, average degradation rate, and summary statistics.
        </p>
      </div>
      <div className="rounded-md border border-amber-200 bg-amber-50/60 p-3 text-xs">
        <p className="font-semibold text-amber-950">3. Possible Scientific Interpretations</p>
        <p className="mt-1 text-amber-900">
          Mechanisms such as SEI growth, LLI, or electrolyte decomposition are educational hypotheses—never proven by cycling CSV curves alone.
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {MECHANISMS.map((m) => (
        <div key={m.title} className="rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <p className="font-semibold text-slate-900">{m.title}</p>
          <p className="mt-1 leading-relaxed text-slate-600">{m.detail}</p>
          <p className="mt-1.5 text-[11px] text-blue-800">
            <strong>CellSense link:</strong> {m.link}
          </p>
        </div>
      ))}
    </div>

    <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-950">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <span>
        <strong>Scientific Caution:</strong> Macroscopic cycling measurements cannot definitively prove a specific internal chemical degradation mechanism without dedicated electrochemical diagnostics (e.g., incremental capacity analysis, EIS, or post-mortem cell teardown).
      </span>
    </div>
  </section>
);

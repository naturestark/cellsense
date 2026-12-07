import React from 'react';
import { Atom, ShieldAlert } from 'lucide-react';

export const RiskScientificExplanation: React.FC = () => (
  <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-xs leading-relaxed text-slate-600">
    <div className="flex items-center gap-2">
      <Atom className="h-5 w-5 text-blue-700" />
      <h2 className="text-sm font-semibold text-slate-900">Scientific Explanation &amp; Limitations of Anomaly Detection</h2>
    </div>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="rounded border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold text-slate-900">Degradation vs. Measurement Anomalies</p>
        <p className="mt-1">Battery degradation is the gradual loss of reversible capacity and power over cycling and time. A statistical anomaly is simply an observation that deviates sharply from the cell's own distribution or consecutive-cycle trend.</p>
      </div>
      <div className="rounded border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold text-slate-900">Why Temperature, Resistance &amp; Sudden Capacity Shifts Matter</p>
        <p className="mt-1">Unexpected temperature jumps, sudden resistance increases, or abrupt capacity drops warrant inspection because they may coincide with test-chamber shifts, contact impedance changes, or accelerated ageing.</p>
      </div>
      <div className="rounded border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold text-slate-900">Statistical Outlier ≠ Genuine Battery Fault</p>
        <p className="mt-1">Flagged points frequently originate from sensor noise, logging glitches, rest-period capacity recovery, or protocol changes—not necessarily physical cell failure.</p>
      </div>
      <div className="rounded border border-amber-200 bg-amber-50/70 p-3 text-amber-950">
        <div className="flex items-center gap-1.5 font-semibold"><ShieldAlert className="h-4 w-4 text-amber-700" /> Educational Prototype Notice</div>
        <p className="mt-1">Risk labels (Normal, Monitor, Elevated) are transparent rule-based research indicators—never certified safety ratings, failure probabilities, or proof of a specific chemical mechanism.</p>
      </div>
    </div>
  </section>
);

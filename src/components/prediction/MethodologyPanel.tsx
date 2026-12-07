import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const MethodologyPanel: React.FC = () => (
  <section className="rounded-lg border border-amber-200 bg-amber-50/60 p-5 shadow-sm">
    <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
      <ShieldAlert className="h-4 w-4 text-amber-700" />
      Scientific Methodology &amp; Limitations
    </div>
    <ul className="mt-3 grid grid-cols-1 gap-2 text-xs leading-relaxed text-amber-950 md:grid-cols-2">
      <li><strong>Small datasets:</strong> Limited cycle counts or few batteries can produce unstable weights and noisy held-out metrics.</li>
      <li><strong>Chemistry &amp; protocol sensitivity:</strong> LFP, NMC, NCA, and LTO cells age differently under different C-rates and cutoff voltages.</li>
      <li><strong>Thermal &amp; charging conditions:</strong> Ambient temperature and charging profiles strongly alter degradation trajectories.</li>
      <li><strong>Limited generalization:</strong> A model trained on one battery chemistry or lab protocol may not generalize to another.</li>
      <li><strong>Extrapolation uncertainty:</strong> Predicting far beyond observed training cycles is inherently uncertain; Random Forest trees remain piecewise-constant outside the training domain.</li>
      <li><strong>Correlation ≠ causation:</strong> Predictive accuracy on cycling CSV data does not prove a specific electrochemical failure mechanism. Educational prototype only — not a certified BMS.</li>
    </ul>
  </section>
);

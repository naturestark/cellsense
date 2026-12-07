import React from 'react';
import { Atom, ShieldAlert } from 'lucide-react';

export const SimulationLimitations: React.FC = () => (
  <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-4">
    <div className="flex items-center gap-2">
      <Atom className="h-5 w-5 text-blue-700" />
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Applied Chemistry &amp; UPS Backup Power Explanation</h2>
        <p className="text-xs text-slate-500">Connecting electrochemical battery health to data-centre backup runtime estimation.</p>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs leading-relaxed text-slate-600">
      <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
        <p className="font-semibold text-slate-900">Why UPS Systems Need Backup Batteries</p>
        <p className="mt-1">During utility grid interruptions, batteries immediately bridge critical server, storage, networking, and cooling loads until standby generators synchronize or systems perform a safe shutdown.</p>
      </div>
      <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
        <p className="font-semibold text-slate-900">Capacity, Energy, SOC &amp; SOH</p>
        <p className="mt-1">Nominal energy (kWh) reflects rated storage, SOC (%) tracks current charge above the minimum discharge cutoff, and SOH (%) reflects irreversible capacity fade from SEI growth and cycling.</p>
      </div>
      <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
        <p className="font-semibold text-slate-900">UPS Conversion Efficiency &amp; Reserve Margin</p>
        <p className="mt-1">DC-to-AC inverter conversion dissipates heat (typically 4–10% loss), while an engineering reserve margin guards against load spikes and ageing uncertainty.</p>
      </div>
      <div className="rounded-md border border-amber-200 bg-amber-50/70 p-3.5 text-amber-950">
        <div className="flex items-center gap-1.5 font-semibold">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
          Why Real Runtime Differs from Simple Equations
        </div>
        <p className="mt-1">This simulator uses a simplified constant-load approximation. Actual UPS runtime depends on C-rate (Peukert effect), internal resistance voltage sag, cell temperature, inverter cutoff curves, and manufacturer discharge tables.</p>
      </div>
    </div>
  </section>
);

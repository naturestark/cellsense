import type { ChemistryConcept } from '../types/cellsense';

export const CHEMISTRY_CONCEPTS: ChemistryConcept[] = [
  {
    id: 'operation',
    title: 'Lithium-Ion Battery Operation',
    subtitle: 'Reversible shuttling of lithium ions',
    explanation:
      'A lithium-ion cell stores and releases electrical energy by moving lithium ions (Li⁺) back and forth between two electrodes through an internal liquid or gel electrolyte, while electrons travel through the external circuit to power a load.',
    impact: 'Determines usable energy, voltage curve, and efficiency under UPS discharge.',
  },
  {
    id: 'electrodes',
    title: 'Anode and Cathode',
    subtitle: 'Negative and positive active materials',
    explanation:
      'In most commercial cells, the negative electrode (anode) is layered graphite that hosts lithium ions when charged, and the positive electrode (cathode) is a lithium metal oxide or phosphate such as LFP or NMC.',
    impact: 'Chemistry choice governs voltage, thermal safety margin, and ageing rate.',
  },
  {
    id: 'electrolyte-separator',
    title: 'Electrolyte and Separator',
    subtitle: 'Ion transport with electrical isolation',
    explanation:
      'The electrolyte is a lithium-salt solvent that conducts Li⁺ ions internally. Between the electrodes sits a thin microporous polymer separator that lets ions pass while preventing direct electrical contact (short circuits).',
    impact: 'Electrolyte stability directly affects high-temperature degradation and internal impedance.',
  },
  {
    id: 'charge-discharge',
    title: 'Charging and Discharging',
    subtitle: 'Intercalation and de-intercalation',
    explanation:
      'During charging, an external power source drives Li⁺ ions out of the cathode and into the graphite anode. During discharging (such as a grid outage), ions flow back to the cathode and electrons power the connected data-centre load.',
    impact: 'High charge/discharge rates (C-rates) accelerate mechanical and thermal stress.',
  },
  {
    id: 'redox',
    title: 'Oxidation and Reduction (Redox)',
    subtitle: 'Electron transfer reactions',
    explanation:
      'Oxidation means losing electrons; reduction means gaining electrons. During discharge, lithium at the anode is oxidized (releasing electrons to the circuit) while transition-metal sites at the cathode are reduced as ions re-enter.',
    impact: 'Side redox reactions consume active lithium and gradually reduce reversible capacity.',
  },
  {
    id: 'sei',
    title: 'Solid Electrolyte Interphase (SEI)',
    subtitle: 'Passivating surface layer on the anode',
    explanation:
      'On initial cycling, a thin protective film called the SEI forms on the graphite anode from electrolyte decomposition. A stable SEI prevents further solvent breakdown, but ongoing cracking and regrowth steadily consumes usable lithium.',
    impact: 'Primary driver of calendar ageing and gradual loss of lithium inventory (LLI).',
  },
  {
    id: 'electrolyte-decomp',
    title: 'Electrolyte Decomposition',
    subtitle: 'Thermal and high-voltage side reactions',
    explanation:
      'At high temperatures or high voltages, organic carbonate solvents slowly break down into gases and resistive surface films. This depletes electrolyte conductivity and thickens interfacial layers.',
    impact: 'Explains why warm battery rooms experience faster capacity fade and impedance rise.',
  },
  {
    id: 'capacity-fade',
    title: 'Capacity Fade',
    subtitle: 'Decline in storable charge (Ah)',
    explanation:
      'Over repeated cycles and calendar time, loss of cyclable lithium and structural wear in active electrode materials reduce the total charge a cell can store. State of Health (SOH) expresses current capacity as a percentage of rated capacity.',
    impact: 'Directly shortens achievable backup runtime during utility power outages.',
  },
  {
    id: 'internal-resistance',
    title: 'Internal Resistance',
    subtitle: 'Opposition to current flow inside the cell',
    explanation:
      'Every battery exhibits internal ohmic and electrochemical resistance. As cells age, SEI growth and contact loss increase internal resistance, causing larger voltage sag under heavy UPS load and extra Joule heating (I²R).',
    impact: 'Higher resistance triggers early low-voltage cutoff even when charge remains.',
  },
];

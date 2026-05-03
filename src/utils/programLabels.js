const PROGRAM_LABEL_MAP = new Map([
  ["Visionary Leadership: Strategy and Governance", "Visionary Leadership"],
  ["1-Operational Velocity: Project & Time Efficiency", "Operational Velocity 1"],
  ["2-Operational Velocity: Project & Time Efficiency (English)", "Operational Velocity 2 (EN)"],
  ["Team Synergy: Collaboration & Management", "Team Strategy"],
  ["Customer Revolution: Service & Presentation Impact", "Customer Revolution"],
  ["Negotiation Powerhouse: Influence & Communication", "Negotiation Powerhouse"],
  ["Risk Mastery: Quality, Compliance & Execution", "Risk Mastery"],
  ["Data Intelligence: Analytics & Collection", "Data Intelligence"],
  ["Agility Unleashed: Flexibility & Initiative", "Agility Unleashed"],
  ["Talent Catalyst: Coaching & Development", "Talent Catalyst"],
  ["Boardroom Excellence: Business Acumen & Alignment", "Boardroom Excellence"],
  ["Decision Architect: Complex Problem Solving", "Decision Architect"],
]);

export function displayProgramName(value) {
  const key = String(value || "").trim();
  return PROGRAM_LABEL_MAP.get(key) || key;
}

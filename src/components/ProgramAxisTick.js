const MAX_LINE_CHARS = 16;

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

function getDisplayLabel(label) {
  return PROGRAM_LABEL_MAP.get(String(label || "").trim()) || String(label || "");
}

function splitLines(label) {
  const words = String(label || "").split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= MAX_LINE_CHARS) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }

  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function ProgramAxisTick({ x, y, payload }) {
  const display = getDisplayLabel(payload?.value);
  const lines = splitLines(display);
  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="middle" fill="#40524a" fontSize={11}>
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x="0" dy={index === 0 ? 16 : 13}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export default ProgramAxisTick;

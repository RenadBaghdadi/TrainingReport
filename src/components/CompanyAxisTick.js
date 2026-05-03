const MAX_LINE_CHARS = 11;

function splitCompanyLabel(label) {
  const words = String(label || "").split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;

    if (candidate.length <= MAX_LINE_CHARS) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
    }

    current = word;
  }

  if (current) {
    lines.push(current);
  }

  return lines.slice(0, 5);
}

function CompanyAxisTick({ x, y, payload }) {
  const lines = splitCompanyLabel(payload?.value);

  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="middle" fill="#40524a" fontSize={9.5}>
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x="0" dy={index === 0 ? 13 : 11}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export default CompanyAxisTick;

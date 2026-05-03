function KPICard({ label, value, note, tone = "default" }) {
  const toneClass =
    tone === "positive" ? "kpi-positive" : tone === "negative" ? "kpi-negative" : tone === "warning" ? "kpi-warning" : "";

  return (
    <article className="kpi-card card">
      <p className="kpi-label">{label}</p>
      <p className={`kpi-value ${toneClass}`.trim()}>{value}</p>
      {note ? <p className="kpi-subtle">{note}</p> : null}
    </article>
  );
}

export default KPICard;

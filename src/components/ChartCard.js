function ChartCard({ title, children, className = "" }) {
  return (
    <section className={`chart-card card ${className}`.trim()}>
      <h3 className="chart-title">{title}</h3>
      {children}
    </section>
  );
}

export default ChartCard;

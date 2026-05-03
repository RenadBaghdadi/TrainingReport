import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../components/KPICard";
import {
  companyBreakdown,
  departmentBreakdown,
  kpiData,
  monthlyTrainingTrend,
  programComparison,
} from "../data/dashboardData";

const companyColors = ["#224a86", "#5b83c6", "#8ea9d8", "#bccbe6"];

function OverviewPage() {
  return (
    <section>
      <div className="kpi-grid">
        {kpiData.map((item) => (
          <KPICard
            key={item.label}
            label={item.label}
            value={item.value}
            note={item.note}
            tone={item.tone}
          />
        ))}
      </div>

      <div className="charts-grid">
        <article className="chart-card card">
          <h3 className="chart-title">Monthly Training Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyTrainingTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d9e0ec" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="participants"
                stroke="#224a86"
                strokeWidth={3}
                dot={{ fill: "#224a86", r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="chart-card card">
          <h3 className="chart-title">Program Comparison</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={programComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d9e0ec" />
              <XAxis dataKey="program" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="participants" fill="#2c5ea9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="chart-card card">
          <h3 className="chart-title">Department Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={departmentBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d9e0ec" />
              <XAxis dataKey="department" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="participants" fill="#4f79ba" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="chart-card card">
          <h3 className="chart-title">Company Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Tooltip />
              <Pie
                data={companyBreakdown}
                cx="50%"
                cy="50%"
                outerRadius={85}
                dataKey="value"
                nameKey="name"
                label
              >
                {companyBreakdown.map((entry, index) => (
                  <Cell key={entry.name} fill={companyColors[index % companyColors.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </article>
      </div>
    </section>
  );
}

export default OverviewPage;

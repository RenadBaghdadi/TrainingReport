import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../components/KPICard";
import ChartCard from "../components/ChartCard";
import { overallProgramsPage2 } from "../data/finalReportData";

const COLORS = {
  green: "#2f6f4e",
  orange: "#e86f3a",
  grid: "#d8ddd9",
};

function OverallPrograms2Page() {
  return (
    <section className="page-grid">
      <div className="kpi-grid kpi-grid-3">
        {overallProgramsPage2.kpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Monthly Attendance Rate Trend (2025)">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={overallProgramsPage2.monthlyAttendanceRateTrend2025}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis unit="%" domain={[70, 100]} />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke={COLORS.orange} fill="#f2ddd4" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cost per Participant by Program">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={overallProgramsPage2.costPerParticipantByProgram}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} angle={-12} textAnchor="end" height={70} fontSize={11} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill={COLORS.orange} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Attendees vs Registered by Program" className="span-2">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={overallProgramsPage2.attendeesVsRegisteredByProgram}>
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
            <XAxis dataKey="program" interval={0} angle={-12} textAnchor="end" height={70} fontSize={11} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="attendees" fill={COLORS.green} radius={[6, 6, 0, 0]} />
            <Bar dataKey="registered" fill={COLORS.orange} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Participant Drop-off Rate by Program (No-Show + Withdrawal)" className="span-2">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={overallProgramsPage2.participantDropOffRateByProgram}>
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
            <XAxis dataKey="program" interval={0} angle={-12} textAnchor="end" height={70} fontSize={11} />
            <YAxis unit="%" />
            <Tooltip />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {overallProgramsPage2.participantDropOffRateByProgram.map((item) => (
                <Cell key={item.program} fill={item.group === "Core Programs" ? COLORS.green : COLORS.orange} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </section>
  );
}

export default OverallPrograms2Page;

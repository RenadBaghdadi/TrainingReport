import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../components/KPICard";
import ChartCard from "../components/ChartCard";
import ProgramAxisTick from "../components/ProgramAxisTick";
import { getOverviewData, getProgramContext } from "../data/modelSelectors";
import { displayProgramName } from "../utils/programLabels";

const COLORS = {
  green: "#2f6f4e",
  orange: "#e86f3a",
  grid: "#d8ddd9",
  muted: "#c8d2cc",
};

const renderPieValueLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos((-midAngle * Math.PI) / 180);
  const y = cy + radius * Math.sin((-midAngle * Math.PI) / 180);
  return (
    <text x={x} y={y} fill="#ffffff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {value}
    </text>
  );
};

function OverallProgramsPage({ selectedYear, selectedPrograms, setSelectedPrograms, toggleProgram }) {
  const hasProgramFilter = selectedPrograms.length > 0;
  const filters = { selectedYear, selectedPrograms };
  const overviewPage = getOverviewData(filters);
  const { sessions } = getProgramContext(filters);

  const monthDistribution = overviewPage.programsDistribution2025;
  const programTypesDistribution = overviewPage.programTypesDistribution;
  const monthlyAttendance = overviewPage.monthlyAttendanceRateTrend2025;
  const regVsCap = overviewPage.registeredVsCapacityByProgram;
  const attendanceByProgram = overviewPage.attendanceRateByProgram;
  const dropOffByProgram = overviewPage.participantDropOffRateByProgram;

  const selectProgramsByMonth = (month) => {
    const programs = sessions.filter((item) => item.month === month).map((item) => item.programName);
    setSelectedPrograms(programs);
  };

  const selectProgramsByType = (type) => {
    const programs = sessions.filter((item) => item.programType === type).map((item) => item.programName);
    setSelectedPrograms(programs);
  };

  return (
    <section className="page-grid">
      <section className="section-intro">
        <h3>Program Performance Overview</h3>
        <p>Click any chart item to filter related visuals by the same program relationship.</p>
      </section>

      <div className="kpi-grid kpi-grid-5">
        {overviewPage.heroKpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Programs Distribution 2025">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthDistribution} onClick={(state) => state?.activeLabel && selectProgramsByMonth(state.activeLabel)}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} domain={[0, 2]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Area type="monotone" dataKey="programs" stroke={COLORS.orange} fill="#f2ddd4">
                <LabelList dataKey="programs" position="top" />
              </Area>
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Program Types Distribution">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={programTypesDistribution}
                dataKey="value"
                nameKey="type"
                innerRadius={58}
                outerRadius={92}
                labelLine={false}
                label={renderPieValueLabel}
              >
                {programTypesDistribution.map((entry, index) => (
                  <Cell
                    key={entry.type}
                    fill={index === 0 ? COLORS.green : COLORS.orange}
                    onClick={() => selectProgramsByType(entry.type)}
                    cursor="pointer"
                  />
                ))}
              </Pie>
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Monthly Attendance Rate Trend (2025)">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyAttendance} onClick={(state) => state?.activeLabel && selectProgramsByMonth(state.activeLabel)}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis unit="%" domain={[0, 100]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Line
                type="monotone"
                dataKey="value"
                stroke={COLORS.orange}
                strokeWidth={3}
                dot={{ r: 4, fill: COLORS.orange, cursor: "pointer" }}
              >
                <LabelList dataKey="value" position="top" formatter={(v) => `${v}%`} />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Registered vs Capacity by Program">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={regVsCap}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Legend />
              <Bar dataKey="registered" fill={COLORS.orange} radius={[6, 6, 0, 0]}>
                {regVsCap.map((item) => (
                  <Cell
                    key={`r-${item.program}`}
                    fill={!hasProgramFilter || selectedPrograms.includes(item.program) ? COLORS.orange : COLORS.muted}
                    onClick={() => toggleProgram(item.program)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="registered" position="center" fill="#fff" />
              </Bar>
              <Bar dataKey="capacity" fill={COLORS.green} radius={[6, 6, 0, 0]}>
                {regVsCap.map((item) => (
                  <Cell
                    key={`c-${item.program}`}
                    fill={!hasProgramFilter || selectedPrograms.includes(item.program) ? COLORS.green : COLORS.muted}
                    onClick={() => toggleProgram(item.program)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="capacity" position="center" fill="#fff" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Attendance Rate by Training Program">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={attendanceByProgram}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis unit="%" domain={[0, 100]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {attendanceByProgram.map((item) => (
                  <Cell key={item.program} fill={COLORS.orange} onClick={() => toggleProgram(item.program)} cursor="pointer" />
                ))}
                <LabelList dataKey="value" position="center" fill="#fff" formatter={(v) => `${v}%`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Participant Drop-off Rate by Program (No-Show + Withdrawal)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={dropOffByProgram}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis unit="%" />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {dropOffByProgram.map((item) => (
                  <Cell key={item.program} fill={COLORS.green} onClick={() => toggleProgram(item.program)} cursor="pointer" />
                ))}
                <LabelList dataKey="value" position="center" fill="#fff" formatter={(v) => `${v}%`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}

export default OverallProgramsPage;

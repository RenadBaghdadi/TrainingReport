import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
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
import { getFeedbackData, getProgramContext } from "../data/modelSelectors";
import { displayProgramName } from "../utils/programLabels";

const COLORS = {
  green: "#2f6f4e",
  darkOrange: "#b75b2b",
  orange: "#e86f3a",
  grid: "#d8ddd9",
  muted: "#c8d2cc",
};

const renderPieValueLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos((-midAngle * Math.PI) / 180);
  const y = cy + radius * Math.sin((-midAngle * Math.PI) / 180);
  const pct = `${(percent * 100).toFixed(1)}%`;
  return (
    <text x={x} y={y} fill="#ffffff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {pct}
    </text>
  );
};

function FeedbackAssessmentPage({ selectedYear, selectedPrograms, setSelectedPrograms, toggleProgram }) {
  const hasProgramFilter = selectedPrograms.length > 0;
  const feedbackPage = getFeedbackData({ selectedYear, selectedPrograms });
  const filteredSatisfaction = feedbackPage.averageParticipantSatisfactionByProgram;
  const filteredImprovement = feedbackPage.averageImprovementByProgram;
  const satisfactionByType = feedbackPage.averageParticipantSatisfactionByProgramType;
  const { sessions } = getProgramContext({ selectedYear, selectedPrograms: [] });

  const selectProgramsByType = (type) => {
    const programs = sessions.filter((item) => item.programType === type).map((item) => item.programName);
    setSelectedPrograms(programs);
  };

  return (
    <section className="page-grid">
      <section className="section-intro">
        <h3>Feedback & Learning Impact</h3>
        <p>Click program or program-type visuals to synchronize performance impact views.</p>
      </section>

      <div className="kpi-grid kpi-grid-4">
        {feedbackPage.topKpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} note={item.note} />
        ))}
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Assessment Completion %">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={feedbackPage.assessmentCompletionBreakdown}
                dataKey="value"
                nameKey="status"
                outerRadius={96}
                labelLine={false}
                label={renderPieValueLabel}
              >
                <Cell fill={COLORS.green} />
                <Cell fill={COLORS.darkOrange} />
                <Cell fill={COLORS.orange} />
              </Pie>
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Overall Avg Pre vs Post Assessment Results">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={feedbackPage.overallAvgPreVsPost} barCategoryGap={60}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="metric" />
              <YAxis unit="%" domain={[0, 70]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                <Cell fill={COLORS.orange} />
                <Cell fill={COLORS.green} />
                <LabelList dataKey="value" position="center" fill="#fff" formatter={(v) => `${v}%`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="kpi-grid kpi-grid-3">
        {feedbackPage.middleKpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="charts-grid three-col">
        <ChartCard title="Average Participant Satisfaction by Program Type (%)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={satisfactionByType}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis unit="%" domain={[0, 100]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {satisfactionByType.map((item) => (
                  <Cell
                    key={item.type}
                    fill={item.type === "In-Person" ? COLORS.green : COLORS.orange}
                    onClick={() => selectProgramsByType(item.type)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="value" position="center" fill="#fff" formatter={(v) => `${v}%`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Average Participant Satisfaction by Program (%)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={filteredSatisfaction}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis unit="%" domain={[0, 100]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {filteredSatisfaction.map((item) => (
                  <Cell
                    key={item.program}
                    fill={!hasProgramFilter || selectedPrograms.includes(item.program) ? COLORS.green : COLORS.muted}
                    onClick={() => toggleProgram(item.program)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="value" position="center" fill="#fff" formatter={(v) => `${v}%`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Average Improvement by Program">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={filteredImprovement}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis unit="%" domain={[0, 30]} />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {filteredImprovement.map((item) => (
                  <Cell
                    key={item.program}
                    fill={!hasProgramFilter || selectedPrograms.includes(item.program) ? COLORS.green : COLORS.muted}
                    onClick={() => toggleProgram(item.program)}
                    cursor="pointer"
                  />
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

export default FeedbackAssessmentPage;

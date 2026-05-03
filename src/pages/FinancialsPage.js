import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KPICard from "../components/KPICard";
import ChartCard from "../components/ChartCard";
import ProgramAxisTick from "../components/ProgramAxisTick";
import { getFinancialsData } from "../data/modelSelectors";
import { displayProgramName } from "../utils/programLabels";

const COLORS = {
  green: "#2f6f4e",
  orange: "#e86f3a",
  grid: "#d8ddd9",
  muted: "#c8d2cc",
};

function FinancialsPage({ selectedYear, selectedPrograms, toggleProgram }) {
  const hasProgramFilter = selectedPrograms.length > 0;
  const financialsPage = getFinancialsData({ selectedYear, selectedPrograms });
  const investmentRows = financialsPage.investmentByProgram;
  const costRows = financialsPage.costPerParticipantByProgram;
  const overbookingRows = financialsPage.overbookingRateByProgram;

  return (
    <section className="page-grid">
      <section className="section-intro">
        <h3>Financial Efficiency</h3>
        <p>Click any bar to filter all financial visuals by the same program.</p>
      </section>

      <div className="kpi-grid kpi-grid-2">
        {financialsPage.heroKpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} note={item.note} />
        ))}
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Investment by Training Program (SAR K)">
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={investmentRows}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis unit="K" />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {investmentRows.map((item) => (
                  <Cell
                    key={item.program}
                    fill={!hasProgramFilter || selectedPrograms.includes(item.program) ? COLORS.orange : COLORS.muted}
                    onClick={() => toggleProgram(item.program)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="value" position="center" fill="#fff" formatter={(v) => `${v}K`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cost per Participant by Program (SAR)">
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={costRows}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
              <YAxis />
              <Tooltip labelFormatter={(label) => displayProgramName(label)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {costRows.map((item) => (
                  <Cell
                    key={item.program}
                    fill={!hasProgramFilter || selectedPrograms.includes(item.program) ? COLORS.orange : COLORS.muted}
                    onClick={() => toggleProgram(item.program)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="value" position="center" fill="#fff" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Overbooking Rate by Program (%)" className="span-2">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={overbookingRows}>
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
            <XAxis dataKey="program" interval={0} height={92} tick={<ProgramAxisTick />} />
            <YAxis unit="%" />
            <Tooltip labelFormatter={(label) => displayProgramName(label)} />
            <ReferenceLine y={100} stroke={COLORS.orange} strokeWidth={3} strokeDasharray="5 4" />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {overbookingRows.map((item) => (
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
    </section>
  );
}

export default FinancialsPage;

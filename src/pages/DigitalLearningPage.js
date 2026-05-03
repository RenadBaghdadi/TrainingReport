import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import KPICard from "../components/KPICard";
import ChartCard from "../components/ChartCard";
import CompanyAxisTick from "../components/CompanyAxisTick";
import { getDigitalLearningData } from "../data/modelSelectors";
import { getCompanyTooltipLabel, truncateLabel } from "../utils/chartFormatting";

const COLORS = {
  green: "#2f6f4e",
  orange: "#e86f3a",
  grid: "#d8ddd9",
  muted: "#c8d2cc",
};

function DigitalLearningPage({ selectedCompanies, toggleCompany }) {
  const hasCompanyFilter = selectedCompanies.length > 0;
  const digitalLearningPage = getDigitalLearningData({ selectedCompanies });
  const companyTotals = digitalLearningPage.companyTotalLicenses;
  const coursesCompleted = digitalLearningPage.coursesCompletedByCompany;
  const certificates = digitalLearningPage.certificatesByCompany;
  const secondaryChartMargin = { top: 8, right: 56, left: 18, bottom: 8 };

  return (
    <section className="page-grid">
      <section className="section-intro">
        <h3>Digital Learning Performance</h3>
        <p>Click any company bar to filter all Coursera utilization visuals by that company.</p>
      </section>

      <div className="kpi-grid kpi-grid-2">
        {digitalLearningPage.topKpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <ChartCard title="Company Total Licenses" className="span-2 company-chart-card">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={companyTotals} margin={{ top: 8, right: 12, left: 4, bottom: 122 }} barCategoryGap="18%">
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
            <XAxis dataKey="company" interval={0} height={128} tickMargin={10} tick={<CompanyAxisTick />} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {companyTotals.map((item) => (
                <Cell
                  key={item.company}
                  fill={!hasCompanyFilter || selectedCompanies.includes(item.company) ? COLORS.green : COLORS.muted}
                  onClick={() => toggleCompany(item.company)}
                  cursor="pointer"
                />
              ))}
              <LabelList dataKey="value" position="center" fill="#fff" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="kpi-grid kpi-grid-4">
        {digitalLearningPage.middleKpis.map((item) => (
          <KPICard key={item.label} label={item.label} value={item.value} note={item.note} />
        ))}
      </div>

      <div className="charts-grid two-col">
        <ChartCard title="Courses Completed by Company">
          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={coursesCompleted} layout="vertical" margin={secondaryChartMargin} barCategoryGap={10}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="company"
                width={156}
                interval={0}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: "#40524a" }}
                tickFormatter={(value) => truncateLabel(value, 14)}
              />
              <Tooltip labelFormatter={getCompanyTooltipLabel} formatter={(value) => [value, "Courses completed"]} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {coursesCompleted.map((item) => (
                  <Cell
                    key={item.company}
                    fill={!hasCompanyFilter || selectedCompanies.includes(item.company) ? COLORS.orange : COLORS.muted}
                    onClick={() => toggleCompany(item.company)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="value" position="right" fill="#294236" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Certificates by Company">
          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={certificates} layout="vertical" margin={secondaryChartMargin} barCategoryGap={10}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="company"
                width={132}
                interval={0}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: "#40524a" }}
                tickFormatter={(value) => truncateLabel(value, 14)}
              />
              <Tooltip labelFormatter={getCompanyTooltipLabel} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {certificates.map((item) => (
                  <Cell
                    key={item.company}
                    fill={!hasCompanyFilter || selectedCompanies.includes(item.company) ? COLORS.green : COLORS.muted}
                    onClick={() => toggleCompany(item.company)}
                    cursor="pointer"
                  />
                ))}
                <LabelList dataKey="value" position="right" fill="#294236" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}

export default DigitalLearningPage;

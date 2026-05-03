const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const workbookPath = path.resolve(process.cwd(), "training-report.xlsx");
const outputPath = path.resolve(process.cwd(), "src/data/dashboardData.js");

function rowsFromSheet(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    raw: false,
    defval: null,
    blankrows: false,
  });
}

function toNumber(value) {
  if (value == null) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const cleaned = String(value)
    .replace(/[\u200e\u200f]/g, "")
    .replace(/,/g, "")
    .replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\u200e\u200f]/g, "")
    .replace(/\u00a0/g, " ")
    .trim();
}

function formatCurrency(value) {
  return `SAR ${Math.round(value).toLocaleString("en-US")}`;
}

function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}

function classifyDepartment(targetAudience) {
  const text = String(targetAudience || "").toLowerCase();
  if (!text) return "General";
  if (/finance|account|treasury|payroll/.test(text)) return "Finance";
  if (/human resources|hr|recruit|talent/.test(text)) return "Human Resources";
  if (/project|operations|operation|engineering|maintenance/.test(text)) return "Operations";
  if (/customer|client|sales|marketing|public relations|commercial/.test(text)) return "Commercial";
  if (/manager|leaders|leadership|supervisor|executive|head/.test(text)) return "Leadership";
  return "General";
}

function main() {
  if (!fs.existsSync(workbookPath)) {
    throw new Error(`Workbook not found: ${workbookPath}`);
  }

  const workbook = XLSX.readFile(workbookPath, { cellDates: true });

  const programsRows = rowsFromSheet(workbook, "Programs Details").slice(1);
  const employeeRows = rowsFromSheet(workbook, "Data F2F-Virtual Per employee").slice(1);
  const courseraCompanyRows = rowsFromSheet(workbook, "Company Data- Coursera").slice(1);

  const programs2025 = programsRows.filter((row) => String(row[0] || "").trim() === "2025");

  const totalPrograms = programs2025.length;
  const totalParticipants = programs2025.reduce((sum, row) => sum + toNumber(row[15]), 0);
  const totalCandidates = programs2025.reduce((sum, row) => sum + toNumber(row[12]), 0);
  const totalWithdrawn = programs2025.reduce((sum, row) => sum + toNumber(row[13]), 0);
  const totalNoShow = programs2025.reduce((sum, row) => sum + toNumber(row[14]), 0);
  const attendanceRate = totalCandidates ? (totalParticipants / totalCandidates) * 100 : 0;
  const withdrawalRate = totalCandidates ? (totalWithdrawn / totalCandidates) * 100 : 0;
  const noShowRate = totalCandidates ? (totalNoShow / totalCandidates) * 100 : 0;

  const totalF2FCost = programs2025.reduce((sum, row) => sum + toNumber(row[8]), 0);
  const companyRows = courseraCompanyRows
    .map((row) => ({
      name: normalizeText(row[0]),
      nominations: toNumber(row[1]),
      totalCost: toNumber(row[3]),
    }))
    .filter((row) => row.name && row.nominations > 0);

  const sortedByNominations = [...companyRows].sort((a, b) => b.nominations - a.nominations);
  if (sortedByNominations.length > 1) {
    const [largest, secondLargest] = sortedByNominations;
    if (largest.nominations >= secondLargest.nominations * 2) {
      const idx = companyRows.findIndex((x) => x.name === largest.name);
      if (idx >= 0) companyRows.splice(idx, 1);
    }
  }

  const totalCourseraCost = companyRows.reduce((sum, row) => sum + row.totalCost, 0);
  const totalInvestment = totalF2FCost + totalCourseraCost;
  const costPerParticipant = totalParticipants ? totalInvestment / totalParticipants : 0;

  const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthMap = Object.fromEntries(monthOrder.map((month) => [month, 0]));
  for (const row of programs2025) {
    const date = new Date(row[16]);
    if (Number.isNaN(date.getTime())) continue;
    const month = date.toLocaleString("en-US", { month: "short" });
    monthMap[month] += toNumber(row[15]);
  }
  const monthlyTrainingTrend = monthOrder.map((month) => ({
    month,
    participants: monthMap[month],
  }));

  const programMap = {};
  for (const row of programs2025) {
    const programName = String(row[2] || "Other").trim();
    programMap[programName] = (programMap[programName] || 0) + toNumber(row[15]);
  }
  const programComparison = Object.entries(programMap)
    .map(([program, participants]) => ({ program, participants }))
    .sort((a, b) => b.participants - a.participants);

  const departmentMap = {};
  for (const row of programs2025) {
    const department = classifyDepartment(row[5]);
    departmentMap[department] = (departmentMap[department] || 0) + toNumber(row[15]);
  }
  const departmentBreakdown = Object.entries(departmentMap)
    .map(([department, participants]) => ({ department, participants }))
    .sort((a, b) => b.participants - a.participants);

  const companyParticipantMap = {};
  for (const row of employeeRows) {
    const companyName = normalizeText(row[4]);
    if (!companyName) continue;
    companyParticipantMap[companyName] = (companyParticipantMap[companyName] || 0) + 1;
  }

  const companyBreakdown = Object.entries(companyParticipantMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 7)
    .map((entry, index) => ({
      name: `Company ${index + 1}`,
      value: entry.value,
    }));

  const fileContent = `export const sidebarItems = [
  "Overview",
  "Programs",
  "Departments",
  "Costs",
  "Power BI Report",
];

export const kpiData = ${JSON.stringify(
    [
      { label: "Total Programs", value: String(totalPrograms), note: "Programs delivered in 2025" },
      { label: "Total Participants", value: totalParticipants.toLocaleString("en-US"), note: "Attended day 1 & day 2" },
      {
        label: "Attendance Rate",
        value: formatPercent(attendanceRate),
        note: `${totalParticipants}/${totalCandidates} attended`,
        tone: "positive",
      },
      {
        label: "Withdrawal Rate",
        value: formatPercent(withdrawalRate),
        note: `${totalWithdrawn} withdrawals`,
        tone: withdrawalRate > 8 ? "warning" : "positive",
      },
      {
        label: "No-show Rate",
        value: formatPercent(noShowRate),
        note: `${totalNoShow} confirmed then absent`,
        tone: noShowRate > 10 ? "warning" : "negative",
      },
      {
        label: "Total Investment",
        value: formatCurrency(totalInvestment),
        note: `Includes ${formatCurrency(totalF2FCost)} instructor-led + ${formatCurrency(totalCourseraCost)} Coursera`,
      },
      {
        label: "Cost per Participant",
        value: formatCurrency(costPerParticipant),
        note: "Based on attended participants",
      },
    ],
    null,
    2
  )};

export const monthlyTrainingTrend = ${JSON.stringify(monthlyTrainingTrend, null, 2)};

export const programComparison = ${JSON.stringify(programComparison, null, 2)};

export const departmentBreakdown = ${JSON.stringify(departmentBreakdown, null, 2)};

export const companyBreakdown = ${JSON.stringify(companyBreakdown, null, 2)};
`;

  fs.writeFileSync(outputPath, fileContent, "utf8");

  console.log("Dashboard data generated.");
  console.log(`Programs 2025: ${totalPrograms}`);
  console.log(`Participants: ${totalParticipants}`);
  console.log(`Investment: ${formatCurrency(totalInvestment)}`);
}

main();

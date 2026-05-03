const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const RAW_DIR = path.resolve(process.cwd(), "data/raw");
const OUTPUT_FILE = path.resolve(process.cwd(), "src/data/modelData.js");

function normalizeText(value) {
  return String(value ?? "")
    .replace(/[\u200e\u200f]/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toNumber(value) {
  if (value == null) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const cleaned = normalizeText(value).replace(/,/g, "").replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toPercent(value) {
  if (value == null) return null;
  if (typeof value === "number") return value;
  const text = normalizeText(value).replace("%", "");
  const parsed = parseFloat(text);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function slugify(text) {
  return normalizeText(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function canonicalProgramName(value) {
  const text = normalizeText(value);
  if (!text) return "";

  const aliases = new Map([
    ["Visionary Leadership: Startegy and Governance", "Visionary Leadership: Strategy and Governance"],
    ["Visionary Leadership: Strategy & Governance", "Visionary Leadership: Strategy and Governance"],
    ["1- Operational Velocity: Project & Time Efficiency", "1-Operational Velocity: Project & Time Efficiency"],
    ["2-Operational Velocity: Project & Time Efficiency", "2-Operational Velocity: Project & Time Efficiency (English)"],
    ["Operational Velocity 1", "1-Operational Velocity: Project & Time Efficiency"],
    ["Operational Velocity 2", "2-Operational Velocity: Project & Time Efficiency (English)"],
    ["Visionary Leadership Strategy", "Visionary Leadership: Strategy and Governance"],
  ]);

  return aliases.get(text) || text;
}

function isAggregateCompanyRow(name) {
  const text = normalizeText(name).toLowerCase();
  return text.includes("مجموع") || text.includes("total");
}

function mapProgramType(typeText) {
  const text = normalizeText(typeText).toLowerCase();
  if (!text) return "Unknown";
  if (text.includes("عن بُعد") || text.includes("عن بعد") || text.includes("remote")) return "Remote Live";
  if (text.includes("حضوري") || text.includes("in-person")) return "In-Person";
  if (text.includes("رقمي") || text.includes("digital")) return "Digital";
  return "Unknown";
}

const LEARNER_COMPANY_MAP = new Map([
  ["Dallah - Al Durra Gulf", "شركة الدرة الخليجية"],
  ["Dallah - Al Riwaq", "شركة الرواق للمحاماة و الاستشارات القانونية"],
  ["Dallah - ARM", "الشركة العربية للإعلان والخدمات العامة"],
  ["Dallah - D-Business Solutions", "دلة حلول الأعمال"],
  ["Dallah - D-Contracting & Maintenance", "شركة دله للمقاولات والصيانة"],
  ["Dallah - D-COOL", "شركة دلة لصيانة وتشغيل أجهزة تكييف الهواء"],
  ["Dallah - D-Digital", "دله الرقمية لتقنية المعلومات"],
  ["Dallah - D-Driving School", "دله لتعليم قيادة السيارات"],
  ["Dallah - D-Driving School, Dallah - DBH", "دلة البركة القابضة"],
  ["Dallah - D-Investment", "دلة البركة للإستثمار القابضة"],
  ["Dallah - D-Real Estate", "شركة دله العقارية"],
  ["Dallah - D-Real Estate & Tourism Dev.", "شركة دله للتنمية العقارية والسياحية"],
  ["Dallah - DBH", "دلة البركة القابضة"],
  ["Dallah - Durat Alriyadh", "شركة درة الرياض للتطوير العقاري المحدودة"],
  ["Dallah - Food Services", "مجموعة خدمات الطعام"],
  ["Dallah - Tourist City Stations", "المدن السياحية - المحطات"],
  ["Dallah - Wakan", "شركة وكن العالمية للمجمعات السكنية المحدودة"],
]);

function mapLearnerCompanyName(value) {
  const text = normalizeText(value);
  return LEARNER_COMPANY_MAP.get(text) || text;
}

function hasSheet(book, sheetName) {
  return Boolean(book && book.workbook.SheetNames.includes(sheetName));
}

function rowsFromSheet(book, sheetName) {
  if (!hasSheet(book, sheetName)) return [];
  return XLSX.utils
    .sheet_to_json(book.workbook.Sheets[sheetName], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[0]) || normalizeText(row[1]));
}

function buildCourseraLearnerRow(row, index) {
  const totalCoursesTaken = toNumber(row[3]);
  const coursesCompleted = toNumber(row[4]);
  const certificatesReceived = toNumber(row[5]);

  return {
    courseraEmployeeId: `CE-${index + 1}`,
    companyName: mapLearnerCompanyName(row[2]),
    participantNameAr: normalizeText(row[0]),
    participantNameEn: normalizeText(row[0]),
    email: normalizeText(row[1]).toLowerCase(),
    nominationOwner: "",
    jobTitle: "",
    isActivated: totalCoursesTaken > 0 || coursesCompleted > 0 || certificatesReceived > 0,
    totalCoursesTaken,
    coursesCompleted,
    certificatesReceived,
  };
}

function dedupeLearnerRows(rows) {
  const byKey = new Map();

  rows.forEach((row) => {
    const key =
      normalizeText(row.email) ||
      `${normalizeText(row.companyName)}::${normalizeText(row.participantNameAr)}`;

    if (!key) return;

    const previous = byKey.get(key);
    if (!previous) {
      byKey.set(key, row);
      return;
    }

    byKey.set(key, {
      ...previous,
      companyName: previous.companyName || row.companyName,
      participantNameAr: previous.participantNameAr || row.participantNameAr,
      participantNameEn: previous.participantNameEn || row.participantNameEn,
      email: previous.email || row.email,
      isActivated: previous.isActivated || row.isActivated,
      totalCoursesTaken: Math.max(previous.totalCoursesTaken || 0, row.totalCoursesTaken || 0),
      coursesCompleted: Math.max(previous.coursesCompleted || 0, row.coursesCompleted || 0),
      certificatesReceived: Math.max(previous.certificatesReceived || 0, row.certificatesReceived || 0),
    });
  });

  return Array.from(byKey.values()).map((row, index) => ({
    ...row,
    courseraEmployeeId: `CE-${index + 1}`,
  }));
}

function build() {
  const files = fs
    .readdirSync(RAW_DIR)
    .filter((name) => name.toLowerCase().endsWith(".xlsx"))
    .sort();

  const books = files.map((file) => {
    const fullPath = path.join(RAW_DIR, file);
    const workbook = XLSX.readFile(fullPath, { cellDates: true });
    return { file, workbook };
  });

  const assessmentsBook = books.find((b) => b.workbook.SheetNames.includes("ALL Programs"));
  const feedbackBook = books.find((b) => b.workbook.SheetNames.includes("Overall Satisifaction"));
  const trainingReportBook = books.find((b) => b.workbook.SheetNames.includes("Programs Details"));
  const execPlanBook = books.find((b) => b.workbook.SheetNames.length >= 10 && b.workbook.SheetNames.includes("Data"));
  const learnerSummaryBook =
    books.find(
      (b) =>
        hasSheet(b, "Learners (with completions)") &&
        hasSheet(b, "Learners (no completions)")
    ) || books.find((b) => hasSheet(b, "Learners (with completions)"));
  const trainingSheetsBook = books.find((b) => b.workbook.SheetNames.includes("انواع التدريب"));
  const surveyBook = books.find((b) => b.workbook.SheetNames.includes("ملخص الرضى "));

  if (!assessmentsBook || !feedbackBook || !trainingReportBook || !execPlanBook) {
    throw new Error("One or more required Excel sources were not found in data/raw.");
  }

  const sessionsRows = XLSX.utils
    .sheet_to_json(execPlanBook.workbook.Sheets[execPlanBook.workbook.SheetNames[1]], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[2]));

  const participantRows = XLSX.utils
    .sheet_to_json(execPlanBook.workbook.Sheets[execPlanBook.workbook.SheetNames[2]], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[6]));

  const assessmentSheetName =
    assessmentsBook.workbook.SheetNames.find((name) => normalizeText(name).toLowerCase() === "all programs") ||
    assessmentsBook.workbook.SheetNames[assessmentsBook.workbook.SheetNames.length - 1];

  const assessmentRows = XLSX.utils
    .sheet_to_json(assessmentsBook.workbook.Sheets[assessmentSheetName], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[1]));

  const feedbackRows = XLSX.utils
    .sheet_to_json(feedbackBook.workbook.Sheets["Overall Satisifaction"], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[0]));

  const courseraEmployeeRows = XLSX.utils
    .sheet_to_json(trainingReportBook.workbook.Sheets["Employee Data- Coursera"], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[0]));

  const learnerSummaryWithCompletionsRows = learnerSummaryBook
    ? rowsFromSheet(learnerSummaryBook, "Learners (with completions)")
    : [];

  const learnerSummaryNoCompletionsRows = learnerSummaryBook
    ? rowsFromSheet(learnerSummaryBook, "Learners (no completions)")
    : [];

  const learnerSummaryRows = [
    ...learnerSummaryWithCompletionsRows,
    ...learnerSummaryNoCompletionsRows,
  ];

  const courseraCompanyRows = XLSX.utils
    .sheet_to_json(trainingReportBook.workbook.Sheets["Company Data- Coursera"], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[0]));

  const programDetailsRows = XLSX.utils
    .sheet_to_json(trainingReportBook.workbook.Sheets["Programs Details"], {
      header: 1,
      raw: false,
      defval: null,
      blankrows: false,
    })
    .slice(1)
    .filter((row) => normalizeText(row[3]));

  const excludedPrograms = ["Dallah Cultural", "Data Classification"];

  const factTrainingSessions = sessionsRows
    .map((row, index) => {
      const programName = canonicalProgramName(row[2] || row[1]);
      return {
        sessionId: `S-${index + 1}`,
        sequence: toNumber(row[0]),
        programName,
        programType: mapProgramType(row[5]),
        language: normalizeText(row[3]),
        trainer: normalizeText(row[4]),
        dateISO: parseDate(row[6]),
        year: new Date(row[6]).getFullYear() || null,
        month: new Date(row[6]).toLocaleString("en-US", { month: "short" }),
        seatPrice: toNumber(row[8]),
        vacancies: toNumber(row[9]),
        capacity: toNumber(row[10]),
        registered: toNumber(row[11]),
        withdrawn: toNumber(row[12]),
        noShow: toNumber(row[13]),
        attended: toNumber(row[14]),
        status: normalizeText(row[15]),
      };
    })
    .filter((row) => row.programName && !excludedPrograms.includes(row.programName));

  const nomineesLookup = {};
  for (const row of programDetailsRows) {
    const year = toNumber(row[0]);
    const programName = canonicalProgramName(row[3]);
    if (!programName || !year || excludedPrograms.includes(programName)) continue;
    const key = `${year}::${programName}`;
    nomineesLookup[key] = {
      nominatedCandidates: toNumber(row[12]),
      attendedBothDays: toNumber(row[15]),
      courseCost: toNumber(row[8]),
    };
  }

  for (const row of factTrainingSessions) {
    const key = `${row.year}::${row.programName}`;
    const nomineeData = nomineesLookup[key];
    row.nominatedCandidates = nomineeData ? nomineeData.nominatedCandidates : row.registered;
    row.attendedBothDays = nomineeData ? nomineeData.attendedBothDays : row.attended;
    row.courseCost = nomineeData ? nomineeData.courseCost : (row.seatPrice || 0) * (row.capacity || 0);
  }

  const factParticipants = participantRows
    .map((row, index) => ({
      participantRecordId: `P-${index + 1}`,
      employeeId: normalizeText(row[3]),
      participantNameAr: normalizeText(row[0]),
      participantNameEn: normalizeText(row[1]),
      companyName: normalizeText(row[4]),
      departmentName: normalizeText(row[5]),
      programName: canonicalProgramName(row[6]),
      programType: mapProgramType(row[8]),
      attendanceStatus: normalizeText(row[9]),
      attendanceDay1Pct: toPercent(row[10]),
      attendanceDay2Pct: toPercent(row[11]),
      attendanceAvgPct: toPercent(row[12]),
      withdrawalReason: normalizeText(row[13]),
      seatPrice: toNumber(row[21]),
      email: normalizeText(row[17]),
    }))
    .filter((row) => row.programName && !excludedPrograms.includes(row.programName));

  const factAssessments = assessmentRows
    .map((row, index) => ({
      assessmentId: `A-${index + 1}`,
      year: toNumber(row[0]),
      programName: canonicalProgramName(row[1]),
      firstName: normalizeText(row[2]),
      lastName: normalizeText(row[3]),
      participantNameEn: normalizeText(`${row[2] || ""} ${row[3] || ""}`),
      preScorePct: toPercent(row[4]),
      postScorePct: toPercent(row[5]),
    }))
    .filter((row) => row.programName && !excludedPrograms.includes(row.programName));

  const factSatisfaction = feedbackRows
    .map((row, index) => ({
      satisfactionId: `F-${index + 1}`,
      programName: canonicalProgramName(row[0]),
      avgSatisfactionPct: toNumber(row[1]),
      sessionTypeRaw: normalizeText(row[2]),
      programType: mapProgramType(row[2]),
    }))
    .filter((row) => row.programName && !excludedPrograms.includes(row.programName));

  const factCourseraEmployee = (learnerSummaryRows.length ? learnerSummaryRows : courseraEmployeeRows)
    .map((row, index) => {
      if (learnerSummaryRows.length) {
        return buildCourseraLearnerRow(row, index);
      }

      return {
        courseraEmployeeId: `CE-${index + 1}`,
        companyName: normalizeText(row[0]),
        participantNameAr: normalizeText(row[1]),
        participantNameEn: normalizeText(row[1]),
        email: "",
        nominationOwner: normalizeText(row[2]),
        jobTitle: normalizeText(row[3]),
        isActivated: ["نعم", "yes", "true", "1"].includes(normalizeText(row[4]).toLowerCase()),
        totalCoursesTaken: toNumber(row[5]),
        coursesCompleted: toNumber(row[6]),
        certificatesReceived: toNumber(row[7]),
      };
    })
    .filter((row) => row.companyName);

  const factCourseraLicenseHolder = courseraEmployeeRows
    .map((row, index) => ({
      courseraEmployeeId: `CL-${index + 1}`,
      companyName: normalizeText(row[0]),
      participantNameAr: normalizeText(row[1]),
      participantNameEn: normalizeText(row[1]),
      email: "",
      nominationOwner: normalizeText(row[2]),
      jobTitle: normalizeText(row[3]),
      isActivated: ["نعم", "yes", "true", "1"].includes(normalizeText(row[4]).toLowerCase()),
      totalCoursesTaken: toNumber(row[5]),
      coursesCompleted: toNumber(row[6]),
      certificatesReceived: toNumber(row[7]),
    }))
    .filter((row) => row.companyName && row.participantNameAr);

  const dedupedCourseraLicenseHolder = dedupeLearnerRows(factCourseraLicenseHolder);

  const dedupedCourseraEmployee = learnerSummaryRows.length
    ? dedupeLearnerRows(factCourseraEmployee)
    : factCourseraEmployee;

  const legacyCourseraCompanyRows = courseraCompanyRows
    .map((row) => ({
      companyName: normalizeText(row[0]),
      nominatedLicenses: toNumber(row[1]),
      licenseUnitPrice: toNumber(row[2]),
      totalCost: toNumber(row[3]),
    }))
    .filter((row) => row.companyName && !isAggregateCompanyRow(row.companyName));

  const fallbackLicenseUnitPrice = legacyCourseraCompanyRows[0]?.licenseUnitPrice || 750;
  const licenseRowByCompany = new Map(legacyCourseraCompanyRows.map((row) => [row.companyName, row]));

  const learnerCountByCompany = dedupedCourseraEmployee.reduce((acc, row) => {
    acc.set(row.companyName, (acc.get(row.companyName) || 0) + 1);
    return acc;
  }, new Map());

  const factCourseraCompany = Array.from(
    new Set([
      ...legacyCourseraCompanyRows.map((row) => row.companyName),
      ...Array.from(learnerCountByCompany.keys()),
    ])
  )
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .map((companyName, index) => {
      const legacy = licenseRowByCompany.get(companyName);
      const learnerCount = learnerCountByCompany.get(companyName) || 0;
      const nominatedLicenses = legacy?.nominatedLicenses || learnerCount;
      const licenseUnitPrice = legacy?.licenseUnitPrice || fallbackLicenseUnitPrice;

      return {
        courseraCompanyId: `CC-${index + 1}`,
        companyName,
        nominatedLicenses,
        licenseUnitPrice,
        totalCost: legacy?.totalCost || nominatedLicenses * licenseUnitPrice,
        trackedLearners: learnerCount,
      };
    });

  const factTrainingSummaries = trainingSheetsBook
    ? trainingSheetsBook.workbook.SheetNames.map((sheetName) => {
        const rows = XLSX.utils.sheet_to_json(trainingSheetsBook.workbook.Sheets[sheetName], {
          header: 1,
          raw: false,
          defval: null,
          blankrows: false,
        });
        return {
          sheetName,
          rowCount: rows.length,
          rows: rows.slice(0, 50),
        };
      })
    : [];

  const factSurveySheets = surveyBook
    ? surveyBook.workbook.SheetNames.map((sheetName) => {
        const rows = XLSX.utils.sheet_to_json(surveyBook.workbook.Sheets[sheetName], {
          header: 1,
          raw: false,
          defval: null,
          blankrows: false,
        });
        return {
          sheetName,
          rowCount: rows.length,
          rows: rows.slice(0, 80),
        };
      })
    : [];

  const programNames = new Set();
  const companyNames = new Set();
  factTrainingSessions.forEach((row) => programNames.add(row.programName));
  factParticipants.forEach((row) => {
    programNames.add(row.programName);
    if (row.companyName) companyNames.add(row.companyName);
  });
  factAssessments.forEach((row) => programNames.add(row.programName));
  factSatisfaction.forEach((row) => programNames.add(row.programName));
  dedupedCourseraEmployee.forEach((row) => row.companyName && companyNames.add(row.companyName));
  factCourseraCompany.forEach((row) => row.companyName && companyNames.add(row.companyName));

  const sortedPrograms = Array.from(programNames).sort((a, b) => {
    const aSession = factTrainingSessions.find((row) => row.programName === a);
    const bSession = factTrainingSessions.find((row) => row.programName === b);
    const aDate = aSession?.dateISO ? new Date(aSession.dateISO).getTime() : Number.MAX_SAFE_INTEGER;
    const bDate = bSession?.dateISO ? new Date(bSession.dateISO).getTime() : Number.MAX_SAFE_INTEGER;
    return aDate - bDate || a.localeCompare(b);
  });

  const dimPrograms = sortedPrograms.map((name) => ({
    programId: `PRG-${slugify(name)}`,
    programName: name,
    isExcluded: excludedPrograms.includes(name),
  }));

  const dimCompanies = Array.from(companyNames)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({
      companyId: `CMP-${slugify(name) || "unknown"}`,
      companyName: name,
    }));

  const years = Array.from(
    new Set(factTrainingSessions.map((row) => row.year).filter((value) => Number.isFinite(value)))
  ).sort((a, b) => a - b);

  const model = {
    metadata: {
      generatedAt: new Date().toISOString(),
      sourceFiles: files,
      courseraLearnerSource: learnerSummaryRows.length
        ? "Learners (with completions) + Learners (no completions)"
        : "Employee Data- Coursera",
      courseraLicenseSource: legacyCourseraCompanyRows.length ? "Company Data- Coursera" : "Derived from learner counts",
      courseraLearnerSheets: learnerSummaryRows.length
        ? {
            withCompletions: learnerSummaryWithCompletionsRows.length,
            noCompletions: learnerSummaryNoCompletionsRows.length,
            combinedRows: learnerSummaryRows.length,
            distinctLearners: dedupedCourseraEmployee.length,
          }
        : null,
      courseraLicenseHolders: {
        source: "Employee Data- Coursera",
        distinctLicenseHolders: dedupedCourseraLicenseHolder.length,
      },
      assessmentSourceSheet: assessmentSheetName,
      excludedPrograms,
      relationships: [
        "dimPrograms.programName -> factTrainingSessions.programName",
        "dimPrograms.programName -> factParticipants.programName",
        "dimPrograms.programName -> factAssessments.programName",
        "dimPrograms.programName -> factSatisfaction.programName",
        "dimCompanies.companyName -> factParticipants.companyName",
        "dimCompanies.companyName -> factCourseraEmployee.companyName",
        "dimCompanies.companyName -> factCourseraCompany.companyName",
      ],
      years,
      defaultYear: years.includes(2025) ? 2025 : years[0] || null,
    },
    dimensions: {
      programs: dimPrograms,
      companies: dimCompanies,
    },
    facts: {
      trainingSessions: factTrainingSessions,
      participants: factParticipants,
      assessments: factAssessments,
      satisfaction: factSatisfaction,
      courseraEmployee: dedupedCourseraEmployee,
      courseraLicenseHolders: dedupedCourseraLicenseHolder,
      courseraCompany: factCourseraCompany,
      trainingSummaries: factTrainingSummaries,
      surveySheets: factSurveySheets,
    },
  };

  const content = `export const dataModel = ${JSON.stringify(model, null, 2)};\n`;
  fs.writeFileSync(OUTPUT_FILE, content, "utf8");
  console.log("Model generated:", OUTPUT_FILE);
  console.log("Programs:", dimPrograms.length, "| Companies:", dimCompanies.length);
}

build();

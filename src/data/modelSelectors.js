import { dataModel } from "./modelData";

const MONTH_ORDER = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const UTILIZATION_FOCUS_COMPANY_HINTS = ["دلة البركة", "الرواق"];

function round(value, digits = 1) {
  const p = 10 ** digits;
  return Math.round((value + Number.EPSILON) * p) / p;
}

function safePct(num, den) {
  if (!den) return 0;
  return (num / den) * 100;
}

function sum(rows, key) {
  return rows.reduce((acc, row) => acc + (Number(row[key]) || 0), 0);
}

function fmtCurrency(value) {
  return `SAR ${Math.round(value).toLocaleString("en-US")}`;
}

function avg(values) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function normalizeText(value) {
  return String(value ?? "")
    .replace(/[\u200e\u200f]/g, "")
    .replace(/\u00a0/g, " ")
    .trim();
}

function isUtilizationFocusCompany(companyName) {
  const name = normalizeText(companyName);
  return UTILIZATION_FOCUS_COMPANY_HINTS.some((hint) => name.includes(hint));
}

function hasAssessmentValue(value) {
  return value != null && Number(value) > 0;
}

function dedupeCourseraEmployees(rows) {
  const byKey = new Map();
  for (const row of rows) {
    const key =
      normalizeText(row.email).toLowerCase() ||
      `${normalizeText(row.companyName)}::${normalizeText(row.participantNameAr)}`;
    if (!key || key === "::") continue;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, row);
      continue;
    }
    byKey.set(key, {
      ...prev,
      isActivated: prev.isActivated || row.isActivated,
      totalCoursesTaken: Math.max(prev.totalCoursesTaken || 0, row.totalCoursesTaken || 0),
      coursesCompleted: Math.max(prev.coursesCompleted || 0, row.coursesCompleted || 0),
      certificatesReceived: Math.max(prev.certificatesReceived || 0, row.certificatesReceived || 0),
    });
  }
  return Array.from(byKey.values());
}

export function getFilterOptions() {
  const years = dataModel.metadata.years || [];
  const programs = dataModel.dimensions.programs.map((x) => x.programName);
  const companies = dataModel.dimensions.companies.map((x) => x.companyName);
  return {
    years,
    defaultYear: dataModel.metadata.defaultYear || years[0] || null,
    programs,
    companies,
  };
}

export function getProgramContext(filters) {
  const { selectedYear, selectedPrograms = [] } = filters;
  const sessions = dataModel.facts.trainingSessions.filter((row) => {
    if (selectedYear && row.year !== selectedYear) return false;
    if (selectedPrograms.length && !selectedPrograms.includes(row.programName)) return false;
    return true;
  });

  const programOrder = dataModel.dimensions.programs
    .map((x) => x.programName)
    .filter((name) => sessions.some((s) => s.programName === name));

  return { sessions, programOrder };
}

export function getOverviewData(filters) {
  const { sessions, programOrder } = getProgramContext(filters);
  const totalPrograms = programOrder.length;
  const totalCapacity = sum(sessions, "capacity");
  const totalRegistered = sum(sessions, "nominatedCandidates");
  const totalAttended = sum(sessions, "attendedBothDays");
  const totalNoShow = sum(sessions, "noShow");
  const totalWithdrawn = sum(sessions, "withdrawn");
  const totalInvestment = sessions.reduce((acc, row) => acc + (row.courseCost || 0), 0);
  const capacityUtilization = safePct(totalRegistered, totalCapacity);
  const attendanceRate = safePct(totalAttended, totalRegistered);
  const noShowRate = safePct(totalNoShow, totalRegistered);
  const withdrawalRate = safePct(totalWithdrawn, totalRegistered);
  const avgCostPerParticipant = avg(
    sessions
      .filter((row) => (row.capacity || 0) > 0)
      .map((row) => (row.courseCost || 0) / row.capacity)
  );

  const monthSet = Array.from(new Set(sessions.map((x) => x.month))).sort(
    (a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b)
  );

  const programsDistribution2025 = monthSet.map((month) => ({
    month,
    programs: sessions.filter((x) => x.month === month).length,
  }));

  const programTypesDistribution = ["In-Person", "Remote Live", "Digital"]
    .map((type) => ({ type, value: sessions.filter((x) => x.programType === type).length }))
    .filter((x) => x.value > 0);

  const monthlyAttendanceRateTrend2025 = monthSet.map((month) => {
    const rows = sessions.filter((x) => x.month === month);
    return {
      month,
      value: round(safePct(sum(rows, "attendedBothDays"), sum(rows, "nominatedCandidates")), 1),
    };
  });

  const sessionByProgram = Object.fromEntries(programOrder.map((program) => [program, sessions.find((x) => x.programName === program)]));
  const byProgram = programOrder.map((program) => sessionByProgram[program]).filter(Boolean);

  return {
    heroKpis: [
      { label: "Total Programs", value: String(totalPrograms) },
      { label: "Capacity Utilization", value: `${round(capacityUtilization, 1)}%` },
      { label: "Attendance Rate", value: `${round(attendanceRate, 1)}%` },
      { label: "No Show Rate", value: `${round(noShowRate, 1)}%` },
      { label: "Withdrawal Rate", value: `${round(withdrawalRate, 1)}%` },
    ],
    programsDistribution2025,
    programTypesDistribution,
    monthlyAttendanceRateTrend2025,
    registeredVsCapacityByProgram: byProgram.map((x) => ({
      program: x.programName,
      registered: x.nominatedCandidates,
      capacity: x.capacity,
    })),
    attendanceRateByProgram: byProgram.map((x) => ({
      program: x.programName,
      value: round(safePct(x.attendedBothDays, x.nominatedCandidates), 1),
    })),
    participantDropOffRateByProgram: byProgram.map((x) => ({
      program: x.programName,
      value: round(safePct((x.noShow || 0) + (x.withdrawn || 0), x.registered), 1),
    })),
    totals: {
      totalInvestment,
      costPerParticipant: avgCostPerParticipant,
    },
  };
}

export function getFinancialsData(filters) {
  const { sessions, programOrder } = getProgramContext(filters);
  const byProgram = programOrder.map((program) => sessions.find((x) => x.programName === program)).filter(Boolean);

  const investmentByProgram = byProgram.map((x) => ({
    program: x.programName,
    value: round((x.courseCost || 0) / 1000, 1),
  }));

  const costPerParticipantByProgram = byProgram.map((x) => ({
    program: x.programName,
    value: round((x.courseCost || 0) / (x.capacity || 1), 0),
  }));

  const overbookingRateByProgram = byProgram.map((x) => ({
    program: x.programName,
    value: round(safePct(x.nominatedCandidates, x.capacity), 1),
  }));

  const totalInvestment = sessions.reduce((acc, row) => acc + (row.courseCost || 0), 0);
  const avgCostPerParticipant = avg(
    sessions
      .filter((row) => (row.capacity || 0) > 0)
      .map((row) => (row.courseCost || 0) / row.capacity)
  );

  return {
    heroKpis: [
      { label: "Total Investment", value: fmtCurrency(totalInvestment) },
      {
        label: "Avg Cost per Participant",
        value: fmtCurrency(avgCostPerParticipant),
        note: "Average of (course cost / capacity) across programs",
      },
    ],
    investmentByProgram,
    costPerParticipantByProgram,
    overbookingRateByProgram,
  };
}

export function getFeedbackData(filters) {
  const { selectedYear, selectedPrograms = [] } = filters;
  const assessments = dataModel.facts.assessments.filter((row) => {
    if (selectedYear && row.year && row.year !== selectedYear) return false;
    if (selectedPrograms.length && !selectedPrograms.includes(row.programName)) return false;
    return true;
  });

  const sessions = dataModel.facts.trainingSessions.filter((row) => {
    if (selectedYear && row.year !== selectedYear) return false;
    if (selectedPrograms.length && !selectedPrograms.includes(row.programName)) return false;
    return true;
  });

  const programOrder = dataModel.dimensions.programs
    .map((x) => x.programName)
    .filter((name) => sessions.some((s) => s.programName === name));

  const satisfactionRaw = dataModel.facts.satisfaction.filter((row) =>
    programOrder.includes(row.programName)
  );

  const completed = assessments.filter(
    (x) => hasAssessmentValue(x.preScorePct) && hasAssessmentValue(x.postScorePct)
  ).length;
  const partial = assessments.filter(
    (x) => hasAssessmentValue(x.preScorePct) !== hasAssessmentValue(x.postScorePct)
  ).length;
  const none = assessments.filter(
    (x) => !hasAssessmentValue(x.preScorePct) && !hasAssessmentValue(x.postScorePct)
  ).length;

  const preRows = assessments.filter((x) => x.preScorePct != null);
  const postRows = assessments.filter((x) => x.postScorePct != null);
  const matchedRows = assessments.filter(
    (x) => hasAssessmentValue(x.preScorePct) && hasAssessmentValue(x.postScorePct)
  );
  const avgPre = preRows.length ? sum(preRows, "preScorePct") / preRows.length : 0;
  const avgPost = postRows.length ? sum(postRows, "postScorePct") / postRows.length : 0;
  const matchedPreAvg = matchedRows.length ? sum(matchedRows, "preScorePct") / matchedRows.length : 0;
  const matchedPostAvg = matchedRows.length ? sum(matchedRows, "postScorePct") / matchedRows.length : 0;
  const avgImprovement = matchedPreAvg ? ((matchedPostAvg - matchedPreAvg) / matchedPreAvg) * 100 : 0;

  const programSatisfaction = programOrder.map((program) => {
    const row = satisfactionRaw.find((x) => x.programName === program);
    return { program, value: row ? round(row.avgSatisfactionPct, 1) : 0 };
  });

  const programImprovement = programOrder
    .map((program) => {
      const rows = assessments.filter(
        (x) =>
          x.programName === program &&
          hasAssessmentValue(x.preScorePct) &&
          hasAssessmentValue(x.postScorePct)
      );
      if (!rows.length) return null;
      const pre = sum(rows, "preScorePct") / rows.length;
      const post = sum(rows, "postScorePct") / rows.length;
      return {
        program,
        value: round(pre ? ((post - pre) / pre) * 100 : 0, 1),
      };
    })
    .filter(Boolean);

  const typeMap = {};
  for (const row of sessions) {
    typeMap[row.programName] = row.programType;
  }

  const byType = ["In-Person", "Remote Live", "Digital"]
    .map((type) => {
      const rows = programSatisfaction.filter((x) => typeMap[x.program] === type);
      const value = rows.length ? sum(rows, "value") / rows.length : 0;
      return { type, value: round(value, 1) };
    })
    .filter((x) => x.value > 0);

  const topProgram = programSatisfaction.reduce((best, x) => (x.value > best ? x.value : best), 0);
  const lowestProgram = programSatisfaction
    .filter((x) => x.value > 0)
    .reduce((best, x) => (best === 0 || x.value < best ? x.value : best), 0);
  const overallSatisfaction = programSatisfaction.filter((x) => x.value > 0).length
    ? sum(programSatisfaction, "value") / programSatisfaction.filter((x) => x.value > 0).length
    : 0;

  return {
    topKpis: [
      {
        label: "Assessment Completion %",
        value: `${round(safePct(completed, assessments.length), 1)}%`,
        note: `${completed}/${assessments.length} completed pre + post`,
      },
      { label: "Avg Improvement %", value: `${round(avgImprovement, 1)}%` },
      {
        label: "Avg Pre %",
        value: `${round(avgPre, 1)}%`,
        note: "For participants who completed pre + post",
      },
      {
        label: "Avg Post %",
        value: `${round(avgPost, 1)}%`,
        note: "For participants who completed pre + post",
      },
    ],
    assessmentCompletionBreakdown: [
      { status: "Completed", value: completed },
      { status: "Partial", value: partial },
      { status: "None", value: none },
    ],
    overallAvgPreVsPost: [
      { metric: "Avg Pre %", value: round(avgPre, 1) },
      { metric: "Avg Post %", value: round(avgPost, 1) },
    ],
    middleKpis: [
      { label: "Overall Satisfaction %", value: `${round(overallSatisfaction, 1)}%` },
      { label: "Top Program %", value: `${round(topProgram, 1)}%` },
      { label: "Lowest Program %", value: `${round(lowestProgram, 1)}%` },
    ],
    averageParticipantSatisfactionByProgramType: byType,
    averageParticipantSatisfactionByProgram: programSatisfaction,
    averageImprovementByProgram: programImprovement,
  };
}

export function getDigitalLearningData(filters) {
  const { selectedCompanies = [] } = filters;
  const hasCompany = selectedCompanies.length > 0;

  const companyRows = dataModel.facts.courseraCompany.filter((row) =>
    hasCompany ? selectedCompanies.includes(row.companyName) : true
  );
  const employeeRowsRaw = dataModel.facts.courseraEmployee.filter((row) =>
    hasCompany ? selectedCompanies.includes(row.companyName) : true
  );
  const employeeRows = dedupeCourseraEmployees(employeeRowsRaw);

  const totalLicenses = sum(companyRows, "nominatedLicenses");
  const totalCourseraInvestment = sum(companyRows, "totalCost");
  const learnersWithCompletedCourse = employeeRows.filter((x) => x.coursesCompleted > 0).length;
  const certifiedUsers = employeeRows.filter((x) => x.certificatesReceived > 0).length;
  const completionLearners = employeeRows.filter(
    (x) => x.totalCoursesTaken > 0 && x.coursesCompleted >= x.totalCoursesTaken
  ).length;
  const completedCourseLearnerRate = safePct(learnersWithCompletedCourse, totalLicenses);
  const learnersWithoutCompletedCourse = Math.max(totalLicenses - learnersWithCompletedCourse, 0);
  const learnersWithoutCompletedCourseRate = safePct(learnersWithoutCompletedCourse, totalLicenses);

  const companyTotalLicenses = companyRows
    .map((x) => ({ company: x.companyName, value: x.nominatedLicenses }))
    .sort((a, b) => b.value - a.value);

  const grouped = {};
  for (const row of employeeRows) {
    if (!grouped[row.companyName]) {
      grouped[row.companyName] = { taken: 0, completed: 0, certs: 0, activated: 0 };
    }
    grouped[row.companyName].taken += row.totalCoursesTaken || 0;
    grouped[row.companyName].completed += row.coursesCompleted || 0;
    grouped[row.companyName].certs += row.certificatesReceived || 0;
    grouped[row.companyName].activated += row.isActivated ? 1 : 0;
  }

  const employeeGrouped = {};
  for (const row of employeeRows) {
    if (!employeeGrouped[row.companyName]) {
      employeeGrouped[row.companyName] = {
        coursesCompleted: 0,
      };
    }

    employeeGrouped[row.companyName].coursesCompleted += row.coursesCompleted || 0;
  }

  const coursesCompletedByCompany = Object.entries(employeeGrouped)
    .map(([company, g]) => ({
      company,
      value: g.coursesCompleted,
    }))
    .sort((a, b) => b.value - a.value);

  const certificatesByCompany = Object.entries(grouped)
    .map(([company, g]) => ({ company, value: g.certs }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);

  const unactivatedByCompany = {};
  for (const row of employeeRows) {
    if (!isUtilizationFocusCompany(row.companyName)) continue;
    if (row.isActivated) continue;
    unactivatedByCompany[row.companyName] = (unactivatedByCompany[row.companyName] || 0) + 1;
  }
  const unutilizedLicensesByCompany = Object.entries(unactivatedByCompany)
    .map(([company, value]) => ({ company, value }))
    .sort((a, b) => b.value - a.value);

  return {
    topKpis: [
      { label: "Total Licenses", value: totalLicenses.toLocaleString("en-US") },
      { label: "Total Coursera Investment", value: fmtCurrency(totalCourseraInvestment) },
    ],
    companyTotalLicenses,
    middleKpis: [
      {
        label: "Completed Courses",
        value: `${learnersWithCompletedCourse.toLocaleString("en-US")} / ${totalLicenses.toLocaleString("en-US")}`,
        note: `${round(completedCourseLearnerRate, 1)}% of assigned licenses have a learner with at least one completed course`,
      },
      {
        label: "Certified Users",
        value: certifiedUsers.toLocaleString("en-US"),
        note: "Employees with at least one certificate",
      },
      {
        label: "Completion Learners",
        value: completionLearners.toLocaleString("en-US"),
        note: "Learners who completed all registered courses",
      },
      {
        label: "No Completed Course",
        value: `${learnersWithoutCompletedCourse.toLocaleString("en-US")} / ${totalLicenses.toLocaleString("en-US")}`,
        note: `${round(learnersWithoutCompletedCourseRate, 1)}% of assigned licenses have no completed course`,
      },
    ],
    coursesCompletedByCompany,
    certificatesByCompany,
    unutilizedLicensesByCompany,
  };
}

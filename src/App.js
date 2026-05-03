import { useMemo, useState } from "react";
import "./App.css";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import FilterBar from "./components/FilterBar";
import OverallProgramsPage from "./pages/OverallProgramsPage";
import FinancialsPage from "./pages/FinancialsPage";
import FeedbackAssessmentPage from "./pages/FeedbackAssessmentPage";
import DigitalLearningPage from "./pages/DigitalLearningPage";
import { navigationItems, reportMeta } from "./data/finalReportData";
import { getFilterOptions } from "./data/modelSelectors";

function App() {
  const filterOptions = useMemo(() => getFilterOptions(), []);
  const [activeItem, setActiveItem] = useState("Overview");
  const [selectedYear, setSelectedYear] = useState(filterOptions.defaultYear);
  const [selectedPrograms, setSelectedPrograms] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);

  const pageTitle = useMemo(() => {
    return activeItem;
  }, [activeItem]);

  const toggleProgram = (program) => {
    setSelectedPrograms((current) =>
      current.includes(program) ? current.filter((item) => item !== program) : [...current, program]
    );
  };

  const toggleCompany = (company) => {
    setSelectedCompanies((current) =>
      current.includes(company) ? current.filter((item) => item !== company) : [...current, company]
    );
  };

  const clearPrograms = () => setSelectedPrograms([]);
  const clearCompanies = () => setSelectedCompanies([]);
  const clearAll = () => {
    setSelectedPrograms([]);
    setSelectedCompanies([]);
    setSelectedYear(filterOptions.defaultYear);
  };

  return (
    <div className="dashboard-shell">
      <Sidebar items={navigationItems} activeItem={activeItem} onSelect={setActiveItem} />
      <div className="dashboard-main">
        <Header title={reportMeta.title} subtitle={reportMeta.subtitle} />
        <main className="dashboard-content">
          <section className="content-heading">
            <h2>{pageTitle}</h2>
          </section>

          <FilterBar
            selectedPrograms={selectedPrograms}
            selectedCompanies={selectedCompanies}
            clearPrograms={clearPrograms}
            clearCompanies={clearCompanies}
            clearAll={clearAll}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            yearOptions={filterOptions.years}
          />

          {activeItem === "Overview" ? (
            <OverallProgramsPage
              selectedYear={selectedYear}
              selectedPrograms={selectedPrograms}
              setSelectedPrograms={setSelectedPrograms}
              toggleProgram={toggleProgram}
            />
          ) : null}
          {activeItem === "Financials" ? (
            <FinancialsPage
              selectedYear={selectedYear}
              selectedPrograms={selectedPrograms}
              toggleProgram={toggleProgram}
            />
          ) : null}
          {activeItem === "Feedback & Impact" ? (
            <FeedbackAssessmentPage
              selectedYear={selectedYear}
              selectedPrograms={selectedPrograms}
              setSelectedPrograms={setSelectedPrograms}
              toggleProgram={toggleProgram}
            />
          ) : null}
          {activeItem === "Digital Learning" ? (
            <DigitalLearningPage
              selectedYear={selectedYear}
              selectedCompanies={selectedCompanies}
              toggleCompany={toggleCompany}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

export default App;

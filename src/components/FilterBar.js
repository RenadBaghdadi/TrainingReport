import { displayProgramName } from "../utils/programLabels";

function FilterBar({
  selectedPrograms,
  selectedCompanies,
  clearPrograms,
  clearCompanies,
  clearAll,
  selectedYear,
  setSelectedYear,
  yearOptions,
}) {
  const hasProgramFilters = selectedPrograms.length > 0;
  const hasCompanyFilters = selectedCompanies.length > 0;
  const hasAny = hasProgramFilters || hasCompanyFilters;

  if (!hasAny) return null;

  return (
    <section className="filter-bar card">
      <div className="filter-group">
        {hasProgramFilters ? <p className="filter-label">Program Filter:</p> : null}
        {selectedPrograms.map((program) => (
          <span className="filter-chip" key={program}>
            {displayProgramName(program)}
          </span>
        ))}
        {hasProgramFilters ? (
          <button className="filter-action" type="button" onClick={clearPrograms}>
            Clear Programs
          </button>
        ) : null}
      </div>

      <div className="filter-group">
        {hasCompanyFilters ? <p className="filter-label">Company Filter:</p> : null}
        {selectedCompanies.map((company) => (
          <span className="filter-chip" key={company}>
            {company}
          </span>
        ))}
        {hasCompanyFilters ? (
          <button className="filter-action" type="button" onClick={clearCompanies}>
            Clear Companies
          </button>
        ) : null}
      </div>

      <button className="filter-action filter-action-strong" type="button" onClick={clearAll}>
        Reset All Filters
      </button>

      <div className="filter-year">
        <label htmlFor="year-filter">Year</label>
        <select id="year-filter" value={selectedYear || ""} onChange={(e) => setSelectedYear(Number(e.target.value))}>
          {yearOptions.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

export default FilterBar;

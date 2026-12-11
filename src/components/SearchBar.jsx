function SearchBar({
  searchQuery,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  yearFilter,
  onYearChange,
  onResetFilters,
  resultCount,
}) {
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    departmentFilter !== "ALL" ||
    yearFilter !== "ALL";

  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <input
          type="text"
          placeholder="Search by name, roll number, or email..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="clear-search"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <select
        value={departmentFilter}
        onChange={(e) => onDepartmentChange(e.target.value)}
        aria-label="Filter by department"
      >
        <option value="ALL">All Departments</option>
        <option value="AI & DS">AI &amp; DS</option>
        <option value="CSE">CSE</option>
        <option value="IT">IT</option>
        <option value="ECE">ECE</option>
        <option value="EEE">EEE</option>
        <option value="MECH">MECH</option>
      </select>

      <select
        value={yearFilter}
        onChange={(e) => onYearChange(e.target.value)}
        aria-label="Filter by year"
      >
        <option value="ALL">All Years</option>
        <option value="1st Year">1st Year</option>
        <option value="2nd Year">2nd Year</option>
        <option value="3rd Year">3rd Year</option>
        <option value="4th Year">4th Year</option>
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          className="btn-reset-filter"
          onClick={onResetFilters}
        >
          Reset
        </button>
      )}

      <span className="result-badge">
        Showing {resultCount} {resultCount === 1 ? "student" : "students"}
      </span>
    </div>
  );
}

export default SearchBar;

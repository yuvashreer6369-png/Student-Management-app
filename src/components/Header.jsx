function Header({ totalStudents, departmentCount }) {
  return (
    <header className="app-header">
      <div className="header-content">
        <div>
          <span className="badge">Academic Portal</span>
          <h1>Student Registration &amp; Management</h1>
          <p>Register, search, update, and manage student records in real time.</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-number">{totalStudents}</span>
            <span className="stat-label">Total Students</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{departmentCount}</span>
            <span className="stat-label">Departments</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;

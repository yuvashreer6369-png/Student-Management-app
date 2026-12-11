function StudentList({
  students,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
  editingId,
  sortConfig,
  onSortChange,
}) {
  if (students.length === 0) {
    return (
      <div className="empty-state">
        <h3>No student records found</h3>
        <p>Register a new student using the form or adjust your search/filter options.</p>
      </div>
    );
  }

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return " ↕";
    return sortConfig.direction === "asc" ? " ↑" : " ↓";
  };

  return (
    <div className="table-responsive">
      <table className="student-table">
        <thead>
          <tr>
            <th>
              <button
                type="button"
                className="sort-btn"
                onClick={() => onSortChange("rollNo")}
              >
                Roll No{getSortIndicator("rollNo")}
              </button>
            </th>
            <th>
              <button
                type="button"
                className="sort-btn"
                onClick={() => onSortChange("fullName")}
              >
                Full Name{getSortIndicator("fullName")}
              </button>
            </th>
            <th>Department</th>
            <th>
              <button
                type="button"
                className="sort-btn"
                onClick={() => onSortChange("year")}
              >
                Year{getSortIndicator("year")}
              </button>
            </th>
            <th>Contact</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr
              key={student.id}
              className={editingId === student.id ? "editing-row" : ""}
            >
              <td>
                <span className="roll-pill">{student.rollNo}</span>
              </td>
              <td>
                <button
                  type="button"
                  className="student-name-btn"
                  onClick={() => onViewStudent(student)}
                  title="View student profile"
                >
                  {student.fullName}
                </button>
              </td>
              <td>
                <span className="dept-tag">{student.department}</span>
              </td>
              <td>{student.year}</td>
              <td>
                <div className="contact-cell">
                  <span>{student.email}</span>
                  <small>{student.phone}</small>
                </div>
              </td>
              <td>
                <div className="action-buttons">
                  <button
                    type="button"
                    className="btn-action btn-view"
                    onClick={() => onViewStudent(student)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="btn-action btn-edit"
                    onClick={() => onEditStudent(student)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-action btn-delete"
                    onClick={() => onDeleteStudent(student.id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentList;

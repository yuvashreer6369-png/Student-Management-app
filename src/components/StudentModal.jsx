function StudentModal({ student, onClose, onEdit, onDelete }) {
  if (!student) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="roll-pill">{student.rollNo}</span>
            <h3>{student.fullName}</h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-row">
            <span>Department</span>
            <strong>{student.department}</strong>
          </div>
          <div className="detail-row">
            <span>Academic Year</span>
            <strong>{student.year}</strong>
          </div>
          <div className="detail-row">
            <span>Email Address</span>
            <strong>{student.email}</strong>
          </div>
          <div className="detail-row">
            <span>Phone Number</span>
            <strong>{student.phone}</strong>
          </div>
          {student.registeredAt && (
            <div className="detail-row">
              <span>Registered On</span>
              <strong>{student.registeredAt}</strong>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-action btn-edit"
            onClick={() => {
              onEdit(student);
              onClose();
            }}
          >
            Edit Record
          </button>
          <button
            type="button"
            className="btn-action btn-delete"
            onClick={() => {
              onDelete(student.id);
              onClose();
            }}
          >
            Delete
          </button>
          <button
            type="button"
            className="btn-action btn-close-secondary"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentModal;

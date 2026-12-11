import { useState, useEffect } from "react";

const INITIAL_FORM = {
  rollNo: "",
  fullName: "",
  email: "",
  phone: "",
  department: "",
  year: "",
};

function StudentForm({ onSaveStudent, editingStudent, onCancelEdit, existingStudents }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setFormData(editingStudent);
      setErrors({});
    } else {
      setFormData(INITIAL_FORM);
      setErrors({});
    }
  }, [editingStudent]);

  const validate = () => {
    const newErrors = {};
    const trimmedRoll = formData.rollNo.trim();
    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedRoll) {
      newErrors.rollNo = "Roll number is required.";
    } else {
      const duplicate = existingStudents.some(
        (s) =>
          s.rollNo.toLowerCase() === trimmedRoll.toLowerCase() &&
          s.id !== editingStudent?.id
      );
      if (duplicate) {
        newErrors.rollNo = "This roll number is already registered.";
      }
    }

    if (!trimmedName || trimmedName.length < 3) {
      newErrors.fullName = "Enter a valid full name (at least 3 characters).";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      newErrors.email = "Enter a valid email address.";
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!trimmedPhone || !phoneRegex.test(trimmedPhone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number.";
    }

    if (!formData.department) {
      newErrors.department = "Please select a department.";
    }

    if (!formData.year) {
      newErrors.year = "Please select an academic year.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSaveStudent({
      ...formData,
      rollNo: formData.rollNo.trim().toUpperCase(),
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
    });

    if (!editingStudent) {
      setFormData(INITIAL_FORM);
    }
  };

  return (
    <section className="card form-card">
      <h2>{editingStudent ? "Edit Student Details" : "Register New Student"}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="rollNo">Roll Number *</label>
          <input
            id="rollNo"
            name="rollNo"
            type="text"
            placeholder="e.g., 22AI104"
            value={formData.rollNo}
            onChange={handleChange}
          />
          {errors.rollNo && <span className="error-text">{errors.rollNo}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="fullName">Full Name *</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="e.g., Yuvashree R"
            value={formData.fullName}
            onChange={handleChange}
          />
          {errors.fullName && <span className="error-text">{errors.fullName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address *</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="e.g., student@college.edu"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            maxLength="10"
            placeholder="10-digit mobile number"
            value={formData.phone}
            onChange={handleChange}
          />
          {errors.phone && <span className="error-text">{errors.phone}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="department">Department *</label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
            >
              <option value="">Select Dept</option>
              <option value="AI & DS">AI &amp; DS</option>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
            </select>
            {errors.department && (
              <span className="error-text">{errors.department}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="year">Year *</label>
            <select
              id="year"
              name="year"
              value={formData.year}
              onChange={handleChange}
            >
              <option value="">Select Year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
            {errors.year && <span className="error-text">{errors.year}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingStudent ? "Update Student" : "Register Student"}
          </button>
          {editingStudent && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default StudentForm;

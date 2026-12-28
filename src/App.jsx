import { useState, useEffect, useCallback } from "react";
import Header from "./components/Header";
import StudentForm from "./components/StudentForm";
import SearchBar from "./components/SearchBar";
import StudentList from "./components/StudentList";
import StudentModal from "./components/StudentModal";
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from "./api/studentsApi";
import "./App.css";

const DEPARTMENTS = ["AI & DS", "CSE", "IT", "ECE", "EEE", "MECH"];

const formatDateTime = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return `${year}-${month}-${day} ${time}`;
};

const parseYearValue = (value) => {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.trunc(value);
  }
  const match = String(value ?? "").match(/\d+/);
  if (!match) return "";
  const num = Number(match[0]);
  return Number.isFinite(num) && num > 0 ? Math.trunc(num) : "";
};

const normalizeStudent = (raw) => ({
  id: raw.id,
  rollNo: raw.rollNo ?? raw.roll_no ?? "",
  fullName: raw.fullName ?? raw.name ?? "",
  email: raw.email ?? "",
  phone: raw.phone ?? "",
  department: raw.department ?? "",
  year: raw.year ?? "",
  registeredAt: raw.registeredAt ?? raw.registered_at ?? raw.created_at ?? "",
});

const toApiPayload = (studentData) => ({
  name: String(studentData.fullName ?? studentData.name ?? "").trim(),
  email: String(studentData.email ?? "").trim(),
  department: String(studentData.department ?? "").trim(),
  year: parseYearValue(studentData.year),
  ...(studentData.rollNo ? { roll_no: String(studentData.rollNo).trim() } : {}),
  ...(studentData.phone ? { phone: String(studentData.phone).trim() } : {}),
});

function App() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [sortConfig, setSortConfig] = useState({
    key: "rollNo",
    direction: "asc",
  });
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  }, []);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const data = await getStudents();
      const list = Array.isArray(data) ? data : data.students || data.data || [];
      setStudents(list.map(normalizeStudent));
    } catch (err) {
      setErrorMessage(err.message || "Could not load students from API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleSaveStudent = async (studentData) => {
    const payload = toApiPayload(studentData);
    if (!payload.name || !payload.email || !payload.department || !payload.year) {
      const msg = "Please enter valid name, email, department, and year (1-4).";
      setErrorMessage(msg);
      showToast(msg);
      return;
    }

    try {
      setErrorMessage("");
      if (editingStudent) {
        const updated = await updateStudent(editingStudent.id, payload);
        const normalized = normalizeStudent({
          ...studentData,
          ...updated,
          id: updated?.id ?? editingStudent.id,
        });
        setStudents((prev) =>
          prev.map((s) => (s.id === editingStudent.id ? normalized : s))
        );
        setEditingStudent(null);
        showToast("Student record updated in database!");
      } else {
        const created = await createStudent(payload);
        const normalized = normalizeStudent({
          ...studentData,
          ...created,
          id: created?.id ?? created?.insertId ?? Date.now(),
        });
        setStudents((prev) => [normalized, ...prev]);
        showToast("Student registered in database!");
      }
      await fetchStudents();
    } catch (err) {
      const message = err.message || "Failed to save student record.";
      setErrorMessage(message);
      showToast(message);
    }
  };

  const handleDeleteStudent = async (id) => {
    const target = students.find((s) => s.id === id);
    if (!window.confirm(`Remove ${target?.fullName || "this student"} from records?`)) {
      return;
    }

    try {
      setErrorMessage("");
      await deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      if (editingStudent?.id === id) {
        setEditingStudent(null);
      }
      if (viewingStudent?.id === id) {
        setViewingStudent(null);
      }
      showToast("Student record deleted from database.");
    } catch (err) {
      const message = err.message || "Failed to delete student record.";
      setErrorMessage(message);
      showToast(message);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setDepartmentFilter("ALL");
    setYearFilter("ALL");
  };

  const handleSortChange = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const filteredAndSortedStudents = students
    .filter((student) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        String(student.fullName).toLowerCase().includes(query) ||
        String(student.rollNo).toLowerCase().includes(query) ||
        String(student.email).toLowerCase().includes(query);

      const matchesDept =
        departmentFilter === "ALL" || student.department === departmentFilter;

      const matchesYear =
        yearFilter === "ALL" || String(student.year) === String(yearFilter);

      return matchesSearch && matchesDept && matchesYear;
    })
    .sort((a, b) => {
      const valA = String(a[sortConfig.key] || "").toLowerCase();
      const valB = String(b[sortConfig.key] || "").toLowerCase();
      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  const handleExportCSV = () => {
    if (filteredAndSortedStudents.length === 0) {
      showToast("No student records to export.");
      return;
    }

    const headers = [
      "Roll No",
      "Full Name",
      "Email",
      "Phone",
      "Department",
      "Year",
      "Registered On",
    ];

    const rows = filteredAndSortedStudents.map((s) => [
      s.rollNo,
      s.fullName,
      s.email,
      s.phone,
      s.department,
      s.year,
      s.registeredAt || formatDateTime(),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "students_directory.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Exported student records with date & time to CSV!");
  };

  const uniqueDepartments = new Set(
    students.map((s) => s.department).filter(Boolean)
  ).size;

  const departmentCounts = DEPARTMENTS.reduce((acc, dept) => {
    acc[dept] = students.filter((s) => s.department === dept).length;
    return acc;
  }, {});

  return (
    <div className="app-wrapper">
      <Header
        totalStudents={students.length}
        departmentCount={uniqueDepartments}
      />

      {toastMessage && <div className="toast-banner">{toastMessage}</div>}
      {errorMessage && (
        <div className="toast-banner" role="alert">
          {errorMessage}{" "}
          <button type="button" onClick={fetchStudents}>
            Retry
          </button>
        </div>
      )}

      <main className="main-grid">
        <StudentForm
          onSaveStudent={handleSaveStudent}
          editingStudent={editingStudent}
          onCancelEdit={() => setEditingStudent(null)}
          existingStudents={students}
        />

        <div className="right-column">
          <section className="card stats-overview-card">
            <div className="overview-header">
              <h3>Students in Each Department</h3>
            </div>

            <div className="dept-breakdown">
              {DEPARTMENTS.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  className={`dept-chip ${departmentFilter === dept ? "active" : ""}`}
                  onClick={() =>
                    setDepartmentFilter((prev) => (prev === dept ? "ALL" : dept))
                  }
                  title={`Filter by ${dept}`}
                >
                  <span>{dept}</span>
                  <strong>{departmentCounts[dept]}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="card directory-card">
            <div className="directory-header">
              <h2>Registered Students</h2>
              <div className="directory-actions">
                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={fetchStudents}
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Refresh"}
                </button>
                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={handleExportCSV}
                >
                  Export CSV
                </button>
              </div>
            </div>

            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              departmentFilter={departmentFilter}
              onDepartmentChange={setDepartmentFilter}
              yearFilter={yearFilter}
              onYearChange={setYearFilter}
              onResetFilters={handleResetFilters}
              resultCount={filteredAndSortedStudents.length}
            />

            {isLoading && students.length === 0 ? (
              <p>Loading students from database...</p>
            ) : (
              <StudentList
                students={filteredAndSortedStudents}
                onViewStudent={(student) => setViewingStudent(student)}
                onEditStudent={(student) => setEditingStudent(student)}
                onDeleteStudent={handleDeleteStudent}
                editingId={editingStudent?.id}
                sortConfig={sortConfig}
                onSortChange={handleSortChange}
              />
            )}
          </section>
        </div>
      </main>

      <StudentModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={(student) => setEditingStudent(student)}
        onDelete={handleDeleteStudent}
      />
    </div>
  );
}

export default App;

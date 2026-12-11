import { useState, useEffect } from "react";
import Header from "./components/Header";
import StudentForm from "./components/StudentForm";
import SearchBar from "./components/SearchBar";
import StudentList from "./components/StudentList";
import StudentModal from "./components/StudentModal";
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

function App() {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem("codomax_students");
    return saved ? JSON.parse(saved) : [];
  });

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

  useEffect(() => {
    localStorage.setItem("codomax_students", JSON.stringify(students));
  }, [students]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleSaveStudent = (studentData) => {
    const timestamp = formatDateTime();

    if (editingStudent) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editingStudent.id
            ? {
                ...studentData,
                id: editingStudent.id,
                registeredAt: s.registeredAt || timestamp,
              }
            : s
        )
      );
      setEditingStudent(null);
      showToast("Student record updated successfully!");
    } else {
      const newStudent = {
        ...studentData,
        id: Date.now(),
        registeredAt: timestamp,
      };
      setStudents((prev) => [newStudent, ...prev]);
      showToast("Student registered successfully!");
    }
  };

  const handleDeleteStudent = (id) => {
    const target = students.find((s) => s.id === id);
    if (window.confirm(`Remove ${target?.fullName || "this student"} from records?`)) {
      setStudents((prev) => prev.filter((s) => s.id !== id));
      if (editingStudent?.id === id) {
        setEditingStudent(null);
      }
      showToast("Student record deleted.");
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

  const filteredAndSortedStudents = students
    .filter((student) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        student.fullName.toLowerCase().includes(query) ||
        student.rollNo.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query);

      const matchesDept =
        departmentFilter === "ALL" || student.department === departmentFilter;

      const matchesYear =
        yearFilter === "ALL" || student.year === yearFilter;

      return matchesSearch && matchesDept && matchesYear;
    })
    .sort((a, b) => {
      const valA = String(a[sortConfig.key] || "").toLowerCase();
      const valB = String(b[sortConfig.key] || "").toLowerCase();
      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  const uniqueDepartments = new Set(students.map((s) => s.department)).size;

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

            <StudentList
              students={filteredAndSortedStudents}
              onViewStudent={(student) => setViewingStudent(student)}
              onEditStudent={(student) => setEditingStudent(student)}
              onDeleteStudent={handleDeleteStudent}
              editingId={editingStudent?.id}
              sortConfig={sortConfig}
              onSortChange={handleSortChange}
            />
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

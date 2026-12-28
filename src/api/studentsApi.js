const RAW_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const STUDENTS_URL = RAW_BASE.endsWith("/api/students")
  ? RAW_BASE
  : `${RAW_BASE}/api/students`;

function parseValidYear(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.trunc(value);
  }
  const raw = String(value ?? "").trim();
  const match = raw.match(/\d+/);
  if (!match) return null;
  const num = Number(match[0]);
  return Number.isFinite(num) && num > 0 ? Math.trunc(num) : null;
}

function toBackendPayload(student = {}) {
  const validYear = parseValidYear(student.year);
  const payload = {
    name: String(student.name ?? student.fullName ?? "").trim(),
    email: String(student.email ?? "").trim(),
    department: String(student.department ?? "").trim(),
    year: validYear,
  };

  const rollNo = String(student.roll_no ?? student.rollNo ?? "").trim();
  const phone = String(student.phone ?? "").trim();

  if (rollNo) payload.roll_no = rollNo;
  if (phone) payload.phone = phone;

  return payload;
}

async function parseResponse(res, fallbackMessage) {
  const text = await res.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    throw new Error(data?.message || fallbackMessage);
  }

  return data ?? {};
}

export async function getStudents() {
  const res = await fetch(STUDENTS_URL);
  return parseResponse(res, "Failed to fetch students");
}

export async function createStudent(student) {
  const res = await fetch(STUDENTS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toBackendPayload(student)),
  });
  return parseResponse(res, "Failed to add student");
}

export async function updateStudent(id, student) {
  const res = await fetch(`${STUDENTS_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toBackendPayload(student)),
  });
  return parseResponse(res, "Failed to update student");
}

export async function deleteStudent(id) {
  const res = await fetch(`${STUDENTS_URL}/${id}`, {
    method: "DELETE",
  });
  return parseResponse(res, "Failed to delete student");
}

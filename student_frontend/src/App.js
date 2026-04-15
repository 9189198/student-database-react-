import React, { useState, useEffect } from "react";
import "./App.css";
const API = "http://localhost:5000/students";

function toUpperCaseText(text) { return text.toUpperCase(); }
function toCamelCase(text) {
  return text.toLowerCase().split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ idno: "", lastname: "", firstname: "", course: "", level: "" });

  // Fetch on load
  useEffect(() => { fetchStudents(); }, []);

  async function fetchStudents() {
    const res = await fetch(API);
    const data = await res.json();
    setStudents(data);
  }

  function openModal() {
    setForm({ idno: "", lastname: "", firstname: "", course: "", level: "" });
    setEditingId(null);
    setError("");
    setModalVisible(true);
  }

  function openEdit(student) {
    setForm({
      idno: student.idno,
      lastname: student.lastname,
      firstname: student.firstname,
      course: student.course,
      level: student.level || ""
    });
    setEditingId(student.id);
    setError("");
    setModalVisible(true);
  }

  function closeModal() { setModalVisible(false); }

  function handleChange(field, value) {
    if (field === "course") value = toUpperCaseText(value);
    if (field === "lastname" || field === "firstname") value = toCamelCase(value);
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function submitStudent() {
    if (!form.idno || !form.lastname || !form.firstname) {
      setError("Please fill in ID No., Last Name, and First Name.");
      return;
    }

    if (editingId !== null) {
      await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
    } else {
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
    }

    closeModal();
    fetchStudents();
  }

  async function handleDelete(id) {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    fetchStudents();
  }

  return (
    <div className="wrapper">
      {/* Header */}
      <div className="header">
        <div className="headerTitle">SCHOOL V1.0</div>
        <button className="addBtn" onClick={openModal}>+</button>
      </div>

      <div className="sectionLabel">STUDENTS</div>

      {/* Card with table */}
      <div className="card">
        <div className="tableWrapper">
          <table className="table">
            <thead className="theadRow">
              <tr>
                <th className="th" style={{ width: 40, textAlign: "center" }}>#</th>
                <th className="th">ID No</th>
                <th className="th">Last Name</th>
                <th className="th">First Name</th>
                <th className="th">Course</th>
                <th className="th" style={{ textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: 24, color: "#aaa", fontSize: 13 }}>
                    No students yet. Click + to add students.
                  </td>
                </tr>
              ) : (
                students.map((s, index) => (
                  <tr key={s.id} className="tbodyRow">
                    <td style={{ textAlign: "center", color: "#888", fontSize: 13 }}>{index + 1}</td>
                    <td>{s.idno}</td>
                    <td>{s.lastname}</td>
                    <td>{s.firstname}</td>
                    <td><span className="pill">{s.course}</span></td>
                    <td style={{ textAlign: "center" }}>
                      <div className="actionGroup">
                        <button className="btnUpdate" onClick={() => openEdit(s)}>✎</button>
                        <button className="btnDelete" onClick={() => handleDelete(s.id)}>✕</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="tableFooter">
          Showing {students.length} student{students.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Modal */}
      {modalVisible && (
        <div className="overlay" id="modal">
          <div className="modal">
            <div className="modalHeader">
              <div className="modalTitle">{editingId !== null ? "Edit Student" : "Add Student"}</div>
              <button className="closeBtn" onClick={closeModal}>×</button>
            </div>
            <div className="modalBody">
              {error && <p style={{ color: "#ef4444", fontSize: 12, marginBottom: 8 }}>{error}</p>}
              {[
                { id: "idno", label: "ID No" },
                { id: "lastname", label: "Last Name" },
                { id: "firstname", label: "First Name" },
                { id: "course", label: "Course" },
                { id: "level", label: "Level" }
              ].map(({ id, label }) => (
                <div className="formGroup" key={id}>
                  <label className="label">{label}</label>
                  <input
                    type="text"
                    className="input"
                    value={form[id]}
                    onChange={e => handleChange(id, e.target.value)}
                  />
                </div>
              ))}
            </div>
            <div className="modalFooter">
              <button className="cancelBtn" onClick={closeModal}>Cancel</button>
              <button className="submitBtn" onClick={submitStudent}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
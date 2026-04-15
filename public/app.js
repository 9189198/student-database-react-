const tableBody = document.getElementById("tableBody");
const tableFooter = document.getElementById("tableFooter");


function toUpperCaseText(text) {
  return text.toUpperCase();
}

function toCamelCase(text) {
  return text
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function openModal() {
  document.getElementById("modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
  document.getElementById("level").value = "";
  document.getElementById("firstname").value = "";
  document.getElementById("lastname").value = "";
  document.getElementById("idno").value = "";
  document.getElementById("course").value = "";
}

async function fetchStudents() {
  const res = await fetch("http://localhost:5000/students");
  const students = await res.json();

  // Clear table
  tableBody.innerHTML = "";

  if (students.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:24px; color:#aaa; font-size:13px">
          No students yet. Click + to add students.
        </td>
      </tr>
    `;
  } else {
    students.forEach((s, index) => {
      const tr = document.createElement("tr");
      tr.classList.add("tbodyRow");

      tr.innerHTML = `
        <td style="text-align:center; color:#888; font-size:13px">${index + 1}</td>
        <td>${s.idno}</td>
        <td>${s.lastname}</td>
        <td>${s.firstname}</td>
        <td><span class="pill">${s.course}</span></td>
        <td style="text-align:center">
          <div class="actionGroup">
            <button class="btnUpdate" onclick='openEdit(${JSON.stringify(s)})'>✎</button>
            <button class="btnDelete" onclick='handleDelete(${s.id})'>✕</button>
          </div>
        </td>
      `;

      tableBody.appendChild(tr);
    });
  }

  tableFooter.textContent = `Showing ${students.length} student${students.length !== 1 ? "s" : ""}`;
}

//add stduent
async function submitStudent() {
  const student = {
    idno: document.getElementById("idno").value,
    lastname: toCamelCase(document.getElementById("lastname").value),
    firstname: toCamelCase(document.getElementById("firstname").value),
    course: toUpperCaseText(document.getElementById("course").value),
    level: document.getElementById("level").value
  };

  if (editingId) {
    await fetch(`http://localhost:5000/students/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
    editingId = null;
  } else {
    await fetch("http://localhost:5000/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
  }

  closeModal();
  fetchStudents();
}

//delete
async function handleDelete(id) {
  await fetch(`http://localhost:5000/students/${id}`, {
    method: "DELETE"
  });

  fetchStudents();
}

let editingId = null;
//edit 
function openEdit(student) {
  editingId = student.id;

  document.getElementById("idno").value = student.idno;
  document.getElementById("lastname").value = student.lastname;
  document.getElementById("firstname").value = student.firstname;
  document.getElementById("course").value = student.course;
  document.getElementById("level").value = student.level || "";

  document.getElementById("modalTitle").textContent = "Edit Student";
  document.getElementById("modal").style.display = "flex";
}

//kuhaon ang data
fetchStudents();

/*document.getElementById("course").addEventListener("input", (e) => {
  e.target.value = e.target.value.toUpperCase();
});

document.getElementById("lastname").addEventListener("input", (e) => {
  e.target.value = toCamelCase(e.target.value);
});

document.getElementById("firstname").addEventListener("input", (e) => {
  e.target.value = toCamelCase(e.target.value);
});*/
const API = "http://localhost:8080/api/students";
let editingId = null;
let allStudents = [];

async function loadStudents() {
  const res = await fetch(API);
  const data = await res.json();
  showStudents(data);
}

function showStudents(data) {
  allStudents = data;
  const table = document.getElementById("studentTable");
  table.innerHTML = "";
  document.getElementById("count").innerText = data.length;
  document.getElementById("showing").innerText = `Showing ${data.length} records`;

  let totalMarks = 0;
  data.forEach(s => {
    totalMarks += Number(s.marks);
    const initials = s.name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
    table.innerHTML += `
      <tr>
        <td><span class="id">${s.id}</span></td>
        <td><span class="avatar">${initials}</span>${s.name}</td>
        <td>${s.email}</td>
        <td><span class="course">${s.course}</span></td>
        <td><b>${s.marks}</b><div class="bar"><div style="width:${s.marks}%"></div></div></td>
        <td>
          <button class="edit" onclick="editStudent(${s.id})">✏️</button>
          <button class="delete" onclick="deleteStudent(${s.id})">🗑️</button>
        </td>
      </tr>`;
  });

  const avg = data.length ? (totalMarks / data.length).toFixed(1) : 0;
  document.getElementById("total").innerText = `Total students: ${data.length} • Average marks: ${avg}`;
}

function editStudent(id) {
  const s = allStudents.find(st => st.id === id);
  document.getElementById("name").value = s.name;
  document.getElementById("email").value = s.email;
  document.getElementById("course").value = s.course;
  document.getElementById("marks").value = s.marks;
  editingId = id;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("studentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const student = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    course: document.getElementById("course").value,
    marks: document.getElementById("marks").value
  };

  if (editingId) {
    await fetch(`${API}/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
    editingId = null;
  } else {
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
  }

  e.target.reset();
  loadStudents();
});

async function searchStudent() {
  const name = document.getElementById("searchName").value;
  const res = await fetch(`${API}/search?name=${name}`);
  const data = await res.json();
  showStudents(data);
}

async function deleteStudent(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadStudents();
}

loadStudents();
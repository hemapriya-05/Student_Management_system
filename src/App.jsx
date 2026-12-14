import React, { useEffect, useMemo,
useState } from "react";

const starterStudents = [
  { id: 1, name: "Reena", email: "arun@example.com", course: "B.Tech AI&DS", year: "2nd Year" },
  { id: 2, name: "Anu", email: "priya@example.com", course: "B.Sc Computer Science", year: "1st Year" },
  { id: 3, name: "Arun Kumar", email: "kavin@example.com", course: "BCA", year: "3rd Year" }
];

const STORAGE_KEY = "student-management-records";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : starterStudents;
    } catch {
      return starterStudents;
    }
  });
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", email: "", course: "", year: "1st Year" });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const term = search.toLowerCase().trim();
    return students.filter((student) =>
      [student.name, student.email, student.course, student.year]
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [students, search]);

  function resetForm() {
    setForm({ name: "", email: "", course: "", year: "1st Year" });
    setEditingId(null);
  }

  function saveStudent(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.course.trim()) {
      alert("Please fill in name, email and course.");
      return;
    }

    if (editingId !== null) {
      setStudents((current) => current.map((student) =>
        student.id === editingId ? { ...student, ...form } : student
      ));
    } else {
      setStudents((current) => [...current, { id: Date.now(), ...form }]);
    }
    resetForm();
  }

  function editStudent(student) {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      year: student.year
    });
    setEditingId(student.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteStudent(id) {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents((current) => current.filter((student) => student.id !== id));
      if (editingId === id) resetForm();
    }
  }

  if (!loggedIn) {
    return (
      <main className="login-page">
        <section className="login-card">
          <div className="brand-mark">S</div>
          <p className="eyebrow">STUDENT PORTAL</p>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to manage student records.</p>
          <form onSubmit={(event) => { event.preventDefault(); setLoggedIn(true); }}>
            <label>Email</label>
            <input type="email" defaultValue="student@demo.com" required />
            <label>Password</label>
            <input type="password" defaultValue="learn123" required />
            <button className="primary full" type="submit">Sign in</button>
          </form>
          <p className="hint">Demo: student@demo.com / learn123</p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark small">S</span><span>Student<span className="brand-light">Desk</span></span></div>
        <button className="quiet-button" onClick={() => setLoggedIn(false)}>Log out</button>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Student dashboard</h1>
          <p className="muted">Manage your student information in one place.</p>
        </div>
        <div className="date-pill">CRUD Learning Project</div>
      </section>

      <section className="stats">
        <article className="stat-card"><span>Total students</span><strong>{students.length}</strong><small>All records</small></article>
        <article className="stat-card"><span>Courses</span><strong>{new Set(students.map((s) => s.course)).size}</strong><small>Unique courses</small></article>
        <article className="stat-card"><span>Search results</span><strong>{filteredStudents.length}</strong><small>Matching records</small></article>
      </section>

      <section className="content-grid">
        <article className="panel form-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">STUDENT DETAILS</p><h2>{editingId ? "Edit student" : "Add a student"}</h2></div>
          </div>
          <form onSubmit={saveStudent} className="student-form">
            <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter student name" /></label>
            <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" /></label>
            <label>Course<input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="Enter course" /></label>
            <label>Year
              <select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
              </select>
            </label>
            <div className="form-actions">
              <button className="primary" type="submit">{editingId ? "Update student" : "Add student"}</button>
              {editingId && <button className="secondary" type="button" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </article>

        <article className="panel list-panel">
          <div className="panel-heading list-heading">
            <div><p className="eyebrow">DIRECTORY</p><h2>Student records</h2></div>
            <input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." />
          </div>
          {filteredStudents.length === 0 ? (
            <div className="empty-state">No students found. Try another search or add a student.</div>
          ) : (
            <div className="table-wrap"><table>
              <thead><tr><th>Student</th><th>Course</th><th>Year</th><th>Actions</th></tr></thead>
              <tbody>{filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td><strong>{student.name}</strong><small>{student.email}</small></td>
                  <td>{student.course}</td><td>{student.year}</td>
                  <td><div className="actions"><button className="edit" onClick={() => editStudent(student)}>Edit</button><button className="delete" onClick={() => deleteStudent(student.id)}>Delete</button></div></td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </article>
      </section>
      <footer>StudentDesk · Beginner CRUD project · Data is saved in this browser</footer>
    </main>
  );
}

export default App;
// src/App.js
import React, { useEffect, useState } from "react";
import "./App.css";

const API_BASE = "https://student-record-api-plzp.onrender.com/api";

function App() {
  // auth token
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  // UI state: "login" | "register" | "dashboard"
  const [view, setView] = useState(token ? "dashboard" : "login");

  // auth forms
  const [registerData, setRegisterData] = useState({ name: "", email: "", password: "" });
  const [loginData, setLoginData] = useState({ email: "", password: "" });

  // students
  const [students, setStudents] = useState([]);
  const [studentForm, setStudentForm] = useState({ name: "", email: "", age: "", course: "" });
  const [editingId, setEditingId] = useState(null);

  // UI helpers
  const [loading, setLoading] = useState(false);

  // helpers to update controlled form objects
  const onChange = (e, setter) => setter(prev => ({ ...prev, [e.target.name]: e.target.value }));

  // Save token to state + localStorage
  const saveToken = (t) => {
    if (t) {
      localStorage.setItem("token", t);
      setToken(t);
      setView("dashboard");
    } else {
      localStorage.removeItem("token");
      setToken("");
      setView("login");
    }
  };

  // REGISTER
  const handleRegister = async (e) => {
    e && e.preventDefault();
    setLoading(true);
    try {
      // backend expects { name, email, password }
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data));
      // backend returns { message, token } on success — but some flows expect login separately
      if (data.token) {
        // you can auto-login by saving token
        saveToken(data.token);
        alert("Registered & logged in successfully.");
      } else {
        alert(data.message || "Registered successfully. Please login.");
        setView("login");
      }
    } catch (err) {
      alert("Register error: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // LOGIN
  const handleLogin = async (e) => {
    e && e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data));
      if (!data.token) throw new Error("No token returned");
      saveToken(data.token);
      alert("Login successful");
    } catch (err) {
      alert("Login error: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    saveToken(null);
    setStudents([]);
    setStudentForm({ name: "", email: "", age: "", course: "" });
    setEditingId(null);
  };

  // FETCH STUDENTS
  const fetchStudents = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data));
      // backend returns { students: [...] }
      setStudents(Array.isArray(data) ? data : data.students || []);
    } catch (err) {
      alert("Failed to fetch students: " + (err.message || err));
      // If token expired/invalid, clear it
      if (err.message && (err.message.toLowerCase().includes("invalid") || err.message.toLowerCase().includes("token"))) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  // ADD or UPDATE student
  const handleSaveStudent = async (e) => {
    e && e.preventDefault();
    if (!token) return alert("Login required");
    // validate minimal required fields for backend schema
    if (!studentForm.name || !studentForm.email) return alert("Name and email are required");
    setLoading(true);
    try {
      const payload = {
        name: studentForm.name,
        email: studentForm.email,
      };
      // send age as number if provided
      if (studentForm.age !== "" && studentForm.age !== null) payload.age = Number(studentForm.age);
      if (studentForm.course) payload.course = studentForm.course;

      const url = editingId ? `${API_BASE}/students/${editingId}` : `${API_BASE}/students`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data));
      alert(editingId ? "Student updated" : "Student added");
      setStudentForm({ name: "", email: "", age: "", course: "" });
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      alert("Save student error: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // DELETE student (requires admin role on backend)
  const handleDeleteStudent = async (id) => {
    if (!token) return alert("Login required");
    if (!window.confirm("Delete this student?")) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/students/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || JSON.stringify(data));
      alert("Student deleted");
      fetchStudents();
    } catch (err) {
      alert("Delete error: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // prefill student form for editing
  const startEdit = (student) => {
    setEditingId(student._id);
    setStudentForm({
      name: student.name || "",
      email: student.email || "",
      age: student.age != null ? String(student.age) : "",
      course: student.course || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setStudentForm({ name: "", email: "", age: "", course: "" });
  };

  useEffect(() => {
    if (token) fetchStudents();
  }, [token]);

  return (
    <div className="app-wrap">
      <header className="app-header">
        <h1>Student Records</h1>
        <div className="header-actions">
          {token ? (
            <>
              <button onClick={() => { fetchStudents(); }} className="btn">Refresh</button>
              <button onClick={handleLogout} className="btn danger">Logout</button>
            </>
          ) : (
            <>
              <button onClick={() => setView("login")} className="btn">Login</button>
              <button onClick={() => setView("register")} className="btn outline">Register</button>
            </>
          )}
        </div>
      </header>

      <main className="container">
        {/* LOGIN */}
        {view === "login" && !token && (
          <section className="card">
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={loginData.email}
                onChange={(e) => onChange(e, setLoginData)}
                required
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={loginData.password}
                onChange={(e) => onChange(e, setLoginData)}
                required
              />
              <div className="row">
                <button className="btn" type="submit" disabled={loading}>Login</button>
                <button type="button" className="btn link" onClick={() => setView("register")}>Go to Register</button>
              </div>
            </form>
          </section>
        )}

        {/* REGISTER */}
        {view === "register" && !token && (
          <section className="card">
            <h2>Create Account</h2>
            <form onSubmit={handleRegister}>
              <input
                name="name"
                placeholder="Full name"
                value={registerData.name}
                onChange={(e) => onChange(e, setRegisterData)}
                required
              />
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={registerData.email}
                onChange={(e) => onChange(e, setRegisterData)}
                required
              />
              <input
                name="password"
                type="password"
                placeholder="Password (min 6 chars)"
                value={registerData.password}
                onChange={(e) => onChange(e, setRegisterData)}
                required
                minLength={6}
              />
              <div className="row">
                <button className="btn" type="submit" disabled={loading}>Register</button>
                <button type="button" className="btn link" onClick={() => setView("login")}>Back to Login</button>
              </div>
            </form>
          </section>
        )}

        {/* DASHBOARD (students) */}
        { (token || view === "dashboard") && token && (
          <section className="card">
            <h2>{editingId ? "Edit Student" : "Add Student"}</h2>
            <form onSubmit={handleSaveStudent}>
              <input name="name" placeholder="Name" value={studentForm.name} onChange={(e) => onChange(e, setStudentForm)} required />
              <input name="email" type="email" placeholder="Email" value={studentForm.email} onChange={(e) => onChange(e, setStudentForm)} required />
              <input name="age" type="number" placeholder="Age" value={studentForm.age} onChange={(e) => onChange(e, setStudentForm)} />
              <input name="course" placeholder="Course" value={studentForm.course} onChange={(e) => onChange(e, setStudentForm)} />
              <div className="row">
                <button className="btn" type="submit" disabled={loading}>{editingId ? "Update" : "Add"} Student</button>
                {editingId && <button type="button" className="btn outline" onClick={cancelEdit}>Cancel</button>}
              </div>
            </form>

            <h3 style={{ marginTop: 20 }}>All Students</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Age</th><th>Course</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 && <tr><td colSpan="5">No students yet</td></tr>}
                  {students.map(s => (
                    <tr key={s._id}>
                      <td>{s.name}</td>
                      <td>{s.email}</td>
                      <td>{s.age ?? "-"}</td>
                      <td>{s.course ?? "-"}</td>
                      <td>
                        <button className="btn" onClick={() => startEdit(s)}>Edit</button>
                        <button className="btn danger" onClick={() => handleDeleteStudent(s._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">Powered by Student Record API</footer>
    </div>
  );
}

export default App;

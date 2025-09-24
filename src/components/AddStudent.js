import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function AddStudent() {
  const { token } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("https://student-record-api-plzp.onrender.com/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` // ✅ send token
        },
        body: JSON.stringify({ name, age, grade })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add student");

      alert("✅ Student added successfully!");
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  return (
    <form onSubmit={handleAdd}>
      <h2>Add Student</h2>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
      <input value={age} onChange={(e) => setAge(e.target.value)} placeholder="Age" type="number" />
      <input value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="Grade" />
      <button type="submit">Add</button>
    </form>
  );
}

export default AddStudent;

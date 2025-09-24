const token = localStorage.getItem("token");

await fetch("https://student-record-api-plzp.onrender.com/api/students", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}` // ✅ Required
  },
  body: JSON.stringify({ name, age, grade })
});

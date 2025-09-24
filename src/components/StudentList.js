import React, { useEffect, useState } from "react";

function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch("https://student-record-api-plzp.onrender.com/api/students", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${res.statusText}`);
        }

        const data = await res.json();
        setStudents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  return (
    <div className="list-container">
      <h2>Student List</h2>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>⚠ {error}</p>}

      {!loading && !error && (
        <ul>
          {students.length > 0 ? (
            students.map((student) => (
              <li key={student._id}>
                {student.name} - {student.email}
              </li>
            ))
          ) : (
            <p>No students found.</p>
          )}
        </ul>
      )}
    </div>
  );
}

export default StudentList;

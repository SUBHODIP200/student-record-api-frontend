import React from "react";
import { Link } from "react-router-dom";

function Navbar({ token, onLogout }) {
  return (
    <nav className="navbar">
      <h2>Student Records</h2>
      <div>
        <Link to="/students">Students</Link>
        {token && <Link to="/add-student">Add Student</Link>}
        {!token ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <button onClick={onLogout} className="logout-btn">Logout</button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

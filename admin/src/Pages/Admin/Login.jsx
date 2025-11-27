import React, { useState } from "react";
import "./Admin.css";

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("http://localhost:4000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem("admin-token", data.token);
        onLogin();
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server error");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f3eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "serif",
      }}
    >
      <form
        className="admin-login-form"
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          borderRadius: 16,
          boxShadow: "0 4px 24px #bfa14a22",
          padding: "2.5rem 2rem",
          minWidth: 340,
          maxWidth: 380,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <h2
          style={{
            color: "#bfa14a",
            fontWeight: 700,
            fontSize: 28,
            textAlign: "center",
            marginBottom: 8,
            fontFamily: "serif",
          }}
        >
          Admin Login
        </h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            padding: "0.75rem",
            borderRadius: 8,
            border: "1px solid #e5e5e5",
            fontSize: 16,
            fontFamily: "serif",
          }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            padding: "0.75rem",
            borderRadius: 8,
            border: "1px solid #e5e5e5",
            fontSize: 16,
            fontFamily: "serif",
          }}
        />
        {error && (
          <div
            style={{
              color: "#d9534f",
              background: "#fbeeea",
              borderRadius: 6,
              padding: "0.5rem",
              textAlign: "center",
              fontSize: 15,
            }}
          >
            {error}
          </div>
        )}
        <button
          type="submit"
          className="admin-login-btn"
          style={{
            background: "#bfa14a",
            color: "#fff",
            fontWeight: "bold",
            fontSize: 18,
            border: "none",
            borderRadius: 8,
            padding: "0.75rem",
            marginTop: 8,
            cursor: "pointer",
            fontFamily: "serif",
            boxShadow: "0 2px 8px #bfa14a22",
            transition: "background 0.2s",
          }}
        >
          Login
        </button>
      </form>
    </div>
  );
};

export default Login;

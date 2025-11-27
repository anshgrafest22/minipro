import React from "react";
import "./Navbar.css";
import kalpvastraLogo from "../../assets/kalpvastra-logo.png";

const Navbar = () => {
  const handleLogout = () => {
    localStorage.removeItem("admin-token");
    window.location.reload();
  };
  const isAuthenticated = !!localStorage.getItem("admin-token");
  return (
    <div
      className="navbar"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#f7f3eb",
        height: "80px",
        padding: "0 2rem",
        boxShadow: "0 2px 12px #bfa14a22",
        fontFamily: "serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "75%",
          minWidth: "250px",
          maxWidth: "250px",
          justifyContent: "flex-start",
        }}
      >
        <img
          src={kalpvastraLogo}
          alt="Kalpvastra Logo"
          style={{
            height: "100%",
            width: 64,
            objectFit: "contain",
            borderRadius: 8,
            background: "#fff",
            boxShadow: "0 2px 8px #bfa14a22",
            marginRight: 18,
          }}
        />
        <span
          style={{
            color: "#bfa14a",
            fontWeight: 700,
            fontSize: "2.5rem",
            fontFamily: "serif",
            letterSpacing: 2,
            height: "100%",
            display: "flex",
            alignItems: "center",
          }}
        >
          KALPVASTRA
        </span>
      </div>
      {isAuthenticated && (
        <button
          onClick={handleLogout}
          style={{
            background: "#bfa14a",
            color: "#fff",
            fontWeight: "bold",
            fontSize: 18,
            border: "none",
            borderRadius: 8,
            padding: "0.75rem 1.5rem",
            cursor: "pointer",
            fontFamily: "serif",
            boxShadow: "0 2px 8px #bfa14a22",
            transition: "background 0.2s",
          }}
        >
          Logout
        </button>
      )}
    </div>
  );
};

export default Navbar;

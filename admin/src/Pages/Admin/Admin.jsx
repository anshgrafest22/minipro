import React, { useState, useEffect } from "react";
import "./Admin.css";
import Sidebar from "../../Components/Sidebar/Sidebar";
import { Routes, Route } from "react-router-dom";
import AddProduct from "../../Components/AddProduct/AddProduct";
import ListProduct from "../../Components/ListProduct/ListProduct";
import AddSaree from "../../Components/AddProduct/AddSaree"; // ✅ import AddSaree
import ListSaree from "../../Components/ListProduct/ListSaree"; // ✅ import ListSaree
import PatternManager from "../../Components/PatternManager/PatternManager";
import Login from "./Login";

const Admin = () => {
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("admin-token");
    setAuthenticated(!!token);
  }, []);

  const handleLogin = () => {
    setAuthenticated(true);
  };

  if (!authenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="admin">
      <Sidebar />
      <Routes>
        {/* Products */}
        <Route path="/addproduct" element={<AddProduct />} />
        <Route path="/listproduct" element={<ListProduct />} />

        {/* Sarees */}
        <Route path="/addsaree" element={<AddSaree />} />
        <Route path="/listsaree" element={<ListSaree />} />

        {/* Patterns */}
        <Route path="/managepatterns" element={<PatternManager />} />
      </Routes>
    </div>
  );
};

export default Admin;

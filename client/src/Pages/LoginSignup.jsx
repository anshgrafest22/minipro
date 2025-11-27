import React, { useState } from "react";
import "./CSS/LoginSignup.css";

const LoginSignup = () => {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
  });

  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loginOrSignup = async () => {
    try {
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/users/login`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("auth-token", data.token);
        window.location.replace("/");
      } else {
        alert(data.message || "Something went wrong. Try again.");
      }
    } catch (error) {
      console.error("Login/Signup Error:", error);
      alert("Server error. Please try again later.");
    }
  };

  return (
    <section className="loginsignup responsive-bg">
      <div className="loginsignup-container responsive-container">
        <h1 className="loginsignup-title">Login / Signup</h1>
        <form
          className="loginsignup-fields"
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            loginOrSignup();
          }}
        >
          <input
            name="name"
            value={formData.name}
            onChange={changeHandler}
            type="text"
            placeholder="Your Name"
            className="input-theme"
          />
          <input
            name="mobile"
            value={formData.mobile}
            onChange={changeHandler}
            type="tel"
            placeholder="Mobile Number"
            className="input-theme"
            required
            pattern="[0-9]{10}"
            maxLength={10}
          />
          <button type="submit" className="btn-theme">
            Continue
          </button>
        </form>
      </div>
    </section>
  );
};

export default LoginSignup;

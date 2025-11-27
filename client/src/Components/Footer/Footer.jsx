import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";
import footer_logo from "../Assets/kalpvastra-logo.png";
import instagram_icon from "../Assets/instagram_icon.png";
import pintester_icon from "../Assets/pintester_icon.png";
import whatsapp_icon from "../Assets/whatsapp_icon.png";

const Footer = () => {
  return (
    <div className="footer">
      {/* Social Media */}
      {/* <div className="footer-social-icon">
        <div className="footer-icon-container">
          <img src={instagram_icon} alt="Instagram" />
        </div>
        <div className="footer-icon-container">
          <img src={pintester_icon} alt="Pinterest" />
        </div>
        <div className="footer-icon-container">
          <img src={whatsapp_icon} alt="WhatsApp" />
        </div>
      </div> */}

      {/* Quick Links */}
      <div className="footer-links">
        <h4>Quick Links</h4>
        <ul>
          <li>
            <Link to="/refund-policy">Refund Policy</Link>
          </li>
          <li>
            <Link to="/terms">Terms & Conditions</Link>
          </li>
          <li>
            <Link to="/shipping-policy">Shipping Policy</Link>
          </li>
          <li>
            <Link to="/privacy-policy">Privacy Policy</Link>
          </li>
          <li>
            <Link to="/contact">Contact Us</Link>
          </li>
        </ul>
      </div>
      {/* Logo & Brand */}
      <div className="footer-logo footer-logo-top">
        <img
          src={footer_logo}
          alt="Kalpvastra Logo"
          style={{
            height: "100px",
            width: "80px",
            objectFit: "contain",
            marginRight: "8px",
          }}
        />
        <p>Kalpvastra</p>
      </div>
      {/* Copyright */}
      <div className="footer-copyright">
        <hr />
        <p>© 2024 Kalpvastra - All Rights Reserved.</p>
      </div>
    </div>
  );
};

export default Footer;

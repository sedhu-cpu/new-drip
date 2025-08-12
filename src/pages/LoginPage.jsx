import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

import logo from "../assets/imsgroup.jpg";
import googleIcon from "../assets/google.svg";
import outlookIcon from "../assets/outlook.svg";
import bg1 from "../assets/bg1.jpg"; // Static background image

export default function LoginPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("en");
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/dashboard");
  };

  return (
    <div className={`login-page ${darkMode ? "dark" : "light"}`}>
      <div
        className="background"
        style={{ backgroundImage: `url(${bg1})` }}
      ></div>

      {/* Top Controls */}
      <div className="controls">
        <button onClick={() => setDarkMode((prev) => !prev)}>
          {darkMode ? "Light" : "Dark"}
        </button>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">EN</option>
          <option value="hi">हिंदी</option>
        </select>
      </div>

      {/* Login Box */}
      <div className="login-container">
        <div className="login-box">
          <img src={logo} alt="Logo" className="login-logo" />
          <h2>RMS Login</h2>
          <input type="email" placeholder="Email" />
          <input type="password" placeholder="Password" />
          <button className="login-btn" onClick={handleLogin}>Login</button>

          <div className="social-buttons">
            <button className="icon-button google">
              <img src={googleIcon} alt="Google Login" />
            </button>
            <button className="icon-button outlook">
              <img src={outlookIcon} alt="Outlook Login" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

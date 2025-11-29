import React, { useState } from "react";
import axios from "axios";
import "./Auth.css";

const Signup = ({ onLogin, switchToLogin }) => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setMessage("❌ Passwords don't match!");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("❌ Password must be at least 6 characters!");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post("https://memory-book-backend.onrender.com/signup", {
        username: formData.username,
        password: formData.password
      }, {
        timeout: 10000 // 10 second timeout
      });
      
      setMessage("✅ " + response.data.message);
      // Auto login after successful signup
      setTimeout(() => {
        switchToLogin();
      }, 2000);
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        setMessage("❌ Connection timeout! Please try again.");
      } else {
        setMessage("❌ " + (error.response?.data?.message || "Signup failed. Please try again."));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <h1 className="auth-title">Join MemoryBook!</h1>
          <p className="auth-subtitle">Start your scrapbook journey</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="text"
            name="username"
            placeholder="Choose Username"
            value={formData.username}
            onChange={handleChange}
            className="auth-input"
            required
            disabled={loading}
          />
          
          <input
            type="password"
            name="password"
            placeholder="Create Password (min 6 characters)"
            value={formData.password}
            onChange={handleChange}
            className="auth-input"
            required
            disabled={loading}
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="auth-input"
            required
            disabled={loading}
          />

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "⏳ Creating Account..." : "🌟 Create My Account"}
          </button>
        </form>

        {message && (
          <div className={`auth-message ${message.includes("✅") ? "success" : "error"}`}>
            {message}
          </div>
        )}

        <div className="auth-switch">
          <span className="auth-switch-text">Already have account?</span>
          <button onClick={switchToLogin} className="auth-switch-button" disabled={loading}>
            Login Here
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
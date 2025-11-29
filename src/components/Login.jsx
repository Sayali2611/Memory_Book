import React, { useState } from "react";
import axios from "axios";
import "./Auth.css";

const Login = ({ onLogin, switchToSignup }) => {
  const [formData, setFormData] = useState({
    username: "",
    password: ""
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
    setLoading(true);
    
    try {
      const response = await axios.post("https://memory-book-backend.onrender.com/login", formData, {
        timeout: 10000 // 10 second timeout
      });
      setMessage(response.data.message);
      onLogin(response.data.username, response.data.user_id);
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        setMessage("❌ Connection timeout! Please try again.");
      } else {
        setMessage(error.response?.data?.message || "❌ Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <h1 className="auth-title">Welcome Back!</h1>
          <p className="auth-subtitle">Continue your memory journey</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            className="auth-input"
            required
            disabled={loading}
          />
          
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="auth-input"
            required
            disabled={loading}
          />

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "⏳ Signing in..." : "🔑 Login to MemoryBook"}
          </button>
        </form>

        {message && (
          <div className={`auth-message ${message.includes("✅") ? "success" : "error"}`}>
            {message}
          </div>
        )}

        <div className="auth-switch">
          <span className="auth-switch-text">New here?</span>
          <button onClick={switchToSignup} className="auth-switch-button" disabled={loading}>
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;

import { useState } from "react";

const API_URL = "http://localhost:5000/api/auth";

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(isRegister && {
            full_name: formData.full_name,
          }),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      // Registration successful
      if (isRegister) {
        setMessage(
          "Registration successful! You can now log in."
        );

        setIsRegister(false);

        setFormData({
          full_name: "",
          email: formData.email,
          password: "",
        });

        return;
      }

      // Login successful: validate response
      if (!data.token || !data.user) {
        throw new Error(
          "Login response did not contain a token or user."
        );
      }

      // Save authentication information
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      setMessage(
        `Welcome, ${data.user.full_name}!`
      );

      // Notify parent component
      if (onLogin) {
        onLogin(data.user);
      }

    } catch (err) {
      setError(err.message);
      console.error("Authentication error:", err);

    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      maxWidth: "420px",
      margin: "50px auto",
      padding: "30px",
      backgroundColor: "#242424",
      color: "#ffffff",
      borderRadius: "12px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
    },
    input: {
      width: "100%",
      padding: "12px",
      marginTop: "8px",
      marginBottom: "18px",
      boxSizing: "border-box",
      borderRadius: "6px",
      border: "1px solid #777",
      backgroundColor: "#333",
      color: "#fff",
      fontSize: "15px",
    },
    button: {
      width: "100%",
      padding: "12px",
      backgroundColor: "#1976d2",
      color: "#fff",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "16px",
      fontWeight: "bold",
    },
    switchButton: {
      background: "none",
      border: "none",
      color: "#64b5f6",
      cursor: "pointer",
      fontSize: "15px",
      marginTop: "15px",
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={{ textAlign: "center" }}>
        {isRegister
          ? "Create Your Account"
          : "Restaurant Login"}
      </h2>

      <p style={{ textAlign: "center", color: "#bbb" }}>
        Smart Restaurant Management System
      </p>

      {error && (
        <p
          role="alert"
          style={{ color: "#ff5252", textAlign: "center" }}
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          style={{ color: "#66bb6a", textAlign: "center" }}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <label htmlFor="full_name">
              Full Name
            </label>

            <input
              id="full_name"
              type="text"
              name="full_name"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </>
        )}

        <label htmlFor="email">
          Email Address
        </label>

        <input
          id="email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <label htmlFor="password">
          Password
        </label>

        <input
          id="password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={isRegister ? 8 : undefined}
          style={styles.input}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading
            ? "Please wait..."
            : isRegister
            ? "Register"
            : "Login"}
        </button>
      </form>

      <div style={{ textAlign: "center" }}>
        <button
          type="button"
          style={styles.switchButton}
          onClick={() => {
            setIsRegister(!isRegister);
            setError("");
            setMessage("");
          }}
        >
          {isRegister
            ? "Already have an account? Login"
            : "Don't have an account? Register"}
        </button>
      </div>
    </div>
  );
}

export default Login;

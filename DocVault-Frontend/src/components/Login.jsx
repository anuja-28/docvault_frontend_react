import { useState } from "react";
import "../styles/Login.css";

function Login({ onLogin, onShowRegister, successMessage }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");


  const handleLogin = async () => {

    setError("");

    const response = await fetch(
      "http://localhost:9091/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      }
    );

    const data = await response.text();

    if (!response.ok) {
      setError(data || "Invalid email or password");
      return;
    }

    localStorage.setItem("token", data);

    onLogin();

    console.log("Login successful");
  };

  return (
    <div className="login-page">

      <div className="login-container">

        <div className="login-brand">
          {/* <h1>DocVault</h1> */}
          <p>Secure document management</p>
        </div>

        <div className="login-card">

          <h2>Welcome back</h2>

          <p className="login-subtitle">
              {successMessage && (
            <p className="login-success">{successMessage}</p>
          )}
            Sign in to access your documents
          </p>
        

          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <div className="form-group">

              <div className="password-wrapper">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>
          </div>

          {error && (
            <p className="login-error">
              {error}
            </p>
          )}
          <button
            className="login-button"
            onClick={handleLogin}
          >
            Sign In
          </button>

          <p className="register-text">
            Don't have an account? <span onClick={onShowRegister}>Register</span>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;
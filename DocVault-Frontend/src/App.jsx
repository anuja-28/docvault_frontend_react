import { useState, useEffect } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );
  const [showRegister, setShowRegister] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const handleAuthExpired = () => setIsLoggedIn(false);

    window.addEventListener("auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, []);

  if (isLoggedIn) {
    return (
      <Dashboard
        onLogout={() => {
          localStorage.removeItem("token");
          setIsLoggedIn(false);
        }}
      />
    );
  }

  if (showRegister) {
    return (
      <Register
        onRegistered={() => {
          setSuccessMessage("Account created. Please sign in.");
          setShowRegister(false);
        }}
        onShowLogin={() => setShowRegister(false)}
      />
    );
  }

  return (
    <Login
      onLogin={() => {
        setSuccessMessage("");
        setIsLoggedIn(true);
      }}
      onShowRegister={() => {
        setSuccessMessage("");
        setShowRegister(true);
      }}
      successMessage={successMessage}
    />
  );
}

export default App;
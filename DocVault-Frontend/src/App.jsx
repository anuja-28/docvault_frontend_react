import { useState, useEffect } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  useEffect(() => {
    const handleAuthExpired = () => setIsLoggedIn(false);

    window.addEventListener("auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, []);

  return (
    <div>

      {!isLoggedIn && (
        <Login onLogin={() => setIsLoggedIn(true)} />
      )}

      {isLoggedIn && (
        <Dashboard
          onLogout={() => {
            localStorage.removeItem("token");
            setIsLoggedIn(false);
          }}
        />
      )}

    </div>
  );
}

export default App;
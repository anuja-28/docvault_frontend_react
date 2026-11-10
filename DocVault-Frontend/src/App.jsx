import { useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";


function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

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
      )}    </div>
  );
}

export default App;
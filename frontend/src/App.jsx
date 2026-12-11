import { useState } from "react";
import Login from "./Login";
import Users from "./Users";
import { setAuth, clearAuth } from "./api";

export default function App() {
  // credentials are kept in memory only (never in localStorage)
  const [creds, setCreds] = useState(null);

  const handleLogin = ({ email, password }) => {
    setAuth(email, password);
    setCreds({ email, password });
  };

  const handleLogout = () => {
    clearAuth();
    setCreds(null);
  };

  // called when the logged-in user changes their own email/password
  const handleCredsChange = (email, password) => {
    setAuth(email, password);
    setCreds({ email, password });
  };

  return creds ? (
    <Users
      creds={creds}
      onLogout={handleLogout}
      onCredsChange={handleCredsChange}
    />
  ) : (
    <Login onSuccess={handleLogin} />
  );
}
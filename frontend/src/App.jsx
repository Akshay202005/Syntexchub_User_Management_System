import { useState } from "react";
import Login from "./Login";
import Users from "./Users";
import { setAuth, clearAuth } from "./api";

export default function App() {
  const [creds, setCreds] = useState(null);

  const handleLogin = ({ email, password }) => {
    setAuth(email, password);
    setCreds({ email, password });
  };

  const handleLogout = () => {
    clearAuth();
    setCreds(null);
  };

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
import { useState } from "react";
import { useAuth } from "../AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    setError("");
    setBusy(true);
    try {
      await login(f.get("login"), f.get("password"));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <form className="form" onSubmit={onSubmit}>
        <span className="logo">Yen<span>Con</span> Admin</span>
        <h1>Admin log in</h1>
        <label>Email or phone number<input name="login" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? "Please wait…" : "Log in"}</button>
      </form>
    </main>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { login } from "../api";
import Field from "../components/Field";
import Message from "../components/Message";

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      const session = await login(email, password);
      onLogin(session);
    } catch (err) {
      setError(err.message || "Não foi possível iniciar sessão.");
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Iniciar sessão</h2>

      <Message type="error" text={error} />

      <Field
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
      />

      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
      />

      <button type="submit" disabled={sending}>
        {sending ? "A entrar..." : "Entrar"}
      </button>

      <p>
        Ainda não tens conta? <Link to="/register">Criar conta</Link>
      </p>
    </form>
  );
}

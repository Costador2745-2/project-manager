import { useState } from "react";
import { Link } from "react-router-dom";
import { login, register } from "../api";
import Field from "../components/Field";
import Message from "../components/Message";

export default function RegisterPage({ onLogin }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      await register({ name, username, email, password });
      onLogin(await login(email, password));
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Criar conta</h2>
      <Message type="error" text={error} />
      <Field label="Nome" autoComplete="name" maxLength={100} value={name} onChange={setName} />
      <Field label="Username" autoComplete="username" maxLength={50} value={username} onChange={setUsername} />
      <Field label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
      <Field
        label="Password (mínimo 8 caracteres)"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        value={password}
        onChange={setPassword}
      />
      <button disabled={sending}>{sending ? "A criar..." : "Criar conta"}</button>
      <p>Já tens conta? <Link to="/login">Iniciar sessão</Link></p>
    </form>
  );
}

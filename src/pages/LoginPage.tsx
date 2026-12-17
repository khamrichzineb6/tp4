import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import type { Location } from "react-router";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { Field } from "../components/Field";
import { useAuth } from "../context/AuthContext";
export function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from;
  const destination = from ? `${from.pathname}${from.search}${from.hash}` : "/feed";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(null); setPending(true);
    try { await login(username, password); navigate(destination, { replace: true }); }
    catch (err) { setError(err instanceof Error ? err.message : "Erreur"); }
    finally { setPending(false); }
  }
  if (status === "loading") return <p className="feed-status">Vérification de la session…</p>;
  if (status === "authed") return <Navigate to={destination} replace />;
  return <Layout header={<Header />}><h2>Connexion</h2><form onSubmit={handleSubmit}>
    <Field id="username" label="Identifiant"><input id="username" className="post-form__input" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></Field>
    <Field id="password" label="Mot de passe"><input id="password" className="post-form__input" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></Field>
    {error && <p role="alert">{error}</p>}<button className="btn btn--primary" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</button>
  </form><p>Pas encore de compte ? <Link to="/register">Créer un compte</Link></p></Layout>;
}

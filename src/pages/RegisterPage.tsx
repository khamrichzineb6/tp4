import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { z } from "zod";
import { Field } from "../components/Field";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const schema = z.object({
  username: z.string().min(3, "Au moins 3 caractères").max(20, "20 caractères maximum").regex(/^[a-zA-Z0-9_]+$/, "Lettres, chiffres et _ uniquement"),
  displayName: z.string().trim().min(1, "Le nom affiché est requis").max(40, "40 caractères maximum"),
  password: z.string().min(6, "Au moins 6 caractères"),
});
type Values = z.infer<typeof schema>;
export function RegisterPage() {
  const { status, register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState<Values>({ username: "", displayName: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setServerError(null);
    const result = schema.safeParse(values);
    if (!result.success) {
      const next: Partial<Record<keyof Values, string>> = {};
      for (const issue of result.error.issues) { const key = issue.path[0] as keyof Values; if (!next[key]) next[key] = issue.message; }
      setErrors(next); return;
    }
    setErrors({}); setPending(true);
    try { await register(result.data.username, result.data.password, result.data.displayName); navigate("/feed", { replace: true }); }
    catch (error) { setServerError(error instanceof Error ? error.message : "Erreur"); }
    finally { setPending(false); }
  }
  if (status === "loading") return <p className="feed-status">Vérification de la session…</p>;
  if (status === "authed") return <Navigate to="/feed" replace />;
  return <Layout header={<Header />}><h2>Créer un compte</h2><form onSubmit={submit} noValidate>
    <Field id="username" label="Identifiant" error={errors.username}><input id="username" className="post-form__input" autoComplete="username" value={values.username} onChange={e => setValues({ ...values, username: e.target.value })} aria-invalid={!!errors.username} aria-describedby={errors.username ? "username-error" : undefined} /></Field>
    <Field id="displayName" label="Nom affiché" error={errors.displayName}><input id="displayName" className="post-form__input" autoComplete="name" value={values.displayName} onChange={e => setValues({ ...values, displayName: e.target.value })} aria-invalid={!!errors.displayName} aria-describedby={errors.displayName ? "displayName-error" : undefined} /></Field>
    <Field id="password" label="Mot de passe" error={errors.password}><input id="password" className="post-form__input" type="password" autoComplete="new-password" value={values.password} onChange={e => setValues({ ...values, password: e.target.value })} aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} /></Field>
    {serverError && <p role="alert">{serverError}</p>}<button className="btn btn--primary" disabled={pending}>{pending ? "Inscription…" : "S’inscrire"}</button>
  </form><p>Déjà un compte ? <Link to="/login">Se connecter</Link></p></Layout>;
}

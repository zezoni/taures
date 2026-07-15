import { KeyRound, LogIn } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { allowedEmail, supabase } from "../lib/supabase";
import { useAuth } from "./AuthProvider";

type Mode = "login" | "reset" | "update";

export function AuthGate({ children }: { children: ReactNode }) {
  const { authorized, loading, recoveringPassword, user } = useAuth();
  const [mode, setMode] = useState<Mode>(recoveringPassword ? "update" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!supabase || !allowedEmail) {
    return <AuthState title="Supabase setup required" detail="Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_ALLOWED_EMAIL in .env.local or the Vercel environment settings." />;
  }
  if (loading) return <AuthState title="Loading session" detail="Checking your saved Supabase session…" />;
  if (authorized && !recoveringPassword) return <>{children}</>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      if (recoveringPassword || mode === "update") {
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage("Password updated. You can continue to FlowMaker.");
        setMode("login");
      } else if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
      } else if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
        if (resetError) throw resetError;
        setMessage("If this is the owner account, Supabase has sent a password reset link.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (user && !authorized && !recoveringPassword) {
    return (
      <AuthState title="Account not allowed" detail="This verified account is not the configured FlowMaker owner.">
        <button className="secondary-button" onClick={() => void supabase?.auth.signOut()}>Log out</button>
      </AuthState>
    );
  }

  const activeMode = recoveringPassword ? "update" : mode;
  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={(event) => void submit(event)}>
        <div className="auth-icon">{activeMode === "login" ? <LogIn /> : <KeyRound />}</div>
        <p className="eyebrow">Private studio</p>
        <h1>{activeMode === "login" ? "Sign in to FlowMaker" : activeMode === "reset" ? "Reset password" : "Choose a new password"}</h1>
        <p className="muted">{activeMode === "login" ? "Only the configured owner account can access this application." : activeMode === "reset" ? "Enter the owner email to request a secure recovery link." : "Enter a new password for your owner account."}</p>
        {activeMode !== "update" && <label>Email<input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>}
        {activeMode !== "reset" && <label>Password<input autoComplete={activeMode === "login" ? "current-password" : "new-password"} type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="primary-button" disabled={submitting}>{submitting ? "Please wait…" : activeMode === "login" ? "Sign in" : activeMode === "reset" ? "Send reset link" : "Update password"}</button>
        {!recoveringPassword && <button className="text-button" type="button" onClick={() => { setMode(mode === "reset" ? "login" : "reset"); setError(null); setMessage(null); }}>{mode === "reset" ? "Back to sign in" : "Forgot password?"}</button>}
      </form>
    </main>
  );
}

function AuthState({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return <main className="auth-page"><section className="auth-card"><h1>{title}</h1><p className="muted">{detail}</p>{children}</section></main>;
}

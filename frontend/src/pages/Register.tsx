import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { errorMessage, getDashboardPath } from "@/lib/api";
import type { Role } from "@/lib/types";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<Role>(params.get("role") === "employer" ? "employer" : "candidate");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={getDashboardPath(user.role)} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await register({ ...form, role });
      // New employers must create their company profile first
      navigate(u.role === "employer" ? "/employer/company" : "/candidate/profile", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="auth-wrap">
      <div><h1 className="page-title">Create your account<span>.</span></h1><p className="page-subtitle">Pick how you’ll use HireNest.</p></div>
      <form className="panel panel-body form-stack" onSubmit={submit}>
        <div className="role-tabs" role="tablist">
          <button type="button" className={role === "candidate" ? "on" : ""} onClick={() => setRole("candidate")}>Candidate / Student</button>
          <button type="button" className={role === "employer" ? "on" : ""} onClick={() => setRole("employer")}>Employer / Recruiter</button>
        </div>
        <label className="field"><span className="field-label">{role === "employer" ? "Your name" : "Full name"}</span><input required value={form.name} onChange={set("name")} /></label>
        <label className="field"><span className="field-label">Email</span><input type="email" required autoComplete="email" value={form.email} onChange={set("email")} /></label>
        <label className="field"><span className="field-label">Password<em>min 6 characters</em></span><input type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set("password")} /></label>
        {error && <p className="field-error">{error}</p>}
        <Button type="submit" className="dialog-submit" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
      </form>
      <p className="text-center text-sm">Already registered? <Link to="/login" className="link">Sign in</Link></p>
    </div>
  );
}

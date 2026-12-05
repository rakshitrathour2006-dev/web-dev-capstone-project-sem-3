import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/Shared";
import { useAuth } from "@/context/AuthContext";
import { api, errorMessage } from "@/lib/api";
import type { User } from "@/lib/types";

export default function Settings() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });

  async function saveName(e: FormEvent) {
    e.preventDefault();
    try {
      const d = await api.patch<{ user: User }>("/auth/me", { name });
      setUser(d.user);
      toast.success("Name updated");
    } catch (err) { toast.error(errorMessage(err)); }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    try {
      await api.patch("/auth/password", pw);
      setPw({ currentPassword: "", newPassword: "" });
      toast.success("Password changed");
    } catch (err) { toast.error(errorMessage(err)); }
  }

  return (
    <section className="dashboard-view" style={{ maxWidth: 640 }}>
      <PageHeading title="Settings" subtitle={`${user?.email} · ${user?.role}`} />
      <form className="panel panel-body form-stack" onSubmit={saveName}>
        <h2>Profile</h2>
        <label className="field"><span className="field-label">Display name</span><input required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <Button type="submit" className="apply-button w-fit">Save name</Button>
      </form>
      <form className="panel panel-body form-stack" onSubmit={savePassword}>
        <h2>Change password</h2>
        <label className="field"><span className="field-label">Current password</span><input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
        <label className="field"><span className="field-label">New password</span><input type="password" required minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
        <Button type="submit" className="apply-button w-fit">Update password</Button>
      </form>
    </section>
  );
}

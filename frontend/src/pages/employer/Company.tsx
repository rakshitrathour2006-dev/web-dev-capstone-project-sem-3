import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { BadgeCheck, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CompanyMark, Field, Loading, PageHeading } from "@/components/Shared";
import { api, errorMessage } from "@/lib/api";
import type { Company } from "@/lib/types";

const EMPTY = { name: "", description: "", website: "", location: "", recruiterDetails: { name: "", designation: "", contactEmail: "", contactPhone: "" } };

export default function CompanyProfile() {
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ company: Company | null }>("/company/me").then(({ company: c }) => {
      if (c) {
        setCompany(c);
        setForm({
          name: c.name, description: c.description, website: c.website ?? "", location: c.location ?? "",
          recruiterDetails: { name: c.recruiterDetails.name, designation: c.recruiterDetails.designation ?? "", contactEmail: c.recruiterDetails.contactEmail, contactPhone: c.recruiterDetails.contactPhone ?? "" },
        });
      }
      setReady(true);
    });
  }, []);

  if (!ready) return <Loading />;
  const rd = form.recruiterDetails;
  const setRd = (k: keyof typeof rd, v: string) => setForm({ ...form, recruiterDetails: { ...rd, [k]: v } });

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = !company;
      const d = await api.put<{ company: Company }>("/company/me", form);
      setCompany(d.company);
      toast.success("Company profile saved");
      if (isNew) navigate("/employer/dashboard");
    } catch (err) { toast.error(errorMessage(err)); } finally { setSaving(false); }
  }

  async function uploadLogo(file?: File) {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("logo", file);
      const d = await api.post<{ company: Company }>("/company/logo", fd);
      setCompany(d.company);
      toast.success("Logo updated");
    } catch (err) { toast.error(errorMessage(err)); }
  }

  return (
    <section className="dashboard-view" style={{ maxWidth: 760 }}>
      <PageHeading title="Company profile" subtitle="Shown to candidates on every job you post." />

      {company && (
        <div className="panel panel-body mb-4 flex flex-wrap items-center gap-4">
          <CompanyMark name={company.name} logoUrl={company.logoUrl} large />
          <div className="flex-1">
            <strong>{company.name}</strong>{" "}
            {company.isVerified ? <span className="pill-verified"><BadgeCheck className="h-3 w-3" /> Verified</span> : <span className="pill-warn">Awaiting verification</span>}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border px-3 py-2 text-xs">
            <Upload className="h-3 w-3" /> Upload logo
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => uploadLogo(e.target.files?.[0])} />
          </label>
        </div>
      )}

      <form className="panel panel-body form-stack" onSubmit={save}>
        <Field label="Company name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Description"><textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <div className="form-grid-two">
          <Field label="Website"><input type="url" placeholder="https://" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></Field>
          <Field label="Location"><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
        </div>
        <h2 className="mt-2">Recruiter details</h2>
        <div className="form-grid-two">
          <Field label="Recruiter name"><input required value={rd.name} onChange={(e) => setRd("name", e.target.value)} /></Field>
          <Field label="Designation"><input value={rd.designation} onChange={(e) => setRd("designation", e.target.value)} /></Field>
          <Field label="Contact email"><input type="email" required value={rd.contactEmail} onChange={(e) => setRd("contactEmail", e.target.value)} /></Field>
          <Field label="Contact phone"><input value={rd.contactPhone} onChange={(e) => setRd("contactPhone", e.target.value)} /></Field>
        </div>
        <Button type="submit" className="apply-button w-fit" disabled={saving}>{saving ? "Saving…" : "Save company"}</Button>
      </form>
    </section>
  );
}

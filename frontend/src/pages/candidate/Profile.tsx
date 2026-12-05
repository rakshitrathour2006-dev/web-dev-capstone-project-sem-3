import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Loading, PageHeading } from "@/components/Shared";
import { api, errorMessage, fileUrl } from "@/lib/api";
import { toDateInput } from "@/lib/format";
import type { CandidateProfile, Education, Experience } from "@/lib/types";

type Form = Omit<CandidateProfile, "skills"> & { skills: string };

export default function Profile() {
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get<{ profile: CandidateProfile }>("/candidate/profile").then(({ profile: p }) =>
      setForm({
        ...p,
        skills: p.skills.join(", "),
        experience: p.experience.map((x) => ({ ...x, startDate: toDateInput(x.startDate), endDate: toDateInput(x.endDate) })),
      }),
    ).catch((e) => toast.error(errorMessage(e)));
  }, []);

  if (!form) return <Loading />;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm({ ...form, [k]: v });
  const text = (k: "phone" | "location" | "headline" | "portfolioUrl" | "githubUrl" | "linkedinUrl") => ({
    value: form[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value),
  });

  const updateEdu = (i: number, patch: Partial<Education>) => set("education", form.education.map((e, n) => (n === i ? { ...e, ...patch } : e)));
  const updateExp = (i: number, patch: Partial<Experience>) => set("experience", form.experience.map((e, n) => (n === i ? { ...e, ...patch } : e)));

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/candidate/profile", form);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function uploadResume(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("resume", file);
      const d = await api.post<{ profile: CandidateProfile }>("/candidate/resume", fd);
      set("resumePdfUrl", d.profile.resumePdfUrl ?? "");
      toast.success("Resume uploaded");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="dashboard-view" style={{ maxWidth: 820 }}>
      <PageHeading title="Profile & resume" subtitle="Recruiters see this when you apply." />

      <div className="panel panel-body">
        <h2>Resume (PDF)</h2>
        <p className="sub">{form.resumePdfUrl ? <>Current resume: <a className="link" href={fileUrl(form.resumePdfUrl)} target="_blank" rel="noreferrer">open PDF</a></> : "No resume uploaded yet."}</p>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border px-4 py-3 text-sm">
          <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : form.resumePdfUrl ? "Replace resume" : "Upload resume"}
          <input type="file" accept="application/pdf" hidden disabled={uploading} onChange={(e) => uploadResume(e.target.files?.[0])} />
        </label>
      </div>

      <form className="form-stack" onSubmit={save}>
        <div className="panel panel-body form-stack">
          <h2>Personal details</h2>
          <Field label="Headline"><input placeholder="e.g. Final-year CSE student | React developer" {...text("headline")} /></Field>
          <div className="form-grid-two">
            <Field label="Phone"><input {...text("phone")} /></Field>
            <Field label="Location"><input placeholder="City, State" {...text("location")} /></Field>
          </div>
          <Field label="Skills" hint="comma separated"><input placeholder="React, Node.js, MongoDB" value={form.skills} onChange={(e) => set("skills", e.target.value)} /></Field>
        </div>

        <div className="panel panel-body form-stack">
          <h2>Links</h2>
          <div className="form-grid-3">
            <Field label="Portfolio"><input type="url" placeholder="https://" {...text("portfolioUrl")} /></Field>
            <Field label="GitHub"><input type="url" placeholder="https://github.com/…" {...text("githubUrl")} /></Field>
            <Field label="LinkedIn"><input type="url" placeholder="https://linkedin.com/in/…" {...text("linkedinUrl")} /></Field>
          </div>
        </div>

        <div className="panel panel-body form-stack">
          <div className="flex items-center justify-between"><h2>Education</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => set("education", [...form.education, { institution: "", degree: "" }])}><Plus className="h-3 w-3" /> Add</Button></div>
          {form.education.length === 0 && <p className="sub">Add your college or school.</p>}
          {form.education.map((ed, i) => (
            <div key={i} className="form-stack rounded-md border border-border p-3">
              <div className="form-grid-two">
                <Field label="Institution"><input value={ed.institution} onChange={(e) => updateEdu(i, { institution: e.target.value })} /></Field>
                <Field label="Degree"><input placeholder="B.Tech" value={ed.degree} onChange={(e) => updateEdu(i, { degree: e.target.value })} /></Field>
              </div>
              <div className="form-grid-3">
                <Field label="Field of study"><input value={ed.fieldOfStudy ?? ""} onChange={(e) => updateEdu(i, { fieldOfStudy: e.target.value })} /></Field>
                <Field label="Start year"><input type="number" value={ed.startYear ?? ""} onChange={(e) => updateEdu(i, { startYear: e.target.value })} /></Field>
                <Field label="End year"><input type="number" value={ed.endYear ?? ""} onChange={(e) => updateEdu(i, { endYear: e.target.value })} /></Field>
              </div>
              <div className="flex items-end justify-between gap-3">
                <Field label="Grade / CGPA"><input value={ed.gradeOrCgpa ?? ""} onChange={(e) => updateEdu(i, { gradeOrCgpa: e.target.value })} /></Field>
                <Button type="button" variant="ghost" size="sm" onClick={() => set("education", form.education.filter((_, n) => n !== i))}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>

        <div className="panel panel-body form-stack">
          <div className="flex items-center justify-between"><h2>Experience</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => set("experience", [...form.experience, { title: "" }])}><Plus className="h-3 w-3" /> Add</Button></div>
          {form.experience.length === 0 && <p className="sub">Internships, projects, part-time work… (optional)</p>}
          {form.experience.map((ex, i) => (
            <div key={i} className="form-stack rounded-md border border-border p-3">
              <div className="form-grid-two">
                <Field label="Title / role"><input value={ex.title} onChange={(e) => updateExp(i, { title: e.target.value })} /></Field>
                <Field label="Organization"><input value={ex.organization ?? ""} onChange={(e) => updateExp(i, { organization: e.target.value })} /></Field>
              </div>
              <div className="form-grid-3">
                <Field label="Start"><input type="date" value={ex.startDate ?? ""} onChange={(e) => updateExp(i, { startDate: e.target.value })} /></Field>
                <Field label="End"><input type="date" disabled={ex.isCurrent} value={ex.endDate ?? ""} onChange={(e) => updateExp(i, { endDate: e.target.value })} /></Field>
                <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={Boolean(ex.isCurrent)} onChange={(e) => updateExp(i, { isCurrent: e.target.checked })} /> Currently here</label>
              </div>
              <Field label="Description"><textarea value={ex.description ?? ""} onChange={(e) => updateExp(i, { description: e.target.value })} /></Field>
              <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={() => set("experience", form.experience.filter((_, n) => n !== i))}><Trash2 className="h-4 w-4" /> Remove</Button>
            </div>
          ))}
        </div>

        <Button type="submit" className="apply-button w-fit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</Button>
      </form>
    </section>
  );
}

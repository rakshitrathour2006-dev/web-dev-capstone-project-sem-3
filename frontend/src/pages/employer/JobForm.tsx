import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Loading, PageHeading } from "@/components/Shared";
import { api, errorMessage } from "@/lib/api";
import { JOB_TYPES, LEVELS, WORK_MODES, toDateInput } from "@/lib/format";
import type { Company, Job } from "@/lib/types";

const EMPTY = {
  title: "", description: "", jobType: "internship", workMode: "remote", location: "", stipendOrSalary: "",
  experienceLevel: "fresher", skillsRequired: "", eligibility: "", deadline: "", status: "published",
};

export default function JobForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [ready, setReady] = useState(!id);
  const [hasCompany, setHasCompany] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ company: Company | null }>("/company/me").then((d) => setHasCompany(Boolean(d.company)));
    if (id) {
      api.get<{ job: Job }>(`/jobs/${id}`).then(({ job }) => {
        setForm({ ...EMPTY, ...job, skillsRequired: job.skillsRequired.join(", "), eligibility: job.eligibility ?? "", deadline: toDateInput(job.deadline) } as typeof EMPTY);
        setReady(true);
      }).catch((e) => { toast.error(errorMessage(e)); navigate("/employer/dashboard"); });
    }
  }, [id, navigate]);

  if (!ready) return <Loading />;
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  async function save(e: FormEvent, status?: string) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, ...(status ? { status } : {}) };
      id ? await api.put(`/jobs/${id}`, body) : await api.post("/jobs", body);
      toast.success(id ? "Job updated" : body.status === "draft" ? "Draft saved" : "Job published");
      navigate("/employer/dashboard");
    } catch (err) { toast.error(errorMessage(err)); } finally { setSaving(false); }
  }

  if (!hasCompany) {
    return <div className="empty-results"><h3>Create your company profile first</h3><Button className="apply-button mt-4" onClick={() => navigate("/employer/company")}>Go to company profile</Button></div>;
  }

  return (
    <section className="dashboard-view" style={{ maxWidth: 760 }}>
      <PageHeading title={id ? "Edit job" : "Post a job"} subtitle="Be specific — clear listings get better applicants." />
      <form className="panel panel-body form-stack" onSubmit={(e) => save(e)}>
        <Field label="Title"><input required placeholder="e.g. Frontend Developer Intern" value={form.title} onChange={set("title")} /></Field>
        <div className="form-grid-3">
          <Field label="Type"><select value={form.jobType} onChange={set("jobType")}>{JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
          <Field label="Work mode"><select value={form.workMode} onChange={set("workMode")}>{WORK_MODES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
          <Field label="Experience"><select value={form.experienceLevel} onChange={set("experienceLevel")}>{LEVELS.map((t) => <option key={t} value={t}>{t}</option>)}</select></Field>
        </div>
        <div className="form-grid-3">
          <Field label="Location"><input required value={form.location} onChange={set("location")} placeholder="City or Remote" /></Field>
          <Field label="Stipend / salary"><input required value={form.stipendOrSalary} onChange={set("stipendOrSalary")} placeholder="₹15,000 / month" /></Field>
          <Field label="Application deadline"><input type="date" required value={form.deadline} onChange={set("deadline")} /></Field>
        </div>
        <Field label="Skills required" hint="comma separated"><input value={form.skillsRequired} onChange={set("skillsRequired")} placeholder="React, JavaScript, Git" /></Field>
        <Field label="Eligibility"><input value={form.eligibility} onChange={set("eligibility")} placeholder="e.g. Final-year B.Tech / BCA students" /></Field>
        <Field label="Description"><textarea required style={{ minHeight: 180 }} value={form.description} onChange={set("description")} /></Field>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="apply-button" disabled={saving}>{id ? "Save changes" : "Publish job"}</Button>
          {!id && <Button type="button" variant="outline" disabled={saving} onClick={(e) => save(e, "draft")}>Save as draft</Button>}
          <Button type="button" variant="ghost" onClick={() => navigate("/employer/dashboard")}>Cancel</Button>
        </div>
      </form>
    </section>
  );
}

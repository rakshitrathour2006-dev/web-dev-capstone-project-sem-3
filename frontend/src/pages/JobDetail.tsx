import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Flag, Globe, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CompanyMark, Loading, StatusBadge } from "@/components/Shared";
import { useAuth } from "@/context/AuthContext";
import { api, errorMessage, fileUrl } from "@/lib/api";
import { JOB_TYPES, WORK_MODES, formatDate, label } from "@/lib/format";
import type { AppStatus, CandidateProfile, Job } from "@/lib/types";

type Detail = { job: Job; application: { status: AppStatus } | null };

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<"apply" | "report" | null>(null);

  const load = () => api.get<Detail>(`/jobs/${id}`).then(setData).catch((e) => setError(errorMessage(e)));
  useEffect(() => { setData(null); load(); /* eslint-disable-next-line */ }, [id, user?.id]);

  if (error) return <div className="empty-results"><h3>{error}</h3><Link to="/jobs" className="link mt-3">Back to all jobs</Link></div>;
  if (!data) return <Loading />;

  const { job, application } = data;
  const c = job.companyId;
  const expired = new Date(job.deadline) < new Date();
  const closed = job.status !== "published" || expired;

  return (
    <div className="split">
      <article className="panel">
        <div className="panel-body">
          <Link to="/jobs" className="link mb-4 inline-flex items-center gap-1 text-xs"><ArrowLeft className="h-3 w-3" /> All jobs</Link>
          <div className="flex items-center gap-3">
            <CompanyMark name={c.name} logoUrl={c.logoUrl} large />
            <div>
              <strong>{c.name}</strong>{" "}
              {c.isVerified && <span className="pill-verified"><BadgeCheck className="h-3 w-3" /> Verified</span>}
              <div className="text-xs text-muted-foreground">{c.location}</div>
            </div>
          </div>
          <h1 className="page-title mt-4" style={{ fontSize: 28 }}>{job.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="job-tag"><MapPin aria-hidden="true" />{job.location}</span>
            <span className="job-tag">{label(WORK_MODES, job.workMode)}</span>
            <span className="job-tag">{label(JOB_TYPES, job.jobType)}</span>
            <span className="job-tag">{job.experienceLevel}</span>
          </div>
          <div className="prose-block mt-4">
            <h3>About the role</h3>
            <p>{job.description}</p>
            {job.eligibility && (<><h3>Eligibility</h3><p>{job.eligibility}</p></>)}
            <h3>Skills required</h3>
            <div className="skill-list">{job.skillsRequired.map((s) => <span key={s}>{s}</span>)}</div>
            {c.description && (<><h3>About {c.name}</h3><p>{c.description}</p></>)}
            {c.website && <a className="link text-sm" href={c.website} target="_blank" rel="noreferrer"><Globe className="inline h-3 w-3" /> {c.website}</a>}
          </div>
        </div>
      </article>

      <aside className="panel">
        <div className="panel-body form-stack">
          <div><small className="text-muted-foreground">COMPENSATION</small><div className="text-lg font-bold">{job.stipendOrSalary}</div></div>
          <div><small className="text-muted-foreground">APPLY BY</small><div className="font-semibold">{formatDate(job.deadline)}</div></div>

          {!user && (
            <Button asChild className="apply-button"><Link to="/login" state={{ from: location.pathname }}>Sign in to apply</Link></Button>
          )}
          {user?.role === "candidate" && (application ? (
            <div className="grid gap-2">
              <span className="text-sm">You applied for this role:</span>
              <StatusBadge status={application.status} />
              <Link to="/candidate/applications" className="link text-xs">Track my applications</Link>
            </div>
          ) : closed ? (
            <p className="field-error">Applications are closed for this role.</p>
          ) : (
            <Button className="apply-button" onClick={() => setDialog("apply")}><Send aria-hidden="true" /> Apply now</Button>
          ))}
          {user?.role === "employer" && <p className="text-xs text-muted-foreground">Employer accounts can’t apply to jobs.</p>}
          {user?.role === "candidate" && (
            <button className="link flex items-center gap-1 text-xs" onClick={() => setDialog("report")}><Flag className="h-3 w-3" /> Report this listing</button>
          )}
        </div>
      </aside>

      <ApplyDialog open={dialog === "apply"} job={job} onClose={() => setDialog(null)} onDone={load} />
      <ReportDialog open={dialog === "report"} job={job} onClose={() => setDialog(null)} />
    </div>
  );
}

function ApplyDialog({ open, job, onClose, onDone }: { open: boolean; job: Job; onClose: () => void; onDone: () => void }) {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) api.get<{ profile: CandidateProfile }>("/candidate/profile").then((d) => setProfile(d.profile)).catch(() => {});
  }, [open]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("jobId", job._id);
      form.append("coverNote", note);
      if (file) form.append("resume", file);
      await api.post("/applications", form);
      toast.success(`Application sent for ${job.title}`);
      onClose();
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="portal-dialog">
        <DialogHeader>
          <DialogTitle>Apply for {job.title}</DialogTitle>
          <DialogDescription>{job.companyId.name} · {job.location}</DialogDescription>
        </DialogHeader>
        <form className="form-stack" onSubmit={submit}>
          <label className="field"><span className="field-label">Cover note<em>optional</em></span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="What drew you to this opportunity?" />
          </label>
          <div className="field">
            <span className="field-label">Resume (PDF)</span>
            {profile?.resumePdfUrl && !file ? (
              <p className="text-xs">Using your profile resume: <a className="link" href={fileUrl(profile.resumePdfUrl)} target="_blank" rel="noreferrer">view</a></p>
            ) : !file ? (
              <p className="text-xs text-muted-foreground">No resume on your profile yet — attach one below, or <Link to="/candidate/profile" className="link">upload it in your profile</Link>.</p>
            ) : null}
            <input type="file" accept="application/pdf" className="file-input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <em className="text-[11px] text-muted-foreground">Optional if your profile already has a resume. Max 5 MB.</em>
          </div>
          {error && <p className="field-error">{error}</p>}
          <Button type="submit" className="dialog-submit" disabled={busy}>{busy ? "Sending…" : "Send application"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReportDialog({ open, job, onClose }: { open: boolean; job: Job; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api.post<{ message: string }>(`/jobs/${job._id}/report`, { reason });
      toast.success(d.message);
      setReason("");
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="portal-dialog">
        <DialogHeader><DialogTitle>Report this listing</DialogTitle><DialogDescription>Tell the admins what looks wrong (spam, scam, fee requests…).</DialogDescription></DialogHeader>
        <form className="form-stack" onSubmit={submit}>
          <label className="field"><textarea required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" /></label>
          <Button type="submit" className="dialog-submit" disabled={busy}>Submit report</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

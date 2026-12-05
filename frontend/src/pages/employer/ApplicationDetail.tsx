import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Loading, PageHeading, StatusBadge } from "@/components/Shared";
import { api, errorMessage, fileUrl } from "@/lib/api";
import { STATUS_LABEL, formatDate } from "@/lib/format";
import type { AppStatus, Application, CandidateProfile } from "@/lib/types";

export default function ApplicationDetail() {
  const { id } = useParams();
  const [data, setData] = useState<{ application: Application; profile: CandidateProfile | null } | null>(null);
  const [notes, setNotes] = useState("");

  const load = () => api.get<NonNullable<typeof data>>(`/applications/${id}`).then((d) => { setData(d); setNotes(d.application.recruiterNotes ?? ""); }).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function update(body: { status?: AppStatus; recruiterNotes?: string }, msg: string) {
    try {
      await api.patch(`/applications/${id}`, body);
      toast.success(msg);
      load();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  if (!data) return <Loading />;
  const { application: a, profile: p } = data;

  return (
    <section className="dashboard-view">
      <PageHeading title={a.candidateId.name} subtitle={`Applied for ${a.jobId.title} on ${formatDate(a.createdAt)}`}
        action={<Button asChild variant="outline"><Link to={`/employer/jobs/${a.jobId._id}/applicants`}>Back to applicants</Link></Button>} />

      <div className="split">
        <div>
          <div className="panel panel-body">
            <h2>{p?.headline || "Candidate"}</h2>
            <dl className="kv mt-3">
              <dt>Email</dt><dd><a className="link" href={`mailto:${a.candidateId.email}`}>{a.candidateId.email}</a></dd>
              {p?.phone && <><dt>Phone</dt><dd>{p.phone}</dd></>}
              {p?.location && <><dt>Location</dt><dd>{p.location}</dd></>}
              {p?.portfolioUrl && <><dt>Portfolio</dt><dd><a className="link" href={p.portfolioUrl} target="_blank" rel="noreferrer">{p.portfolioUrl}</a></dd></>}
              {p?.githubUrl && <><dt>GitHub</dt><dd><a className="link" href={p.githubUrl} target="_blank" rel="noreferrer">{p.githubUrl}</a></dd></>}
              {p?.linkedinUrl && <><dt>LinkedIn</dt><dd><a className="link" href={p.linkedinUrl} target="_blank" rel="noreferrer">{p.linkedinUrl}</a></dd></>}
            </dl>
            {!!p?.skills.length && <div className="skill-list mt-4">{p.skills.map((s) => <span key={s}>{s}</span>)}</div>}
          </div>

          {a.coverNote && <div className="panel panel-body prose-block"><h2>Cover note</h2><p>{a.coverNote}</p></div>}

          {!!p?.education.length && (
            <div className="panel panel-body"><h2>Education</h2>
              {p.education.map((e, i) => <p key={i} className="mt-2 text-sm"><strong>{e.degree}{e.fieldOfStudy ? `, ${e.fieldOfStudy}` : ""}</strong><br />{e.institution} {e.startYear || e.endYear ? `· ${e.startYear ?? ""}–${e.endYear ?? ""}` : ""} {e.gradeOrCgpa ? `· ${e.gradeOrCgpa}` : ""}</p>)}
            </div>
          )}
          {!!p?.experience.length && (
            <div className="panel panel-body"><h2>Experience</h2>
              {p.experience.map((e, i) => <p key={i} className="mt-2 text-sm"><strong>{e.title}</strong>{e.organization ? ` · ${e.organization}` : ""}<br /><span className="text-muted-foreground">{e.description}</span></p>)}
            </div>
          )}
        </div>

        <aside>
          <div className="panel panel-body form-stack">
            <div className="flex items-center justify-between"><h2>Status</h2><StatusBadge status={a.status} /></div>
            <div className="flex flex-wrap gap-2">
              {(["shortlisted", "interview", "rejected"] as AppStatus[]).filter((s) => s !== a.status).map((s) => (
                <Button key={s} size="sm" variant={s === "rejected" ? "ghost" : "outline"} onClick={() => update({ status: s }, `Marked as ${STATUS_LABEL[s].toLowerCase()}`)}>{STATUS_LABEL[s]}</Button>
              ))}
            </div>
            <small className="text-muted-foreground">The candidate gets a notification when you change the status.</small>
          </div>

          <div className="panel panel-body form-stack">
            <h2>Resume</h2>
            <Button asChild className="apply-button"><a href={fileUrl(a.resumeUrl)} target="_blank" rel="noreferrer"><FileText className="h-4 w-4" /> Open resume (PDF) <ExternalLink className="h-3 w-3" /></a></Button>
          </div>

          <div className="panel panel-body form-stack">
            <h2>Private notes</h2>
            <textarea className="portal-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only you can see these notes" />
            <Button variant="outline" onClick={() => update({ recruiterNotes: notes }, "Notes saved")}>Save notes</Button>
          </div>
        </aside>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, FileText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CompanyMark, Empty, Loading, PageHeading, StatusBadge } from "@/components/Shared";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { Application, CandidateProfile } from "@/lib/types";

export function profileCompleteness(p: CandidateProfile | null) {
  if (!p) return { percent: 0, missing: [] as string[] };
  const checks: [string, boolean][] = [
    ["a headline", Boolean(p.headline)],
    ["phone number", Boolean(p.phone)],
    ["location", Boolean(p.location)],
    ["skills", p.skills.length > 0],
    ["education", p.education.length > 0],
    ["a PDF resume", Boolean(p.resumePdfUrl)],
  ];
  return { percent: Math.round((checks.filter(([, ok]) => ok).length / checks.length) * 100), missing: checks.filter(([, ok]) => !ok).map(([n]) => n) };
}

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [apps, setApps] = useState<Application[] | null>(null);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);

  useEffect(() => {
    api.get<{ applications: Application[] }>("/applications/mine").then((d) => setApps(d.applications));
    api.get<{ profile: CandidateProfile }>("/candidate/profile").then((d) => setProfile(d.profile));
  }, []);

  if (!apps || !profile) return <Loading />;
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  const { percent, missing } = profileCompleteness(profile);

  return (
    <section className="dashboard-view">
      <PageHeading eyebrow={<><FileText className="h-3 w-3" /> Candidate space</>} title={`Hello, ${user?.name.split(" ")[0]}`} subtitle="Here’s where your job search stands."
        action={<Button asChild className="post-role-button"><Link to="/jobs">Find jobs <ArrowUpRight className="h-4 w-4" /></Link></Button>} />

      <div className="stat-grid">
        <article className="recruiter-stat"><span className="stat-icon stat-sky"><FileText /></span><div><span>APPLIED</span><strong>{apps.length}</strong><small>total applications</small></div></article>
        <article className="recruiter-stat"><span className="stat-icon stat-leaf"><CheckCircle2 /></span><div><span>SHORTLISTED</span><strong>{count("shortlisted")}</strong><small>moving forward</small></div></article>
        <article className="recruiter-stat"><span className="stat-icon stat-sun"><Users /></span><div><span>INTERVIEWS</span><strong>{count("interview")}</strong><small>scheduled / invited</small></div></article>
      </div>

      {percent < 100 && (
        <div className="panel panel-body mb-4">
          <div className="mb-2 flex items-center justify-between"><h2>Profile {percent}% complete</h2><Link to="/candidate/profile" className="link text-xs">Complete profile</Link></div>
          <div className="progress-track"><div style={{ width: `${percent}%` }} /></div>
          <p className="mt-2 text-xs text-muted-foreground">Still missing: {missing.join(", ")}.</p>
        </div>
      )}

      <div className="panel">
        <div className="section-bar"><h2>Recent applications</h2><Link to="/candidate/applications" className="link text-xs">View all</Link></div>
        {apps.length === 0 ? <Empty title="Your next step starts with one application." action={<Button asChild className="apply-button"><Link to="/jobs">Explore open roles</Link></Button>} /> :
          apps.slice(0, 5).map((a) => (
            <div className="list-row" key={a._id}>
              <div className="flex items-center gap-3">
                <CompanyMark name={a.jobId.companyId?.name ?? "?"} logoUrl={a.jobId.companyId?.logoUrl} />
                <div className="meta"><strong>{a.jobId.title}</strong><span>{a.jobId.companyId?.name} · applied {timeAgo(a.createdAt)}</span></div>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
      </div>
    </section>
  );
}

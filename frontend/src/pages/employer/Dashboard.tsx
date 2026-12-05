import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, BriefcaseBusiness, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Empty, Loading, PageHeading } from "@/components/Shared";
import { useAuth } from "@/context/AuthContext";
import { api, errorMessage } from "@/lib/api";
import { JOB_TYPES, formatDate, label } from "@/lib/format";
import type { Company, Job } from "@/lib/types";

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [company, setCompany] = useState<Company | null | undefined>(undefined);

  const load = () => api.get<{ jobs: Job[] }>("/jobs/mine/list").then((d) => setJobs(d.jobs)).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => {
    load();
    api.get<{ company: Company | null }>("/company/me").then((d) => setCompany(d.company));
  }, []);

  async function setStatus(job: Job, status: "published" | "closed") {
    try {
      await api.put(`/jobs/${job._id}`, { status });
      toast.success(status === "closed" ? "Job closed" : "Job re-opened");
      load();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  async function remove(job: Job) {
    if (!confirm(`Delete "${job.title}"?`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success("Job deleted");
      load();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  if (!jobs || company === undefined) return <Loading />;
  const open = jobs.filter((j) => j.status === "published" && new Date(j.deadline) >= new Date()).length;
  const total = jobs.reduce((n, j) => n + (j.applicantCount ?? 0), 0);
  const fresh = jobs.reduce((n, j) => n + (j.newCount ?? 0), 0);

  return (
    <section className="dashboard-view">
      <PageHeading eyebrow={<><BriefcaseBusiness className="h-3 w-3" /> Employer space</>} title={`Welcome, ${user?.name.split(" ")[0]}`}
        subtitle={company ? `Managing hiring for ${company.name}.` : "Create your company profile to start hiring."}
        action={company ? <Button asChild className="post-role-button"><Link to="/employer/jobs/new"><Plus className="h-4 w-4" /> Post a role</Link></Button> : undefined} />

      {!company ? (
        <Empty title="Set up your company first" text="Candidates need to know who’s hiring before you can post a job."
          action={<Button asChild className="apply-button"><Link to="/employer/company">Create company profile</Link></Button>} />
      ) : (
        <>
          <div className="stat-grid">
            <article className="recruiter-stat"><span className="stat-icon stat-leaf"><BriefcaseBusiness /></span><div><span>OPEN ROLES</span><strong>{open}</strong><small>{jobs.length} total posted</small></div></article>
            <article className="recruiter-stat"><span className="stat-icon stat-sky"><Users /></span><div><span>APPLICANTS</span><strong>{total}</strong><small>across all roles</small></div></article>
            <article className="recruiter-stat"><span className="stat-icon stat-sun"><Users /></span><div><span>NEW</span><strong>{fresh}</strong><small>waiting for a first look</small></div></article>
            <article className="recruiter-stat"><span className="stat-icon stat-leaf"><BadgeCheck /></span><div><span>VERIFICATION</span>
              <strong style={{ fontSize: 15 }}>{company.isVerified ? "Verified" : "Pending"}</strong><small>{company.isVerified ? "Badge shown on listings" : "Optional, set by admin"}</small></div></article>
          </div>

          <div className="panel">
            <div className="section-bar"><h2>Your openings</h2></div>
            {jobs.length === 0 ? <Empty title="No openings yet" action={<Button asChild className="apply-button"><Link to="/employer/jobs/new">Post your first role</Link></Button>} /> : jobs.map((j) => {
              const expired = new Date(j.deadline) < new Date();
              return (
                <div className="list-row" key={j._id}>
                  <div className="meta">
                    <strong><Link to={`/jobs/${j._id}`} className="hover:underline">{j.title}</Link></strong>
                    <span>{label(JOB_TYPES, j.jobType)} · {j.location} · deadline {formatDate(j.deadline)}</span>
                    <small>
                      <span className={j.status === "published" && !expired ? "pill-verified" : "pill-warn"}>{expired && j.status === "published" ? "expired" : j.status}</span>
                      {j.isReported && <span className="pill-warn ml-2">reported</span>}
                    </small>
                  </div>
                  <div className="row-actions">
                    <Button asChild variant="outline" size="sm"><Link to={`/employer/jobs/${j._id}/applicants`}>Applicants ({j.applicantCount ?? 0}{j.newCount ? `, ${j.newCount} new` : ""})</Link></Button>
                    <Button asChild variant="ghost" size="sm"><Link to={`/employer/jobs/${j._id}/edit`}>Edit</Link></Button>
                    {j.status === "closed" ? <Button variant="ghost" size="sm" onClick={() => setStatus(j, "published")}>Re-open</Button>
                      : <Button variant="ghost" size="sm" onClick={() => setStatus(j, "closed")}>Close</Button>}
                    {!j.applicantCount && <Button variant="ghost" size="sm" onClick={() => remove(j)}>Delete</Button>}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

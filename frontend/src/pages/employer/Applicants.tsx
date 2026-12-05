import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Empty, Loading, PageHeading, StatusBadge } from "@/components/Shared";
import { api, errorMessage } from "@/lib/api";
import { STATUS_LABEL, initials, timeAgo, toneFor } from "@/lib/format";
import type { AppStatus, Application } from "@/lib/types";

const FILTERS: ("all" | AppStatus)[] = ["all", "applied", "shortlisted", "interview", "rejected"];

export default function Applicants() {
  const { jobId } = useParams();
  const [data, setData] = useState<{ job: { title: string }; applications: Application[] } | null>(null);
  const [filter, setFilter] = useState<"all" | AppStatus>("all");

  const load = () => api.get<NonNullable<typeof data>>(`/applications/job/${jobId}`).then(setData).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [jobId]);

  async function setStatus(a: Application, status: AppStatus) {
    try {
      await api.patch(`/applications/${a._id}`, { status });
      toast.success(`${a.candidateId.name} marked as ${STATUS_LABEL[status].toLowerCase()}`);
      load();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  if (!data) return <Loading />;
  const shown = data.applications.filter((a) => filter === "all" || a.status === filter);

  return (
    <section className="dashboard-view">
      <PageHeading title={data.job.title} subtitle={`${data.applications.length} applicant${data.applications.length === 1 ? "" : "s"}`}
        action={<Button asChild variant="outline"><Link to="/employer/dashboard">Back to dashboard</Link></Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : STATUS_LABEL[f]} ({f === "all" ? data.applications.length : data.applications.filter((a) => a.status === f).length})
          </Button>
        ))}
      </div>

      {shown.length === 0 ? <Empty title="No applicants here yet" /> : (
        <div className="panel">
          {shown.map((a) => (
            <div className="list-row" key={a._id}>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className={`candidate-avatar avatar-${toneFor(a.candidateId.name) === "ink" ? "leaf" : toneFor(a.candidateId.name)}`}>{initials(a.candidateId.name)}</span>
                <div className="meta">
                  <strong>{a.candidateId.name}</strong>
                  <span>{a.profile?.headline || a.candidateId.email}</span>
                  <small>{a.profile?.skills?.slice(0, 5).join(" · ")} {a.profile?.skills?.length ? "·" : ""} applied {timeAgo(a.createdAt)}</small>
                </div>
              </div>
              <div className="row-actions">
                <StatusBadge status={a.status} />
                {a.status === "applied" && <Button size="sm" variant="outline" onClick={() => setStatus(a, "shortlisted")}>Shortlist</Button>}
                {a.status === "shortlisted" && <Button size="sm" variant="outline" onClick={() => setStatus(a, "interview")}>Invite to interview</Button>}
                {a.status !== "rejected" && <Button size="sm" variant="ghost" onClick={() => setStatus(a, "rejected")}>Reject</Button>}
                <Button asChild size="sm"><Link to={`/employer/applications/${a._id}`}>View profile</Link></Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

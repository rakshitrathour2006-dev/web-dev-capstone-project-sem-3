import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CompanyMark, Empty, Loading, PageHeading, StatusBadge } from "@/components/Shared";
import { api, errorMessage, fileUrl } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Application } from "@/lib/types";

export default function MyApplications() {
  const [apps, setApps] = useState<Application[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<{ applications: Application[] }>("/applications/mine").then((d) => setApps(d.applications)).catch((e) => setError(errorMessage(e)));
  }, []);

  return (
    <section className="dashboard-view">
      <PageHeading title="My applications" subtitle="Track every role you’ve applied for. You’ll be notified when a recruiter changes your status." />
      {error && <p className="field-error">{error}</p>}
      {!apps ? <Loading /> : apps.length === 0 ? (
        <Empty title="No applications yet" text="When you apply to a role, it shows up here." action={<Button asChild className="apply-button"><Link to="/jobs">Explore open roles</Link></Button>} />
      ) : (
        <div className="panel">
          {apps.map((a) => (
            <div className="list-row" key={a._id}>
              <div className="flex items-center gap-3">
                <CompanyMark name={a.jobId.companyId?.name ?? "?"} logoUrl={a.jobId.companyId?.logoUrl} />
                <div className="meta">
                  <strong><Link to={`/jobs/${a.jobId._id}`} className="hover:underline">{a.jobId.title}</Link></strong>
                  <span>{a.jobId.companyId?.name} · {a.jobId.location}</span>
                  <small>Applied {formatDate(a.createdAt)} · <a className="link" href={fileUrl(a.resumeUrl)} target="_blank" rel="noreferrer">resume sent</a></small>
                </div>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

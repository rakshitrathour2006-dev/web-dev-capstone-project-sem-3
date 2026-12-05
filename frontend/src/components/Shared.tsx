import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock3, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fileUrl } from "@/lib/api";
import { JOB_TYPES, STATUS_LABEL, WORK_MODES, formatDate, label, toneFor } from "@/lib/format";
import type { AppStatus, Job } from "@/lib/types";

const STATUS_CLASS: Record<AppStatus, string> = {
  applied: "status-submitted",
  shortlisted: "status-shortlisted",
  interview: "status-interview",
  rejected: "status-declined",
};

export function StatusBadge({ status }: { status: AppStatus }) {
  return (
    <Badge variant="secondary" className={`status-badge ${STATUS_CLASS[status]}`}>
      <span />
      {STATUS_LABEL[status]}
    </Badge>
  );
}

export function CompanyMark({ name, logoUrl, large }: { name: string; logoUrl?: string | undefined; large?: boolean }) {
  const cls = `company-mark ${large ? "company-mark-large" : ""} mark-${toneFor(name)}`;
  if (logoUrl) return <img src={fileUrl(logoUrl)} alt={name} className={`${cls} object-cover`} />;
  return <span className={cls}>{name.slice(0, 2).toLowerCase()}</span>;
}

export function JobCard({ job }: { job: Job }) {
  const c = job.companyId;
  return (
    <article className="job-card">
      <Link to={`/jobs/${job._id}`} className="job-card-main" aria-label={`View ${job.title} at ${c.name}`}>
        <CompanyMark name={c.name} logoUrl={c.logoUrl} />
        <span className="job-card-copy">
          <span className="job-card-heading">
            <strong>{job.title}</strong>
            <small>
              {c.name}
              {c.isVerified && <BadgeCheck className="ml-1 inline h-3 w-3 text-primary" aria-label="Verified" />}
            </small>
          </span>
          <span className="job-card-tags">
            <span className="job-tag"><MapPin aria-hidden="true" />{job.location}</span>
            <span className="job-tag">{label(WORK_MODES, job.workMode)}</span>
            <span className="job-tag">{label(JOB_TYPES, job.jobType)}</span>
          </span>
          <span className="job-card-footer">
            <strong>{job.stipendOrSalary}</strong>
            <span><Clock3 aria-hidden="true" />Apply by {formatDate(job.deadline)}</span>
          </span>
        </span>
      </Link>
    </article>
  );
}

export function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow?: ReactNode; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="dashboard-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}<span>.</span></h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty-dashboard">
      <h3>{title}</h3>
      {text && <p className="mt-2 text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const Loading = () => <p className="p-8 text-center text-sm text-muted-foreground">Loading…</p>;

export function Field({ label: text, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{text}{hint && <em>{hint}</em>}</span>
      {children}
    </label>
  );
}

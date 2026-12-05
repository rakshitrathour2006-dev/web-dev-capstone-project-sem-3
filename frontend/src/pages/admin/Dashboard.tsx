import { useEffect, useState } from "react";
import { BadgeCheck, Building2, Flag, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, Loading, PageHeading } from "@/components/Shared";
import { api, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AdminUser, Company, Job } from "@/lib/types";

type Stats = Record<"candidates" | "employers" | "companies" | "unverifiedCompanies" | "jobs" | "openJobs" | "applications" | "reportedJobs", number>;

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const loadStats = () => api.get<Stats>("/admin/stats").then(setStats).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { loadStats(); }, []);

  const items: [string, number | undefined, string][] = [
    ["CANDIDATES", stats?.candidates, "registered"],
    ["EMPLOYERS", stats?.employers, `${stats?.companies ?? 0} companies`],
    ["OPEN JOBS", stats?.openJobs, `${stats?.jobs ?? 0} total`],
    ["APPLICATIONS", stats?.applications, "submitted"],
    ["TO VERIFY", stats?.unverifiedCompanies, "companies"],
    ["REPORTED", stats?.reportedJobs, "listings"],
  ];

  return (
    <section className="dashboard-view">
      <PageHeading title="Admin console" subtitle="Manage users, verify companies and moderate reported listings." />
      <div className="stat-grid">
        {items.map(([t, v, s]) => (
          <article className="recruiter-stat" key={t}><div><span>{t}</span><strong>{v ?? "–"}</strong><small>{s}</small></div></article>
        ))}
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users"><Users className="mr-1 h-3 w-3" /> Users</TabsTrigger>
          <TabsTrigger value="companies"><Building2 className="mr-1 h-3 w-3" /> Companies</TabsTrigger>
          <TabsTrigger value="reports"><Flag className="mr-1 h-3 w-3" /> Reported jobs</TabsTrigger>
        </TabsList>
        <TabsContent value="users"><UsersTab /></TabsContent>
        <TabsContent value="companies"><CompaniesTab onChange={loadStats} /></TabsContent>
        <TabsContent value="reports"><ReportsTab onChange={loadStats} /></TabsContent>
      </Tabs>
    </section>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");

  const load = () => api.get<{ users: AdminUser[] }>(`/admin/users?role=${role}&q=${encodeURIComponent(q)}`).then((d) => setUsers(d.users)).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [role]);

  async function toggle(u: AdminUser) {
    try {
      await api.patch(`/admin/users/${u._id}/active`, { isActive: !u.isActive });
      toast.success(u.isActive ? "User deactivated" : "User activated");
      load();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  return (
    <div className="panel mt-3">
      <div className="section-bar">
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <input className="portal-select w-56!" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="portal-select w-40!" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option><option value="candidate">Candidates</option><option value="employer">Employers</option><option value="admin">Admins</option>
          </select>
          <Button type="submit" variant="outline">Search</Button>
        </form>
      </div>
      {!users ? <Loading /> : users.length === 0 ? <Empty title="No users found" /> : users.map((u) => (
        <div className="list-row" key={u._id}>
          <div className="meta"><strong>{u.name} <span className="pill-verified">{u.role}</span></strong><span>{u.email} · joined {formatDate(u.createdAt)}</span></div>
          <div className="row-actions">
            {!u.isActive && <span className="pill-warn">deactivated</span>}
            {u.role !== "admin" && <Button size="sm" variant="outline" onClick={() => toggle(u)}>{u.isActive ? "Deactivate" : "Activate"}</Button>}
          </div>
        </div>
      ))}
    </div>
  );
}

function CompaniesTab({ onChange }: { onChange: () => void }) {
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [filter, setFilter] = useState("");

  const load = () => api.get<{ companies: Company[] }>(`/admin/companies?verified=${filter}`).then((d) => setCompanies(d.companies)).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filter]);

  async function verify(c: Company) {
    try {
      await api.patch(`/admin/companies/${c._id}/verify`, { isVerified: !c.isVerified });
      toast.success(c.isVerified ? "Verification removed" : "Company verified");
      load();
      onChange();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  return (
    <div className="panel mt-3">
      <div className="section-bar">
        <select className="portal-select w-48!" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All companies</option><option value="false">Awaiting verification</option><option value="true">Verified</option>
        </select>
      </div>
      {!companies ? <Loading /> : companies.length === 0 ? <Empty title="No companies" /> : companies.map((c) => (
        <div className="list-row" key={c._id}>
          <div className="meta">
            <strong>{c.name} {c.isVerified && <BadgeCheck className="inline h-3 w-3 text-primary" />}</strong>
            <span>{c.location} {c.website && <>· <a className="link" href={c.website} target="_blank" rel="noreferrer">{c.website}</a></>}</span>
            <small>Owner: {c.employerId?.name} ({c.employerId?.email}) · Contact: {c.recruiterDetails.contactEmail}</small>
          </div>
          <Button size="sm" variant={c.isVerified ? "ghost" : "default"} onClick={() => verify(c)}>{c.isVerified ? "Remove verification" : "Verify"}</Button>
        </div>
      ))}
    </div>
  );
}

function ReportsTab({ onChange }: { onChange: () => void }) {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const load = () => api.get<{ jobs: Job[] }>("/admin/jobs/reported").then((d) => setJobs(d.jobs)).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { load(); }, []);

  async function moderate(job: Job, action: "dismiss" | "close" | "remove") {
    if (action === "remove" && !confirm(`Permanently remove "${job.title}" and its applications?`)) return;
    try {
      await api.patch(`/admin/jobs/${job._id}/moderate`, { action });
      toast.success("Done");
      load();
      onChange();
    } catch (e) { toast.error(errorMessage(e)); }
  }

  return (
    <div className="panel mt-3">
      {!jobs ? <Loading /> : jobs.length === 0 ? <Empty title="No reported listings" text="Nice and quiet." /> : jobs.map((j) => (
        <div className="list-row" key={j._id}>
          <div className="meta">
            <strong>{j.title} <span className="pill-warn">{j.status}</span></strong>
            <span>{j.companyId?.name}</span>
            <small>Reason: {j.reportReason}</small>
          </div>
          <div className="row-actions">
            <Button size="sm" variant="outline" onClick={() => moderate(j, "dismiss")}>Dismiss report</Button>
            <Button size="sm" variant="outline" onClick={() => moderate(j, "close")}>Close job</Button>
            <Button size="sm" variant="ghost" onClick={() => moderate(j, "remove")}>Remove</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

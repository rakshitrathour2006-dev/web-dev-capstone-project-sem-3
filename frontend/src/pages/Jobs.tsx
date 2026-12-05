import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JobCard, Loading } from "@/components/Shared";
import { api, errorMessage } from "@/lib/api";
import { JOB_TYPES, LEVELS, WORK_MODES } from "@/lib/format";
import type { Job } from "@/lib/types";

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<{ jobs: Job[]; total: number; page: number; pages: number } | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [loc, setLoc] = useState(params.get("location") ?? "");
  const [skills, setSkills] = useState(params.get("skills") ?? "");

  const query = params.toString();
  useEffect(() => {
    setData(null);
    setError("");
    api.get<NonNullable<typeof data>>(`/jobs?${query}`).then(setData).catch((e) => setError(errorMessage(e)));
  }, [query]);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams(params);
    for (const [k, v] of [["q", q], ["location", loc], ["skills", skills]] as const) v.trim() ? next.set(k, v.trim()) : next.delete(k);
    next.delete("page");
    setParams(next);
  }

  const clear = () => { setQ(""); setLoc(""); setSkills(""); setParams({}); };
  const jobType = params.get("jobType") ?? "";
  const workMode = params.get("workMode") ?? "";
  const level = params.get("experienceLevel") ?? "";

  return (
    <>
      <h1 className="page-title">Find jobs &amp; internships<span>.</span></h1>
      <form className="search-panel mt-5" onSubmit={submit}>
        <label className="search-field search-field-keyword">
          <Search aria-hidden="true" />
          <Input aria-label="Keyword" placeholder="Title, company or skill" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <span className="search-divider" />
        <label className="search-field search-field-location">
          <MapPin aria-hidden="true" />
          <Input aria-label="Location" placeholder="City" value={loc} onChange={(e) => setLoc(e.target.value)} />
        </label>
        <Button type="submit" className="search-submit"><Search aria-hidden="true" /> Search</Button>
      </form>

      <div className="workspace-2">
        <aside className="filter-sidebar form-stack">
          <div className="sidebar-title"><Filter aria-hidden="true" /><h2>Refine your search</h2></div>
          <label className="field"><span className="field-label">Type</span>
            <select value={jobType} onChange={(e) => setParam("jobType", e.target.value)}>
              <option value="">All types</option>
              {JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
          <label className="field"><span className="field-label">Work mode</span>
            <select value={workMode} onChange={(e) => setParam("workMode", e.target.value)}>
              <option value="">Remote / hybrid / on-site</option>
              {WORK_MODES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
          <label className="field"><span className="field-label">Experience</span>
            <select value={level} onChange={(e) => setParam("experienceLevel", e.target.value)}>
              <option value="">Any</option>
              {LEVELS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="field"><span className="field-label">Skills<em>comma separated</em></span>
            <input value={skills} placeholder="React, Node.js" onChange={(e) => setSkills(e.target.value)}
              onBlur={() => setParam("skills", skills.trim())} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), setParam("skills", skills.trim()))} />
          </label>
          <Button variant="outline" onClick={clear}>Clear filters</Button>
        </aside>

        <div className="results-column">
          {error && <p className="field-error">{error}</p>}
          {!data && !error && <Loading />}
          {data && (
            <>
              <div className="results-toolbar"><div><h2>Open roles <span>{data.total}</span></h2></div></div>
              {data.jobs.length === 0 ? (
                <div className="empty-results"><h3>No roles match just yet</h3><p>Try a different keyword or clear a filter.</p></div>
              ) : (
                <div className="job-card-list">{data.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
              )}
              {data.pages > 1 && (
                <div className="pager">
                  <Button variant="outline" disabled={data.page <= 1} onClick={() => setParam("page", String(data.page - 1))}>Previous</Button>
                  <span>Page {data.page} of {data.pages}</span>
                  <Button variant="outline" disabled={data.page >= data.pages} onClick={() => setParam("page", String(data.page + 1))}>Next</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

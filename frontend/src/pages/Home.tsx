import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, MapPin, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JobCard, Loading } from "@/components/Shared";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Job } from "@/lib/types";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState<Job[] | null>(null);

  useEffect(() => {
    api.get<{ jobs: Job[] }>("/jobs?limit=6").then((d) => setJobs(d.jobs)).catch(() => setJobs([]));
  }, []);

  function search(e: FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (location.trim()) p.set("location", location.trim());
    navigate(`/jobs?${p.toString()}`);
  }

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow"><Sparkles aria-hidden="true" /> A little closer to what’s next</p>
          <h1 className="page-title">Find work that fits <span>your next chapter.</span></h1>
          <p className="page-subtitle">Internships and first jobs from teams that make room to learn.</p>
          {!user && (
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild className="apply-button"><Link to="/register">I’m a student / candidate</Link></Button>
              <Button asChild variant="outline" className="apply-button bg-transparent! text-foreground!"><Link to="/register?role=employer">I’m hiring</Link></Button>
            </div>
          )}
        </div>
      </section>

      <form className="search-panel" onSubmit={search}>
        <label className="search-field search-field-keyword">
          <Search aria-hidden="true" />
          <Input aria-label="Job title, company, or skill" placeholder="Job title, company, or skill" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <span className="search-divider" />
        <label className="search-field search-field-location">
          <MapPin aria-hidden="true" />
          <Input aria-label="City" placeholder="City" value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <Button type="submit" className="search-submit"><Search aria-hidden="true" /> Search jobs</Button>
      </form>

      <div className="section-bar mt-8 px-0!"><h2>Latest openings</h2><Link to="/jobs" className="link text-sm">See all <ArrowUpRight className="inline h-3 w-3" /></Link></div>
      {jobs === null ? <Loading /> : jobs.length === 0 ? (
        <p className="py-8 text-sm text-muted-foreground">No openings yet. Employers can post the first one!</p>
      ) : (
        <div className="cards-grid mt-3">{jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
      )}

      <section className="stat-grid mt-10">
        {[
          ["1. Build your profile", "Add your skills, education and a PDF resume once."],
          ["2. Search and apply", "Filter by type, location and skills, then apply in a minute."],
          ["3. Track every step", "See shortlisted / interview / rejected updates as they happen."],
        ].map(([t, d]) => (
          <article className="recruiter-stat" key={t}><div><strong style={{ fontSize: 15 }}>{t}</strong><small>{d}</small></div></article>
        ))}
      </section>
    </>
  );
}

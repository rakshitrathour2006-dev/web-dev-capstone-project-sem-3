import type { AppStatus, ExperienceLevel, JobType, WorkMode } from "./types";

export const JOB_TYPES: { value: JobType; label: string }[] = [
  { value: "full-time", label: "Full-time" },
  { value: "internship", label: "Internship" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
];
export const WORK_MODES: { value: WorkMode; label: string }[] = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "on-site", label: "On-site" },
];
export const LEVELS: ExperienceLevel[] = ["fresher", "0-1 years", "1-3 years", "3+ years"];

export const STATUS_LABEL: Record<AppStatus, string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  interview: "Interview",
  rejected: "Rejected",
};

export const label = (list: { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;

export function formatDate(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function timeAgo(value: string) {
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return days < 30 ? `${days} day${days > 1 ? "s" : ""} ago` : formatDate(value);
}

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

const TONES = ["leaf", "sky", "sun", "rose", "ink"] as const;
export const toneFor = (name: string) => TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length]!;

// Input type="date" wants yyyy-mm-dd
export const toDateInput = (value?: string) => (value ? new Date(value).toISOString().slice(0, 10) : "");

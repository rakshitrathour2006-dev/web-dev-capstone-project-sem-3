export type Role = "candidate" | "employer" | "admin";
export type JobType = "full-time" | "internship" | "part-time" | "contract";
export type WorkMode = "remote" | "on-site" | "hybrid";
export type ExperienceLevel = "fresher" | "0-1 years" | "1-3 years" | "3+ years";
export type JobStatus = "draft" | "published" | "closed";
export type AppStatus = "applied" | "shortlisted" | "interview" | "rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isApproved: boolean;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Company {
  _id: string;
  name: string;
  description: string;
  website?: string;
  logoUrl?: string;
  location?: string;
  isVerified: boolean;
  recruiterDetails: { name: string; designation?: string; contactEmail: string; contactPhone?: string };
  employerId?: { _id: string; name: string; email: string; isActive: boolean };
}

export type CompanyLite = Pick<Company, "_id" | "name" | "isVerified"> & Partial<Company>;

export interface Job {
  _id: string;
  companyId: CompanyLite;
  title: string;
  description: string;
  jobType: JobType;
  workMode: WorkMode;
  location: string;
  stipendOrSalary: string;
  experienceLevel: ExperienceLevel;
  skillsRequired: string[];
  eligibility?: string;
  deadline: string;
  status: JobStatus;
  isReported?: boolean;
  reportReason?: string;
  createdAt: string;
  // only on /jobs/mine/list
  applicantCount?: number;
  newCount?: number;
}

export interface Education {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startYear?: number | string;
  endYear?: number | string;
  gradeOrCgpa?: string;
}

export interface Experience {
  title: string;
  organization?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
}

export interface CandidateProfile {
  phone?: string;
  location?: string;
  headline?: string;
  education: Education[];
  skills: string[];
  experience: Experience[];
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  resumePdfUrl?: string;
}

export interface Application {
  _id: string;
  jobId: Job;
  candidateId: { _id: string; name: string; email: string };
  resumeUrl: string;
  coverNote: string;
  status: AppStatus;
  recruiterNotes?: string;
  createdAt: string;
  profile?: Pick<CandidateProfile, "headline" | "skills" | "location"> | null;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link: string;
  createdAt: string;
}

import { Route, Routes } from "react-router-dom";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";

import Home from "@/pages/Home";
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Notifications from "@/pages/Notifications";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/NotFound";

import CandidateDashboard from "@/pages/candidate/Dashboard";
import CandidateProfile from "@/pages/candidate/Profile";
import MyApplications from "@/pages/candidate/Applications";

import EmployerDashboard from "@/pages/employer/Dashboard";
import CompanyProfile from "@/pages/employer/Company";
import JobForm from "@/pages/employer/JobForm";
import Applicants from "@/pages/employer/Applicants";
import ApplicationDetail from "@/pages/employer/ApplicationDetail";

import AdminDashboard from "@/pages/admin/Dashboard";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Any logged-in user */}
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        {/* Candidate */}
        <Route path="/candidate/dashboard" element={<ProtectedRoute allowedRoles={["candidate"]}><CandidateDashboard /></ProtectedRoute>} />
        <Route path="/candidate/profile" element={<ProtectedRoute allowedRoles={["candidate"]}><CandidateProfile /></ProtectedRoute>} />
        <Route path="/candidate/applications" element={<ProtectedRoute allowedRoles={["candidate"]}><MyApplications /></ProtectedRoute>} />

        {/* Employer */}
        <Route path="/employer/dashboard" element={<ProtectedRoute allowedRoles={["employer"]}><EmployerDashboard /></ProtectedRoute>} />
        <Route path="/employer/company" element={<ProtectedRoute allowedRoles={["employer"]}><CompanyProfile /></ProtectedRoute>} />
        <Route path="/employer/jobs/new" element={<ProtectedRoute allowedRoles={["employer"]}><JobForm /></ProtectedRoute>} />
        <Route path="/employer/jobs/:id/edit" element={<ProtectedRoute allowedRoles={["employer"]}><JobForm /></ProtectedRoute>} />
        <Route path="/employer/jobs/:jobId/applicants" element={<ProtectedRoute allowedRoles={["employer"]}><Applicants /></ProtectedRoute>} />
        <Route path="/employer/applications/:id" element={<ProtectedRoute allowedRoles={["employer"]}><ApplicationDetail /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

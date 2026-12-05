import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, BriefcaseBusiness, LogOut } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { api, getDashboardPath } from "@/lib/api";
import { initials } from "@/lib/format";

const NAV: Record<string, { to: string; text: string }[]> = {
  guest: [{ to: "/jobs", text: "Find work" }],
  candidate: [
    { to: "/jobs", text: "Find work" },
    { to: "/candidate/dashboard", text: "Dashboard" },
    { to: "/candidate/applications", text: "My applications" },
    { to: "/candidate/profile", text: "Profile & resume" },
  ],
  employer: [
    { to: "/employer/dashboard", text: "Dashboard" },
    { to: "/employer/jobs/new", text: "Post a job" },
    { to: "/employer/company", text: "Company" },
    { to: "/jobs", text: "Browse jobs" },
  ],
  admin: [
    { to: "/admin/dashboard", text: "Admin dashboard" },
    { to: "/jobs", text: "Browse jobs" },
  ],
};

function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const location = useLocation();

  // Refresh the unread count on every page change and every 30 seconds
  useEffect(() => {
    let alive = true;
    const load = () =>
      api.get<{ unreadCount: number }>("/notifications").then((d) => alive && setUnread(d.unreadCount)).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [location.pathname]);

  return (
    <Button asChild variant="ghost" size="icon" className="icon-button relative" title="Notifications">
      <Link to="/notifications" aria-label={`Notifications (${unread} unread)`}>
        <Bell aria-hidden="true" />
        {unread > 0 && <span className="nav-count bell-count">{unread > 9 ? "9+" : unread}</span>}
      </Link>
    </Button>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const links = NAV[user?.role ?? "guest"] ?? NAV["guest"]!;

  return (
    <div className="portal-shell">
      <header className="portal-topbar">
        <div className="topbar-inner">
          <Link to={user ? getDashboardPath(user.role) : "/"} className="brand-lockup" aria-label="HireNest home">
            <span className="brand-mark"><BriefcaseBusiness aria-hidden="true" /></span>
            <span className="brand-name">HireNest<span>.</span></span>
          </Link>

          <nav className="primary-nav" aria-label="Main navigation">
            {links.map((l) => {
              const active = pathname === l.to || (l.to !== "/" && pathname.startsWith(`${l.to}/`));
              return (
                <Button asChild variant="ghost" key={l.to} className={`portal-nav-link ${active ? "is-active" : ""}`}>
                  <Link to={l.to}>{l.text}</Link>
                </Button>
              );
            })}
          </nav>

          <div className="topbar-actions">
            {user ? (
              <>
                <NotificationBell />
                <Button asChild variant="outline" className="sign-in-button">
                  <Link to="/settings" title="Settings">
                    <span className="user-initial">{initials(user.name)}</span>
                    <span>{user.name.split(" ")[0]}</span>
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" className="icon-button" title="Sign out" aria-label="Sign out"
                  onClick={() => { logout(); navigate("/"); }}>
                  <LogOut aria-hidden="true" />
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" className="portal-nav-link"><Link to="/login">Sign in</Link></Button>
                <Button asChild className="post-role-button"><Link to="/register">Create account</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="page-main">
        <Outlet />
      </main>

      <footer className="portal-footer">
        <div className="footer-brand"><span className="brand-mark"><BriefcaseBusiness aria-hidden="true" /></span><strong>HireNest</strong></div>
        <span>Thoughtful work starts with a good first step.</span>
      </footer>
      <Toaster richColors position="bottom-right" />
    </div>
  );
}

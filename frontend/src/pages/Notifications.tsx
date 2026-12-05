import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Empty, Loading, PageHeading } from "@/components/Shared";
import { api, errorMessage } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { AppNotification } from "@/lib/types";
import { toast } from "sonner";

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[] | null>(null);

  const load = () => api.get<{ notifications: AppNotification[] }>("/notifications").then((d) => setItems(d.notifications)).catch((e) => toast.error(errorMessage(e)));
  useEffect(() => { load(); }, []);

  async function open(n: AppNotification) {
    if (!n.isRead) {
      await api.patch(`/notifications/${n._id}/read`).catch(() => {});
      setItems((cur) => cur && cur.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
    }
    if (n.link) navigate(n.link);
  }

  async function markAll() {
    await api.patch("/notifications/read-all");
    load();
  }

  const unread = items?.filter((n) => !n.isRead).length ?? 0;
  return (
    <section className="dashboard-view">
      <PageHeading title="Notifications" subtitle="Status changes, new applicants and admin updates."
        action={unread > 0 ? <Button variant="outline" onClick={markAll}>Mark all as read ({unread})</Button> : undefined} />
      {!items ? <Loading /> : items.length === 0 ? <Empty title="You’re all caught up" text="New notifications will show up here." /> : (
        <div className="panel">
          {items.map((n) => (
            <button key={n._id} onClick={() => open(n)} className={`list-row w-full text-left ${n.isRead ? "" : "row-unread"}`}>
              <div className="meta"><strong>{n.title}</strong><span>{n.message}</span></div>
              <small className="text-muted-foreground">{timeAgo(n.createdAt)}</small>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

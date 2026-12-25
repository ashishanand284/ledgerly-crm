"use client";
import React, { useEffect, useState } from "react";
import notificationService from "@/lib/notificationService";
import { formatDate } from "@/lib/utils-app";
import { BellRing, CheckCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const TYPE_STYLE = {
  upcoming: "border-amber-200 bg-amber-50 text-amber-900",
  due: "border-blue-200 bg-blue-50 text-blue-900",
  overdue: "border-red-200 bg-red-50 text-red-900",
};

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getAll();
      if (res.success) setItems(res.data.notifications);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const runNow = async () => {
    const res = await notificationService.runScheduler();
    if (res.success) toast.success(`Scheduler ran · ${res.data.created} new reminder${res.data.created === 1 ? "" : "s"}`);
    load();
  };
  const markAll = async () => {
    const res = await notificationService.markAllRead();
    if (res.success) { toast.success("All marked as read"); load(); }
  };

  return (
    <div className="p-8 md:p-12" data-testid="notifications-page">
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="overline">Reminders</div>
          <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Notifications</h1>
          <p className="text-zinc-600 mt-2 text-sm">Reminders are generated automatically each day at 09:00 UTC.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={runNow} data-testid="run-scheduler-button" className="bg-white border border-zinc-200 px-4 py-2 text-sm hover:bg-zinc-50 flex items-center gap-2"><RefreshCw size={14} /> Run now</button>
          <button onClick={markAll} data-testid="mark-all-read-button" className="bg-zinc-950 text-white px-4 py-2 text-sm hover:bg-zinc-800 flex items-center gap-2"><CheckCheck size={14} /> Mark all read</button>
        </div>
      </div>

      <div className="space-y-3" data-testid="notifications-list">
        {loading && <div className="overline">Loading…</div>}
        {!loading && items.length === 0 && (
          <div className="bg-white border border-zinc-200 p-8 text-center text-zinc-500">
            <BellRing size={24} className="mx-auto mb-3 text-zinc-400" />
            No reminders yet. Click &ldquo;Run now&rdquo; to generate today&rsquo;s reminders.
          </div>
        )}
        {items.map((n) => (
          <div key={n.id} className={`border p-4 flex items-start gap-4 ${TYPE_STYLE[n.type] || "bg-white border-zinc-200"}`} data-testid={`notification-${n.id}`}>
            <BellRing size={18} strokeWidth={1.75} className="mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-medium">{n.message}</div>
              <div className="text-xs mt-1 opacity-70">{n.clientName} · {formatDate(n.createdAt)} · {n.type.toUpperCase()}</div>
            </div>
            {!n.read && <span className="overline">New</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

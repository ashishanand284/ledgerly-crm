"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import dashboardService from "@/lib/dashboardService";
import { formatCurrency, formatDate, statusBadgeClass } from "@/lib/utils-app";
import { FilePlus2 } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getSummary()
      .then((res) => {
        if (res.success) {
          setData(res.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-12"><div className="overline">Loading…</div></div>;
  if (!data) return null;

  return (
    <div className="p-8 md:p-12" data-testid="dashboard-page">
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="overline">Overview</div>
          <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Dashboard</h1>
          <p className="text-zinc-600 mt-2 text-sm">
            Snapshot of receivables, overdue invoices and recent activity.
          </p>
        </div>
        <Link
          href="/invoices/new"
          data-testid="dashboard-create-invoice-button"
          className="bg-zinc-950 text-white px-5 py-2.5 text-sm font-medium hover:bg-zinc-800 transition-colors flex items-center gap-2"
        >
          <FilePlus2 size={16} strokeWidth={1.75} /> New Invoice
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border border-zinc-200 bg-white">
        <div className="border-r border-b md:border-b-0 border-zinc-200 p-6" data-testid="kpi-outstanding">
          <div className="overline">Total Outstanding</div>
          <div className="text-3xl font-medium tracking-tight mt-3 mono">{formatCurrency(data.totalOutstanding)}</div>
          <div className="text-xs text-zinc-500 mt-1">Across {data.pendingCount + data.overdueCount} open invoices</div>
        </div>
        <div className="border-r border-b md:border-b-0 border-zinc-200 p-6" data-testid="kpi-overdue">
          <div className="overline text-red-700">Overdue</div>
          <div className="text-3xl font-medium tracking-tight mt-3 mono text-red-700">{data.overdueCount}</div>
          <div className="text-xs text-zinc-500 mt-1">{formatCurrency(data.overdueAmount)} unpaid</div>
        </div>
        <div className="border-r border-zinc-200 p-6" data-testid="kpi-paid-month">
          <div className="overline text-emerald-700">Paid this month</div>
          <div className="text-3xl font-medium tracking-tight mt-3 mono text-emerald-700">{formatCurrency(data.paidThisMonth)}</div>
          <div className="text-xs text-zinc-500 mt-1">Collected since month start</div>
        </div>
        <div className="p-6" data-testid="kpi-pending">
          <div className="overline text-amber-700">Pending</div>
          <div className="text-3xl font-medium tracking-tight mt-3 mono text-amber-700">{data.pendingCount}</div>
          <div className="text-xs text-zinc-500 mt-1">Awaiting payment</div>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="overline">Recent Invoices</div>
            <h2 className="text-2xl tracking-tight font-medium mt-1">Activity</h2>
          </div>
          <Link href="/invoices" data-testid="dashboard-view-all-invoices" className="text-sm font-medium text-zinc-700 hover:text-zinc-950 border-b border-zinc-400">View all</Link>
        </div>
        <div className="border border-zinc-200 bg-white overflow-hidden">
          <table className="w-full text-sm" data-testid="dashboard-recent-table">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-left">
                <th className="px-4 py-3 overline">Client</th>
                <th className="px-4 py-3 overline">Invoice</th>
                <th className="px-4 py-3 overline text-right">Amount</th>
                <th className="px-4 py-3 overline">Due Date</th>
                <th className="px-4 py-3 overline">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentInvoices.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-zinc-500">No invoices yet. Create your first invoice to get started.</td></tr>
              )}
              {data.recentInvoices.map((inv) => (
                <tr key={inv.id} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors">
                  <td className="px-4 py-3 font-medium">{inv.clientName}</td>
                  <td className="px-4 py-3 mono text-xs text-zinc-600">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 text-right mono">{formatCurrency(inv.amount)}</td>
                  <td className="px-4 py-3 text-zinc-700">{formatDate(inv.dueDate)}</td>
                  <td className="px-4 py-3"><span className={statusBadgeClass(inv.status)}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

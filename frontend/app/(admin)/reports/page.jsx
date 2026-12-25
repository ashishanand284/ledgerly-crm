"use client";
import React, { useEffect, useState } from "react";
import reportsService from "@/lib/reportsService";
import { formatCurrency, formatDate } from "@/lib/utils-app";

const TABS = [
  { key: "monthly", label: "Monthly Revenue" },
  { key: "outstanding", label: "Outstanding" },
  { key: "client", label: "Client Summary" },
  { key: "gst", label: "GST Summary" },
  { key: "tds", label: "TDS Summary" },
];

export default function ReportsPage() {
  const [active, setActive] = useState("monthly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setData(null);
    const loadData = async () => {
      let res;
      switch (active) {
        case "monthly":
          res = await reportsService.getMonthlyReport();
          break;
        case "outstanding":
          res = await reportsService.getOutstandingReport();
          break;
        case "client":
          res = await reportsService.getClientSummary();
          break;
        case "gst":
          res = await reportsService.getGstReport();
          break;
        case "tds":
          res = await reportsService.getTdsReport();
          break;
        default:
          res = { success: false };
      }
      if (res.success) setData(res.data);
      setLoading(false);
    };
    loadData();
  }, [active]);

  return (
    <div className="p-8 md:p-12" data-testid="reports-page">
      <div className="mb-10">
        <div className="overline">Analytics</div>
        <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Reports</h1>
        <p className="text-zinc-600 mt-2 text-sm">Revenue, outstanding amounts, client rollups and GST/TDS summaries.</p>
      </div>

      <div className="flex border border-zinc-200 bg-white mb-6 w-fit overflow-x-auto" data-testid="reports-tabs">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setActive(t.key)} data-testid={`report-tab-${t.key}`}
            className={`px-5 py-2 text-sm font-medium border-r last:border-r-0 border-zinc-200 whitespace-nowrap ${active === t.key ? "bg-zinc-950 text-white" : "hover:bg-zinc-50"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="border border-zinc-200 bg-white p-8">
        {loading && <div className="overline">Loading…</div>}
        {!loading && data && active === "monthly" && <Monthly data={data} />}
        {!loading && data && active === "outstanding" && <Outstanding data={data} />}
        {!loading && data && active === "client" && <ClientSummary data={data} />}
        {!loading && data && active === "gst" && <GstReport data={data} />}
        {!loading && data && active === "tds" && <TdsReport data={data} />}
      </div>
    </div>
  );
}

function Monthly({ data }) {
  const invoices = data?.invoices || [];
  return (
    <div data-testid="report-monthly">
      <div className="overline mb-4">{data?.period || 'Monthly Revenue'}</div>
      <table className="w-full text-sm">
        <thead className="bg-zinc-50 border-b border-zinc-200">
          <tr className="text-left">
            <th className="px-4 py-3 overline">Invoice</th>
            <th className="px-4 py-3 overline">Client</th>
            <th className="px-4 py-3 overline">Date</th>
            <th className="px-4 py-3 overline text-right">Base</th>
            <th className="px-4 py-3 overline text-right">GST</th>
            <th className="px-4 py-3 overline text-right">TDS</th>
            <th className="px-4 py-3 overline text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-zinc-500">No data.</td></tr>}
          {invoices.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="px-4 py-3 mono text-xs">{r.invoiceNumber}</td>
              <td className="px-4 py-3">{r.clientName}</td>
              <td className="px-4 py-3">{formatDate(r.invoiceDate)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.baseAmount)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.gstAmount)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.tdsAmount)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.totalAmount)}</td>
            </tr>
          ))}
        </tbody>
        {data?.summary && (
          <tfoot className="bg-zinc-50 border-t border-zinc-200">
            <tr>
              <td colSpan={3} className="px-4 py-3 font-medium">Total</td>
              <td className="px-4 py-3 text-right mono font-medium">{formatCurrency(data.summary.totalBaseAmount)}</td>
              <td className="px-4 py-3 text-right mono font-medium">{formatCurrency(data.summary.totalGst)}</td>
              <td className="px-4 py-3 text-right mono font-medium">{formatCurrency(data.summary.totalTds)}</td>
              <td className="px-4 py-3 text-right mono font-medium">{formatCurrency(data.summary.totalRevenue)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

function Outstanding({ data }) {
  const invoices = data?.invoices || [];
  return (
    <div data-testid="report-outstanding">
      <div className="flex justify-between items-end mb-4">
        <div className="overline">Pending + Overdue</div>
        <div>
          <div className="overline">Total Outstanding</div>
          <div className="text-2xl font-medium mono">{formatCurrency(data?.summary?.totalOutstanding || 0)}</div>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-zinc-50 border-b border-zinc-200">
          <tr className="text-left">
            <th className="px-4 py-3 overline">Invoice</th>
            <th className="px-4 py-3 overline">Client</th>
            <th className="px-4 py-3 overline">Due</th>
            <th className="px-4 py-3 overline text-right">Net Receivable</th>
            <th className="px-4 py-3 overline">Status</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-zinc-500">Nothing outstanding.</td></tr>}
          {invoices.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="px-4 py-3 mono text-xs">{r.invoiceNumber}</td>
              <td className="px-4 py-3">{r.clientName}</td>
              <td className="px-4 py-3">{formatDate(r.dueDate)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.netReceivable)}</td>
              <td className="px-4 py-3"><span className={r.status === "Overdue" ? "badge-overdue" : "badge-pending"}>{r.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClientSummary({ data }) {
  const clients = data?.clients || [];
  return (
    <div data-testid="report-client">
      <div className="overline mb-4">Per Client</div>
      <table className="w-full text-sm">
        <thead className="bg-zinc-50 border-b border-zinc-200">
          <tr className="text-left">
            <th className="px-4 py-3 overline">Client</th>
            <th className="px-4 py-3 overline text-right">Invoices</th>
            <th className="px-4 py-3 overline text-right">Base Amount</th>
            <th className="px-4 py-3 overline text-right">GST</th>
            <th className="px-4 py-3 overline text-right">Revenue</th>
            <th className="px-4 py-3 overline text-right">Outstanding</th>
          </tr>
        </thead>
        <tbody>
          {clients.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">No clients.</td></tr>}
          {clients.map((r) => (
            <tr key={r.clientId} className="border-b border-zinc-100">
              <td className="px-4 py-3 font-medium">{r.clientName}</td>
              <td className="px-4 py-3 text-right mono">{r.totalInvoices}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.totalBaseAmount)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.totalGst)}</td>
              <td className="px-4 py-3 text-right mono text-emerald-700">{formatCurrency(r.totalRevenue)}</td>
              <td className="px-4 py-3 text-right mono text-amber-700">{formatCurrency(r.totalOutstanding)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GstReport({ data }) {
  const invoices = data?.invoices || [];
  return (
    <div data-testid="report-gst">
      <div className="flex justify-between items-end mb-4">
        <div className="overline">GST Summary</div>
        <div>
          <div className="overline">Total GST</div>
          <div className="text-2xl font-medium mono">{formatCurrency(data?.summary?.totalGst || 0)}</div>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-zinc-50 border-b border-zinc-200">
          <tr className="text-left">
            <th className="px-4 py-3 overline">Invoice</th>
            <th className="px-4 py-3 overline">Client</th>
            <th className="px-4 py-3 overline">Date</th>
            <th className="px-4 py-3 overline text-right">Base</th>
            <th className="px-4 py-3 overline text-right">GST %</th>
            <th className="px-4 py-3 overline text-right">GST Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">No data.</td></tr>}
          {invoices.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="px-4 py-3 mono text-xs">{r.invoiceNumber}</td>
              <td className="px-4 py-3">{r.clientName}</td>
              <td className="px-4 py-3">{formatDate(r.invoiceDate)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.baseAmount)}</td>
              <td className="px-4 py-3 text-right mono">{r.gstPercentage}%</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.gstAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TdsReport({ data }) {
  const invoices = data?.invoices || [];
  return (
    <div data-testid="report-tds">
      <div className="flex justify-between items-end mb-4">
        <div className="overline">TDS Summary</div>
        <div>
          <div className="overline">Total TDS</div>
          <div className="text-2xl font-medium mono">{formatCurrency(data?.summary?.totalTds || 0)}</div>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-zinc-50 border-b border-zinc-200">
          <tr className="text-left">
            <th className="px-4 py-3 overline">Invoice</th>
            <th className="px-4 py-3 overline">Client</th>
            <th className="px-4 py-3 overline">Date</th>
            <th className="px-4 py-3 overline text-right">Base</th>
            <th className="px-4 py-3 overline text-right">TDS %</th>
            <th className="px-4 py-3 overline text-right">TDS Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">No data.</td></tr>}
          {invoices.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="px-4 py-3 mono text-xs">{r.invoiceNumber}</td>
              <td className="px-4 py-3">{r.clientName}</td>
              <td className="px-4 py-3">{formatDate(r.invoiceDate)}</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.baseAmount)}</td>
              <td className="px-4 py-3 text-right mono">{r.tdsPercentage}%</td>
              <td className="px-4 py-3 text-right mono">{formatCurrency(r.tdsAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

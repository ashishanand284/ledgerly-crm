"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import invoiceService from "@/lib/invoiceService";
import { formatApiErrorDetail, formatCurrency, formatDate, statusBadgeClass } from "@/lib/utils-app";
import { Eye, Trash2, Upload, Download, Plus } from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = ["All", "Pending", "Overdue", "Paid"];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = statusFilter === "All" ? {} : { status: statusFilter };
      const res = await invoiceService.getAll(params);
      if (res.success) {
        setInvoices(res.data.invoices);
      }
    } finally { setLoading(false); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this invoice? Linked payments will also be removed.")) return;
    try { await invoiceService.delete(id); toast.success("Invoice deleted"); load(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  const handleUpload = async (invoiceId, file) => {
    if (!file) return;
    const fd = new FormData(); fd.append("invoiceFile", file);
    try {
      await invoiceService.uploadFile(invoiceId, fd);
      toast.success("PDF uploaded"); load();
    } catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  return (
    <div className="p-8 md:p-12" data-testid="invoice-list-page">
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="overline">Billing</div>
          <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Invoices</h1>
          <p className="text-zinc-600 mt-2 text-sm">{invoices.length} invoice{invoices.length === 1 ? "" : "s"} matching filters.</p>
        </div>
        <Link href="/invoices/new" data-testid="invoice-list-create-button" className="bg-zinc-950 text-white px-5 py-2.5 text-sm font-medium hover:bg-zinc-800 flex items-center gap-2"><Plus size={16} /> New Invoice</Link>
      </div>

      <div className="flex border border-zinc-200 bg-white mb-6 w-fit" data-testid="status-filter">
        {STATUS_OPTIONS.map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} data-testid={`filter-${s.toLowerCase()}`}
            className={`px-5 py-2 text-sm font-medium border-r last:border-r-0 border-zinc-200 transition-colors ${statusFilter === s ? "bg-zinc-950 text-white" : "hover:bg-zinc-50"}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="border border-zinc-200 bg-white overflow-hidden">
        <table className="w-full text-sm" data-testid="invoices-table">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr className="text-left">
              <th className="px-4 py-3 overline">Invoice #</th>
              <th className="px-4 py-3 overline">Client</th>
              <th className="px-4 py-3 overline">Invoice Date</th>
              <th className="px-4 py-3 overline">Due Date</th>
              <th className="px-4 py-3 overline text-right">Net Receivable</th>
              <th className="px-4 py-3 overline text-right">Paid</th>
              <th className="px-4 py-3 overline">Status</th>
              <th className="px-4 py-3 overline text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={8} className="px-4 py-8 text-center text-zinc-500">Loading…</td></tr>}
            {!loading && invoices.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-zinc-500">No invoices.</td></tr>}
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="px-4 py-3 mono text-xs">{inv.invoiceNumber}</td>
                <td className="px-4 py-3 font-medium">{inv.client?.name}</td>
                <td className="px-4 py-3 text-zinc-700">{formatDate(inv.invoiceDate)}</td>
                <td className="px-4 py-3 text-zinc-700">{formatDate(inv.dueDate)}</td>
                <td className="px-4 py-3 text-right mono">{formatCurrency(inv.netReceivable)}</td>
                <td className="px-4 py-3 text-right mono text-emerald-700">{formatCurrency(inv.amountPaid || 0)}</td>
                <td className="px-4 py-3"><span className={statusBadgeClass(inv.status)}>{inv.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => setSelected(inv)} data-testid={`view-invoice-${inv.id}`} className="p-2 hover:bg-zinc-100" title="View"><Eye size={14} /></button>
                    <label className="p-2 hover:bg-zinc-100 cursor-pointer" title="Upload PDF" data-testid={`upload-invoice-${inv.id}`}>
                      <Upload size={14} />
                      <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUpload(inv.id, e.target.files?.[0])} />
                    </label>
                    {inv.invoiceFile && (
                      <a href={`http://localhost:5000/${inv.invoiceFile}`} target="_blank" rel="noreferrer" className="p-2 hover:bg-zinc-100" title="Download PDF"><Download size={14} /></a>
                    )}
                    <button onClick={() => handleDelete(inv.id)} data-testid={`delete-invoice-${inv.id}`} className="p-2 hover:bg-red-100 text-red-600" title="Delete"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end" onClick={() => setSelected(null)} data-testid="invoice-detail-overlay">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto border-l border-zinc-200 p-8" onClick={(e) => e.stopPropagation()}>
            <div className="overline">Invoice</div>
            <div className="text-2xl mono tracking-tight mt-1">{selected.invoiceNumber}</div>
            <div className="text-sm text-zinc-500 mt-1">{selected.client?.name}</div>
            <span className={`${statusBadgeClass(selected.status)} inline-block mt-4`}>{selected.status}</span>
            <div className="mt-8 space-y-2 text-sm">
              <Row k="Invoice Date" v={formatDate(selected.invoiceDate)} />
              <Row k="Due Date" v={formatDate(selected.dueDate)} />
              <Row k="Base Amount" v={formatCurrency(selected.baseAmount)} />
              <Row k={`GST (${selected.gstPercentage}%)`} v={formatCurrency(selected.gstAmount)} />
              <Row k="Total" v={formatCurrency(selected.totalAmount)} bold />
              <Row k={`TDS (${selected.tdsPercentage}%)`} v={`- ${formatCurrency(selected.tdsAmount)}`} />
              <Row k="Net Receivable" v={formatCurrency(selected.netReceivable)} bold highlight />
              <Row k="Amount Paid" v={formatCurrency(selected.amountPaid || 0)} />
            </div>
            {selected.notes && (
              <div className="mt-6 pt-4 border-t border-zinc-200">
                <div className="overline">Notes</div>
                <p className="text-sm text-zinc-700 mt-2">{selected.notes}</p>
              </div>
            )}
            <Link href="/payments" className="mt-8 w-full block text-center bg-zinc-950 text-white py-3 text-sm font-medium hover:bg-zinc-800">Record payment</Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v, bold, highlight }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="text-zinc-600 text-sm">{k}</div>
      <div className={`mono text-sm ${bold ? "font-semibold" : ""} ${highlight ? "text-emerald-700" : "text-zinc-900"}`}>{v}</div>
    </div>
  );
}

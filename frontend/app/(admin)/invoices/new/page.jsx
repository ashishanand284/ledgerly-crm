"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import clientService from "@/lib/clientService";
import invoiceService from "@/lib/invoiceService";
import { formatApiErrorDetail, formatCurrency } from "@/lib/utils-app";
import { Loader2, Calculator } from "lucide-react";
import { toast } from "sonner";

export default function CreateInvoicePage() {
  const router = useRouter();
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({
    clientId: "",
    invoiceDate: new Date().toISOString().slice(0, 10),
    baseAmount: "",
    gstPercentage: 18,
    tdsPercentage: "",
    invoiceNumber: "INV-" + new Date().getFullYear() + "-" + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { 
    clientService.getAll().then((res) => {
      if (res.success) setClients(res.data.clients);
    }); 
  }, []);

  useEffect(() => {
    const c = clients.find((x) => x.id === Number(form.clientId));
    if (c) setForm((p) => ({ ...p, tdsPercentage: p.tdsPercentage === "" ? c.defaultTdsPercentage : p.tdsPercentage }));
  }, [form.clientId, clients]);

  const preview = useMemo(() => {
    const base = Number(form.baseAmount) || 0;
    const gstPct = Number(form.gstPercentage) || 0;
    const tdsPct = Number(form.tdsPercentage) || 0;
    const gst = (gstPct * base) / 100;
    const total = base + gst;
    const tds = (tdsPct * base) / 100;
    const net = total - tds;
    const client = clients.find((x) => x.id === Number(form.clientId));
    const cycle = client?.paymentCycleDays || 0;
    const dueDate = form.invoiceDate
      ? new Date(new Date(form.invoiceDate).getTime() + cycle * 86400000).toISOString().slice(0, 10)
      : "—";
    return { gstAmount: gst, totalAmount: total, tdsAmount: tds, netReceivable: net, dueDate: dueDate };
  }, [form, clients]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.clientId) return toast.error("Please select a client");
    setSubmitting(true);
    try {
      const res = await invoiceService.create({
        clientId: Number(form.clientId),
        invoiceNumber: form.invoiceNumber,
        invoiceDate: form.invoiceDate,
        baseAmount: Number(form.baseAmount),
        gstPercentage: Number(form.gstPercentage),
        tdsPercentage: form.tdsPercentage === "" ? 0 : Number(form.tdsPercentage),
        notes: form.notes,
      });
      if (res.success) {
        toast.success(`Invoice ${res.data.invoiceNumber} created`);
        router.push("/invoices");
      }
    } catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="p-8 md:p-12" data-testid="create-invoice-page">
      <div className="mb-10">
        <div className="overline">Billing</div>
        <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Create Invoice</h1>
        <p className="text-zinc-600 mt-2 text-sm">GST, TDS and due dates are calculated automatically from client settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border border-zinc-200 bg-white">
        <form onSubmit={handleSubmit} className="p-8 lg:col-span-2 border-r border-zinc-200 space-y-5" data-testid="invoice-form">
          <Field label="Client" required>
            <select required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} data-testid="invoice-client-select" className="input">
              <option value="">-- Select client --</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.paymentCycleDays}d)</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Invoice Number" required>
              <input type="text" required value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} data-testid="invoice-number-input" className="input" />
            </Field>
            <Field label="Invoice Date" required>
              <input type="date" required value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} data-testid="invoice-date-input" className="input" />
            </Field>
          </div>
          <Field label="Base Amount (₹)" required>
            <input type="number" step="0.01" required value={form.baseAmount} onChange={(e) => setForm({ ...form, baseAmount: e.target.value })} data-testid="invoice-base-input" className="input" placeholder="0.00" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="GST %">
              <input type="number" step="0.01" value={form.gstPercentage} onChange={(e) => setForm({ ...form, gstPercentage: e.target.value })} data-testid="invoice-gst-input" className="input" />
            </Field>
            <Field label="TDS %">
              <input type="number" step="0.01" value={form.tdsPercentage} onChange={(e) => setForm({ ...form, tdsPercentage: e.target.value })} data-testid="invoice-tds-input" className="input" placeholder="Uses client default" />
            </Field>
          </div>
          <Field label="Notes">
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="invoice-notes-input" rows={3} className="input" />
          </Field>
          <button type="submit" disabled={submitting} data-testid="create-invoice-submit" className="w-full bg-zinc-950 text-white py-3 text-sm font-medium hover:bg-zinc-800 disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting && <Loader2 size={14} className="animate-spin" />} Create invoice
          </button>
        </form>

        <aside className="p-8 bg-zinc-50" data-testid="invoice-preview">
          <div className="flex items-center gap-2 mb-6">
            <Calculator size={16} strokeWidth={1.75} />
            <div className="overline">Live Calculation</div>
          </div>
          <Line label="Base amount" value={formatCurrency(Number(form.baseAmount) || 0)} />
          <Line label={`GST (${form.gstPercentage || 0}%)`} value={formatCurrency(preview.gstAmount)} />
          <Line label="Total" value={formatCurrency(preview.totalAmount)} bold />
          <div className="border-t border-zinc-200 my-4" />
          <Line label={`TDS (${form.tdsPercentage || 0}%)`} value={`- ${formatCurrency(preview.tdsAmount)}`} muted />
          <Line label="Net Receivable" value={formatCurrency(preview.netReceivable)} bold highlight />
          <div className="border-t border-zinc-200 my-4" />
          <Line label="Due Date" value={preview.dueDate} />
        </aside>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 mb-1.5">{label} {required && <span className="text-red-500">*</span>}</label>
      {children}
    </div>
  );
}

function Line({ label, value, bold, highlight, muted }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <div className={`text-sm ${muted ? "text-zinc-500" : "text-zinc-700"}`}>{label}</div>
      <div className={`mono text-sm ${highlight ? "text-emerald-700" : ""} ${bold ? "font-semibold text-zinc-950" : ""}`}>{value}</div>
    </div>
  );
}

"use client";
import React, { useEffect, useState } from "react";
import invoiceService from "@/lib/invoiceService";
import paymentService from "@/lib/paymentService";
import { formatApiErrorDetail, formatCurrency, formatDate, statusBadgeClass } from "@/lib/utils-app";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function PaymentsPage() {
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({
    invoiceId: "",
    paymentDate: new Date().toISOString().slice(0, 10),
    amountReceived: "",
    remarks: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const [invRes, payRes] = await Promise.all([invoiceService.getAll(), paymentService.getAll()]);
    if (invRes.success) setInvoices(invRes.data.invoices);
    if (payRes.success) setPayments(payRes.data.payments);
  };
  useEffect(() => { load(); }, []);

  const selectedInvoice = invoices.find((i) => i.id === Number(form.invoiceId));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.invoiceId) return toast.error("Select an invoice");
    setSubmitting(true);
    try {
      await paymentService.create({
        invoiceId: Number(form.invoiceId),
        paymentDate: form.paymentDate,
        amountReceived: Number(form.amountReceived),
        remarks: form.remarks,
      });
      toast.success("Payment recorded");
      setForm({ invoiceId: "", paymentDate: new Date().toISOString().slice(0, 10), amountReceived: "", remarks: "" });
      load();
    } catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this payment record?")) return;
    await paymentService.delete(id); toast.success("Payment removed"); load();
  };

  const invoiceMap = Object.fromEntries(invoices.map((i) => [i.id, i]));

  return (
    <div className="p-8 md:p-12" data-testid="payments-page">
      <div className="mb-10">
        <div className="overline">Collections</div>
        <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Payments</h1>
        <p className="text-zinc-600 mt-2 text-sm">Record incoming payments against invoices. Status updates automatically.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border border-zinc-200 bg-white">
        <form onSubmit={handleSubmit} className="p-8 lg:col-span-1 border-r border-zinc-200 space-y-5" data-testid="payment-form">
          <div className="overline">Record Payment</div>
          <Field label="Invoice" required>
            <select required value={form.invoiceId} onChange={(e) => setForm({ ...form, invoiceId: e.target.value })} data-testid="payment-invoice-select" className="input">
              <option value="">-- Select invoice --</option>
              {invoices.filter((i) => i.status !== "Paid").map((i) => (
                <option key={i.id} value={i.id}>{i.invoiceNumber} · {i.client?.name} · {formatCurrency(i.netReceivable - (i.amountPaid || 0))}</option>
              ))}
            </select>
          </Field>
          {selectedInvoice && (
            <div className="bg-zinc-50 p-3 border border-zinc-200 text-xs space-y-1">
              <div className="flex justify-between"><span className="text-zinc-600">Net receivable</span><span className="mono">{formatCurrency(selectedInvoice.netReceivable)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-600">Already paid</span><span className="mono">{formatCurrency(selectedInvoice.amountPaid || 0)}</span></div>
              <div className="flex justify-between font-semibold"><span>Pending</span><span className="mono">{formatCurrency(selectedInvoice.netReceivable - (selectedInvoice.amountPaid || 0))}</span></div>
            </div>
          )}
          <Field label="Payment Date" required>
            <input type="date" required value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} data-testid="payment-date-input" className="input" />
          </Field>
          <Field label="Amount Received (₹)" required>
            <input type="number" step="0.01" required value={form.amountReceived} onChange={(e) => setForm({ ...form, amountReceived: e.target.value })} data-testid="payment-amount-input" className="input" />
          </Field>
          <Field label="Remarks">
            <textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} data-testid="payment-remarks-input" rows={2} className="input" />
          </Field>
          <button type="submit" disabled={submitting} data-testid="payment-submit-button" className="w-full bg-zinc-950 text-white py-3 text-sm font-medium hover:bg-zinc-800 disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting && <Loader2 size={14} className="animate-spin" />} Record payment
          </button>
        </form>

        <div className="lg:col-span-2 p-8">
          <div className="overline mb-4">Payment History</div>
          <div className="border border-zinc-200 overflow-hidden">
            <table className="w-full text-sm" data-testid="payments-table">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr className="text-left">
                  <th className="px-4 py-3 overline">Date</th>
                  <th className="px-4 py-3 overline">Invoice</th>
                  <th className="px-4 py-3 overline">Client</th>
                  <th className="px-4 py-3 overline text-right">Received</th>
                  <th className="px-4 py-3 overline text-right">Difference</th>
                  <th className="px-4 py-3 overline">Status</th>
                  <th className="px-4 py-3 overline"></th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-zinc-500">No payments yet.</td></tr>}
                {payments.map((p) => {
                  const inv = invoiceMap[p.invoiceId];
                  return (
                    <tr key={p.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                      <td className="px-4 py-3">{formatDate(p.paymentDate)}</td>
                      <td className="px-4 py-3 mono text-xs">{inv?.invoiceNumber || "—"}</td>
                      <td className="px-4 py-3">{inv?.client?.name || "—"}</td>
                      <td className="px-4 py-3 text-right mono">{formatCurrency(p.amountReceived)}</td>
                      <td className={`px-4 py-3 text-right mono ${p.differenceAmount > 0 ? "text-amber-700" : "text-emerald-700"}`}>{formatCurrency(p.differenceAmount)}</td>
                      <td className="px-4 py-3"><span className={statusBadgeClass(p.status)}>{p.status}</span></td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDelete(p.id)} data-testid={`delete-payment-${p.id}`} className="p-2 hover:bg-red-100 text-red-600"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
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

"use client";
import React, { useEffect, useState } from "react";
import clientService from "@/lib/clientService";
import { formatApiErrorDetail } from "@/lib/utils-app";
import { Plus, Edit3, Trash2, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

const emptyForm = {
  name: "", contactPerson: "", email: "", phone: "",
  paymentCycleDays: 30, gstNumber: "", defaultTdsPercentage: 0, notes: "",
};

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try { 
      const res = await clientService.getAll();
      if (res.success) {
        setClients(res.data.clients);
      }
    }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (c) => {
    setForm({
      name: c.name, contactPerson: c.contactPerson || "", email: c.email || "",
      phone: c.phone || "", paymentCycleDays: c.paymentCycleDays,
      gstNumber: c.gstNumber || "", defaultTdsPercentage: c.defaultTdsPercentage,
      notes: c.notes || "",
    });
    setEditingId(c.id); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form,
        paymentCycleDays: Number(form.paymentCycleDays),
        defaultTdsPercentage: Number(form.defaultTdsPercentage) };
      if (editingId) { await clientService.update(editingId, payload); toast.success("Client updated"); }
      else { await clientService.create(payload); toast.success("Client created"); }
      setShowForm(false); load();
    } catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this client?")) return;
    try { await clientService.delete(id); toast.success("Client deleted"); load(); }
    catch (err) { toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message); }
  };

  return (
    <div className="p-8 md:p-12" data-testid="clients-page">
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="overline">Manage</div>
          <h1 className="text-4xl sm:text-5xl tracking-tight font-medium mt-2">Clients</h1>
          <p className="text-zinc-600 mt-2 text-sm">{clients.length} client{clients.length === 1 ? "" : "s"} registered.</p>
        </div>
        <button onClick={openNew} data-testid="add-client-button" className="bg-zinc-950 text-white px-5 py-2.5 text-sm font-medium hover:bg-zinc-800 flex items-center gap-2">
          <Plus size={16} /> Add Client
        </button>
      </div>

      <div className="border border-zinc-200 bg-white">
        <table className="w-full text-sm" data-testid="clients-table">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr className="text-left">
              <th className="px-4 py-3 overline">Name</th>
              <th className="px-4 py-3 overline">Contact</th>
              <th className="px-4 py-3 overline">Email</th>
              <th className="px-4 py-3 overline">GST No</th>
              <th className="px-4 py-3 overline text-right">Cycle (days)</th>
              <th className="px-4 py-3 overline text-right">TDS %</th>
              <th className="px-4 py-3 overline text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="px-4 py-8 text-center text-zinc-500">Loading…</td></tr>}
            {!loading && clients.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-zinc-500">No clients yet.</td></tr>}
            {clients.map((c) => (
              <tr key={c.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-zinc-700">{c.contactPerson || "—"}</td>
                <td className="px-4 py-3 text-zinc-700">{c.email || "—"}</td>
                <td className="px-4 py-3 mono text-xs text-zinc-600">{c.gstNumber || "—"}</td>
                <td className="px-4 py-3 text-right mono">{c.paymentCycleDays}</td>
                <td className="px-4 py-3 text-right mono">{c.defaultTdsPercentage}%</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(c)} data-testid={`edit-client-${c.id}`} className="p-2 hover:bg-zinc-100" title="Edit"><Edit3 size={14} /></button>
                    <button onClick={() => handleDelete(c.id)} data-testid={`delete-client-${c.id}`} className="p-2 hover:bg-red-100 text-red-600" title="Delete"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end" data-testid="client-form-overlay" onClick={() => setShowForm(false)}>
          <div className="bg-white w-full max-w-md h-full overflow-y-auto border-l border-zinc-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-zinc-200">
              <div>
                <div className="overline">{editingId ? "Edit" : "New"}</div>
                <div className="text-lg font-medium tracking-tight">Client details</div>
              </div>
              <button onClick={() => setShowForm(false)} data-testid="close-client-form" className="p-2 hover:bg-zinc-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4" data-testid="client-form">
              <Field label="Name" required>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="client-name-input" required className="input" />
              </Field>
              <Field label="Contact Person">
                <input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} data-testid="client-contact-input" className="input" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Email"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="client-email-input" className="input" /></Field>
                <Field label="Phone"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="client-phone-input" className="input" /></Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Payment cycle (days)">
                  <select value={form.paymentCycleDays} onChange={(e) => setForm({ ...form, paymentCycleDays: Number(e.target.value) })} data-testid="client-cycle-input" className="input">
                    {[15, 30, 45, 60].map((d) => <option key={d} value={d}>{d} days</option>)}
                  </select>
                </Field>
                <Field label="Default TDS %">
                  <input type="number" step="0.01" value={form.defaultTdsPercentage} onChange={(e) => setForm({ ...form, defaultTdsPercentage: e.target.value })} data-testid="client-tds-input" className="input" />
                </Field>
              </div>
              <Field label="GST number"><input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} data-testid="client-gst-input" className="input" /></Field>
              <Field label="Notes"><textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="client-notes-input" rows={3} className="input" /></Field>
              <button type="submit" disabled={submitting} data-testid="save-client-button" className="w-full bg-zinc-950 text-white py-3 text-sm font-medium hover:bg-zinc-800 disabled:opacity-60 flex items-center justify-center gap-2">
                {submitting && <Loader2 size={14} className="animate-spin" />} {editingId ? "Save changes" : "Create client"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

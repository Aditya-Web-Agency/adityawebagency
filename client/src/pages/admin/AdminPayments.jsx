import { useEffect, useState, useCallback, useMemo } from "react";
import { Download, Plus, Trash2, X, CheckCircle2 } from "lucide-react";
import { apiRequest, downloadPaymentsCsv, formatINR } from "../../services/api";

const TYPES = [
  { value: "project", label: "Project Payment" },
  { value: "maintenance", label: "Monthly Rental" },
  { value: "addon", label: "Add-on (SEO/GBP)" },
  { value: "commission_payout", label: "Commission Payout" },
  { value: "refund", label: "Refund" },
];

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [filterType, setFilterType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    type: "addon",
    businessName: "",
    clientName: "",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    method: "UPI",
    partnerName: "",
    notes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/payments");
      setPayments(res.payments || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(() => {
    let gross = 0;
    let payouts = 0;
    let refunds = 0;
    for (const p of payments) {
      const amt = Number(p.amount || 0);
      if (p.type === "commission_payout") payouts += amt;
      else if (p.type === "refund") refunds += amt;
      else gross += amt;
    }
    return { gross, payouts, refunds, net: gross - payouts - refunds };
  }, [payments]);

  const visible = useMemo(
    () => (filterType === "All" ? payments : payments.filter((p) => p.type === filterType)),
    [payments, filterType]
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      setModalOpen(false);
      setForm({ ...form, businessName: "", clientName: "", amount: "", notes: "" });
      setToast("Ledger entry added.");
      setTimeout(() => setToast(""), 3000);
      await load();
    } catch (err) {
      setToast(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this ledger entry?")) return;
    await apiRequest(`/payments/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Revenue & Commission Ledger</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Track every project fee, monthly rental, SEO add-on, and partner commission payout.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadPaymentsCsv()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Add Entry
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5">
          <div className="text-xs text-zinc-400">Gross Income Collected</div>
          <div className="font-display text-3xl font-bold text-emerald-400 mt-1">
            {formatINR(totals.gross)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5">
          <div className="text-xs text-zinc-400">Commissions Paid Out</div>
          <div className="font-display text-3xl font-bold text-purple-300 mt-1">
            {formatINR(totals.payouts)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5">
          <div className="text-xs text-zinc-400">Net Profit Earned</div>
          <div className="font-display text-3xl font-bold text-amber-400 mt-1">
            {formatINR(totals.net)}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[{ value: "All", label: "All Entries" }, ...TYPES].map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setFilterType(t.value)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              filterType === t.value
                ? "bg-amber-400 text-black"
                : "bg-white/[0.04] border border-white/10 text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead className="bg-white/[0.02] border-b border-white/[0.08] text-xs font-mono uppercase text-zinc-400">
              <tr>
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Business / Client</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-5 text-right">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-zinc-400">Loading...</td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-zinc-400">No entries yet.</td>
                </tr>
              ) : (
                visible.map((p) => (
                  <tr key={p._id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5 font-mono text-xs text-zinc-400">{p.date}</td>
                    <td className="py-3.5 px-4 text-xs font-mono uppercase text-zinc-200">
                      {String(p.type).replace("_", " ")}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">
                        {p.businessName || p.partnerName || "—"}
                      </div>
                      <div className="text-xs text-zinc-400">{p.clientName}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-zinc-400 max-w-xs truncate">
                      {p.notes || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-zinc-300">{p.method}</td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-bold ${
                        p.type === "commission_payout" || p.type === "refund"
                          ? "text-purple-300"
                          : "text-emerald-400"
                      }`}
                    >
                      {p.type === "commission_payout" || p.type === "refund" ? "−" : "+"}
                      {formatINR(p.amount)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(p._id)}
                        className="p-1.5 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Add Ledger Entry</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <input
              placeholder="Business / Brand Name"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <input
              type="number"
              required
              min="1"
              placeholder="Amount (₹)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              >
                {["UPI", "PhonePe", "Bank Transfer", "Cash", "Razorpay"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <input
              placeholder="Notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
            >
              Save Transaction
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

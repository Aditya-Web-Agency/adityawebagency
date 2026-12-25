import { useEffect, useState, useCallback } from "react";
import { CalendarClock, CheckCircle2, AlertTriangle, Clock, QrCode } from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import UpiCollectModal from "../../components/admin/UpiCollectModal";

export default function AdminMaintenance() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amounts, setAmounts] = useState({});
  const [methods, setMethods] = useState({});
  const [toast, setToast] = useState("");
  const [busyId, setBusyId] = useState("");
  const [upiSettings, setUpiSettings] = useState({
    upiId: "adityaba.4403-1@oksbi",
    upiPayeeName: "Aditya Web Agency",
  });
  const [qrClient, setQrClient] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, sRes] = await Promise.all([
        apiRequest("/clients?maintenance=active"),
        apiRequest("/settings"),
      ]);
      const list = (res.clients || []).sort(
        (a, b) => (a.daysUntilDue ?? 999) - (b.daysUntilDue ?? 999)
      );
      setClients(list);
      const map = {};
      list.forEach((c) => {
        map[c._id] = c.monthlyFee || 199;
      });
      setAmounts(map);
      if (sRes?.settings) {
        setUpiSettings({
          upiId: sRes.settings.upiId || "adityaba.4403-1@oksbi",
          upiPayeeName: sRes.settings.upiPayeeName || sRes.settings.agencyName || "Aditya Web Agency",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const collect = async (c) => {
    setBusyId(c._id);
    try {
      const amt = Number(amounts[c._id] ?? c.monthlyFee ?? 199);
      const res = await apiRequest(`/clients/${c._id}/collect-maintenance`, {
        method: "POST",
        body: JSON.stringify({
          amount: amt,
          method: methods[c._id] || "UPI",
          billingMonth: c.nextDueDate ? c.nextDueDate.slice(0, 7) : undefined,
        }),
      });
      setToast(res.message);
      await load();
    } catch (err) {
      setToast(err.message);
    } finally {
      setBusyId("");
      setTimeout(() => setToast(""), 4500);
    }
  };

  const totalMRR = clients.reduce((s, c) => s + Number(c.monthlyFee || 0), 0);
  const totalCollectedEver = clients.reduce(
    (s, c) => s + Number(c.totalMaintenanceCollected || 0),
    0
  );
  const overdueCount = clients.filter((c) => c.maintenanceDueState === "overdue").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Monthly Rentals Tracker</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Edit the collection amount per client, click Collect, and the next due date advances automatically by 1 month.
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5">
          <div className="text-xs text-zinc-400">Active MRR</div>
          <div className="font-display text-3xl font-bold text-emerald-400 mt-1">
            {formatINR(totalMRR)}/mo
          </div>
          <div className="text-xs text-zinc-500 mt-1">{clients.length} active sites</div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5">
          <div className="text-xs text-zinc-400">Overdue Right Now</div>
          <div className="font-display text-3xl font-bold text-red-400 mt-1">{overdueCount}</div>
          <div className="text-xs text-zinc-500 mt-1">Need follow-up</div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5">
          <div className="text-xs text-zinc-400">Lifetime Rentals Collected</div>
          <div className="font-display text-3xl font-bold text-white mt-1">
            {formatINR(totalCollectedEver)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[780px]">
            <thead className="bg-white/[0.02] border-b border-white/[0.08] text-xs font-mono uppercase text-zinc-400">
              <tr>
                <th className="py-3.5 px-5">Client / Business</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Next Due Date</th>
                <th className="py-3.5 px-4">Last Collected</th>
                <th className="py-3.5 px-4">Lifetime</th>
                <th className="py-3.5 px-4">Amount (₹)</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-zinc-400">
                    Loading rental queue...
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-zinc-400">
                    No active monthly rental clients yet.
                  </td>
                </tr>
              ) : (
                clients.map((c) => (
                  <tr key={c._id} className="hover:bg-white/[0.02]">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-white">{c.businessName}</div>
                      <div className="text-xs text-zinc-400">{c.clientName}</div>
                    </td>
                    <td className="py-4 px-4">
                      {c.maintenanceDueState === "overdue" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 text-xs font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" /> Overdue ({Math.abs(c.daysUntilDue)}d)
                        </span>
                      ) : c.maintenanceDueState === "due_soon" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold">
                          <Clock className="w-3.5 h-3.5" /> Due Soon
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                          <CalendarClock className="w-3.5 h-3.5" /> Upcoming / Paid
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-white">
                      {c.nextDueDate || "—"}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-zinc-400">
                      {c.lastCollectedMonth || "Never"}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-zinc-200">
                      {formatINR(c.totalMaintenanceCollected)}
                    </td>
                    <td className="py-4 px-4">
                      <input
                        type="number"
                        min="1"
                        value={amounts[c._id] ?? c.monthlyFee ?? 199}
                        onChange={(e) =>
                          setAmounts((p) => ({ ...p, [c._id]: e.target.value }))
                        }
                        className="w-24 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-white/15 text-white font-mono text-xs"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <select
                        value={methods[c._id] || "UPI"}
                        onChange={(e) =>
                          setMethods((p) => ({ ...p, [c._id]: e.target.value }))
                        }
                        className="px-2 py-1.5 rounded-lg bg-zinc-950 border border-white/15 text-white text-xs"
                      >
                        {["UPI", "PhonePe", "Cash", "Bank Transfer", "Razorpay"].map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQrClient(c)}
                          title="Generate UPI QR & send to WhatsApp"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.07] hover:bg-white/15 text-white text-xs font-bold"
                        >
                          <QrCode className="w-3.5 h-3.5 text-emerald-400" /> QR
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c._id}
                          onClick={() => collect(c)}
                          className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold disabled:opacity-60"
                        >
                          {busyId === c._id ? "..." : "Collect"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <UpiCollectModal
        open={Boolean(qrClient)}
        onClose={() => setQrClient(null)}
        client={qrClient}
        kind="maintenance"
        initialAmount={qrClient ? Number(amounts[qrClient._id] ?? qrClient.monthlyFee ?? 199) : 199}
        upiId={upiSettings.upiId}
        payeeName={upiSettings.upiPayeeName}
        onCollected={async (msg) => {
          setToast(msg);
          await load();
        }}
      />
    </div>
  );
}

import { useEffect, useState, useCallback } from "react";
import { UserPlus, Trash2, CheckCircle2, Phone, Mail } from "lucide-react";
import { apiRequest } from "../../services/api";

const STATUSES = ["New", "Contacted", "Proposal Sent", "Won", "Lost"];

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/inquiries");
      setInquiries(res.inquiries || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, status) => {
    await apiRequest(`/inquiries/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    await load();
  };

  const convert = async (inq) => {
    if (!window.confirm(`Convert "${inq.name}" into an active client in Clients & Vault?`)) return;
    const res = await apiRequest(`/inquiries/${inq._id}/convert`, {
      method: "POST",
      body: JSON.stringify({}),
    });
    setToast(res.message);
    setTimeout(() => setToast(""), 4000);
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this inquiry?")) return;
    await apiRequest(`/inquiries/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Leads & Inquiries</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Requests submitted via the public /contact form appear here instantly. Convert any lead to a Client in 1 click.
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="text-zinc-400 text-sm">Loading inquiries...</div>
      ) : inquiries.length === 0 ? (
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-12 text-center text-zinc-400">
          No inquiries submitted yet. Share your /contact page to receive leads right here.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-white">{inq.name}</h2>
                  {inq.businessName && (
                    <span className="text-sm text-amber-300">· {inq.businessName}</span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] font-mono text-[10px] uppercase text-zinc-300">
                    {inq.packageInterest}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
                  {inq.phone && (
                    <a href={`tel:${inq.phone}`} className="inline-flex items-center gap-1 hover:text-amber-300">
                      <Phone className="w-3.5 h-3.5 text-amber-400" /> {inq.phone}
                    </a>
                  )}
                  {inq.email && (
                    <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1 hover:text-amber-300">
                      <Mail className="w-3.5 h-3.5 text-sky-400" /> {inq.email}
                    </a>
                  )}
                  {inq.city && <span className="text-zinc-400">📍 {inq.city}</span>}
                  {inq.budget && <span className="text-emerald-400 font-mono">{inq.budget}</span>}
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{inq.message || "No message added."}</p>
                <div className="text-[11px] font-mono text-zinc-500">
                  Service: {inq.serviceInterest} · Received:{" "}
                  {inq.createdAt ? new Date(inq.createdAt).toLocaleString("en-IN") : "—"}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq._id, e.target.value)}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-white/15 text-xs text-white"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {!inq.convertedClientId && (
                  <button
                    type="button"
                    onClick={() => convert(inq)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Convert to Client
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(inq._id)}
                  className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

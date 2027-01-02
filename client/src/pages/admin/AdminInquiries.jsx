import { useEffect, useState, useCallback, useMemo } from "react";
import {
  UserPlus,
  Trash2,
  CheckCircle2,
  Phone,
  Mail,
  Calendar,
  Clock,
  Video,
  UserCheck,
  ShieldCheck,
  XCircle,
  MessageSquare,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import VerifySalesModal from "../../components/admin/VerifySalesModal";

const PROJECT_STATUSES = ["New", "Contacted", "Proposal Sent", "Won", "Lost"];
const MEETING_STATUSES = ["Scheduled", "Completed", "Lost"];
const SALES_STATUSES = ["New", "Contacted", "Verified", "Rejected"];

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all"); // all | project | meeting | sales_agent
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [toast, setToast] = useState("");

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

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

  const counts = useMemo(
    () => ({
      all: inquiries.length,
      project: inquiries.filter((i) => !i.inquiryType || i.inquiryType === "project").length,
      meeting: inquiries.filter((i) => i.inquiryType === "meeting").length,
      sales_agent: inquiries.filter((i) => i.inquiryType === "sales_agent").length,
    }),
    [inquiries]
  );

  const visibleInquiries = useMemo(() => {
    if (filterType === "all") return inquiries;
    if (filterType === "project") {
      return inquiries.filter((i) => !i.inquiryType || i.inquiryType === "project");
    }
    return inquiries.filter((i) => i.inquiryType === filterType);
  }, [inquiries, filterType]);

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
    flash(res.message);
    await load();
  };

  const rejectSales = async (inq) => {
    if (!window.confirm(`Reject sales agent request from "${inq.name}"?`)) return;
    await updateStatus(inq._id, "Rejected");
    flash(`Rejected sales application for ${inq.name}.`);
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    await apiRequest(`/inquiries/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Leads, Meetings &amp; Sales Applications
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          View project briefs, scheduled call / video meeting slots, and verify incoming Sales Agent applications from /contact.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {[
          { id: "all", label: `All (${counts.all})` },
          { id: "project", label: `Project Briefs (${counts.project})` },
          { id: "meeting", label: `Calls & Online Meets (${counts.meeting})` },
          { id: "sales_agent", label: `Sales Agent Requests (${counts.sales_agent})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              filterType === tab.id
                ? "bg-amber-400 text-black border-amber-400"
                : "bg-[#101015] text-zinc-300 border-white/10 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="text-zinc-400 text-sm">Loading requests...</div>
      ) : visibleInquiries.length === 0 ? (
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-12 text-center text-zinc-400">
          No items in this category yet.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleInquiries.map((inq) => {
            const type = inq.inquiryType || "project";
            const isMeeting = type === "meeting";
            const isSales = type === "sales_agent";
            const statusOptions = isMeeting
              ? MEETING_STATUSES
              : isSales
              ? SALES_STATUSES
              : PROJECT_STATUSES;
            const waClean = String(inq.phone || "").replace(/[^0-9]/g, "");

            return (
              <div
                key={inq._id}
                className={`rounded-2xl bg-[#101015] border p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  isSales
                    ? "border-purple-400/30"
                    : isMeeting
                    ? "border-sky-400/30"
                    : "border-white/[0.08]"
                }`}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {isMeeting && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 font-mono text-[10px] font-bold uppercase text-sky-300">
                        <Video className="w-3 h-3" /> Call / Online Meet
                      </span>
                    )}
                    {isSales && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/35 font-mono text-[10px] font-bold uppercase text-purple-300">
                        <UserCheck className="w-3 h-3" /> Sales Agent ({inq.proposedCommissionRate ?? 10}% Start)
                      </span>
                    )}

                    <h2 className="text-lg font-bold text-white">{inq.name}</h2>
                    {inq.businessName && (
                      <span className="text-sm text-amber-300">· {inq.businessName}</span>
                    )}
                    {!isMeeting && !isSales && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] font-mono text-[10px] uppercase text-zinc-300">
                        {inq.packageInterest}
                      </span>
                    )}
                    {inq.catalogueItemCode && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/35 font-mono text-[10px] font-bold text-amber-300">
                        {inq.catalogueItemCode}
                      </span>
                    )}
                    {inq.sourceChannel && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 font-mono text-[10px] text-sky-300">
                        Source: {inq.sourceChannel}
                      </span>
                    )}
                    {isSales && inq.status === "Verified" && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 font-mono text-[10px] font-bold text-emerald-300">
                        VERIFIED · PORTAL ID CREATED
                      </span>
                    )}
                    {isSales && inq.status === "Rejected" && (
                      <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 font-mono text-[10px] font-bold text-red-300">
                        REJECTED
                      </span>
                    )}
                  </div>

                  {/* Scheduled Meeting Highlights */}
                  {isMeeting && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-400/15 border border-sky-400/30 font-mono text-xs font-bold text-sky-200">
                        <Calendar className="w-3.5 h-3.5 text-sky-400" />
                        {inq.meetingDate || "Date TBA"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-400/15 border border-emerald-400/30 font-mono text-xs font-bold text-emerald-200">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        {inq.meetingTime || "Time TBA"}
                      </span>
                      {inq.meetingMode && (
                        <span className="text-xs text-zinc-300 font-medium">
                          · {inq.meetingMode}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Contact Info Row */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
                    {inq.phone && (
                      <a
                        href={`tel:${inq.phone}`}
                        className="inline-flex items-center gap-1 hover:text-amber-300"
                      >
                        <Phone className="w-3.5 h-3.5 text-amber-400" /> {inq.phone}
                      </a>
                    )}
                    {inq.email && (
                      <a
                        href={`mailto:${inq.email}`}
                        className="inline-flex items-center gap-1 hover:text-amber-300"
                      >
                        <Mail className="w-3.5 h-3.5 text-sky-400" /> {inq.email}
                      </a>
                    )}
                    {inq.city && <span className="text-zinc-400">📍 {inq.city}</span>}
                    {isSales && inq.experience && (
                      <span className="text-purple-300 font-mono">Role: {inq.experience}</span>
                    )}
                    {isSales && inq.upiId && (
                      <span className="text-emerald-300 font-mono">UPI: {inq.upiId}</span>
                    )}
                    {inq.budget && (
                      <span className="text-emerald-400 font-mono">{inq.budget}</span>
                    )}
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {inq.message || "No additional message."}
                  </p>
                  <div className="text-[11px] font-mono text-zinc-500">
                    {inq.serviceInterest} · Received:{" "}
                    {inq.createdAt ? new Date(inq.createdAt).toLocaleString("en-IN") : "—"}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={inq.status}
                    onChange={(e) => updateStatus(inq._id, e.target.value)}
                    className="px-3 py-2 rounded-xl bg-zinc-950 border border-white/15 text-xs text-white"
                  >
                    {!statusOptions.includes(inq.status) && (
                      <option value={inq.status}>{inq.status}</option>
                    )}
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  {isMeeting && waClean && (
                    <a
                      href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                        `Hello ${inq.name}! Confirming your ${inq.meetingMode || "meeting"} with Aditya Web Agency on ${inq.meetingDate} at ${inq.meetingTime}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-300 text-xs font-bold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Confirm Slot
                    </a>
                  )}

                  {isSales && inq.status !== "Verified" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setVerifyTarget(inq)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Verify &amp; Create ID
                      </button>
                      {inq.status !== "Rejected" && (
                        <button
                          type="button"
                          onClick={() => rejectSales(inq)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-400/30 text-red-300 text-xs font-semibold"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      )}
                    </>
                  )}

                  {!isSales && !inq.convertedClientId && (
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
            );
          })}
        </div>
      )}

      <VerifySalesModal
        application={verifyTarget}
        onClose={() => setVerifyTarget(null)}
        onVerified={(res) => {
          flash(res.message);
          load();
        }}
      />
    </div>
  );
}

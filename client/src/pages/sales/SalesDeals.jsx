import { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  IndianRupee,
  Percent,
  Phone,
  MapPin,
  FileText,
} from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";

export default function SalesDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/sales/deals");
      setDeals(res.deals || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = deals.reduce(
    (acc, d) => {
      acc.booked += Number(d.projectAmount || 0);
      acc.collected += Number(d.projectPaid || 0);
      acc.commEarned += Number(d.commissionAmount || 0);
      acc.commPaid += Number(d.commissionPaid || 0);
      return acc;
    },
    { booked: 0, collected: 0, commEarned: 0, commPaid: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Passed Deals &amp; Commissions</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Live build status, payment collection, and your commission payouts on every deal handed to the developer.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4">
          <div className="text-[11px] font-mono uppercase text-zinc-400">Deals Handed Over</div>
          <div className="text-2xl font-bold text-white mt-1">{deals.length}</div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4">
          <div className="text-[11px] font-mono uppercase text-zinc-400">Total Deal Volume</div>
          <div className="text-2xl font-bold text-amber-300 mt-1">{formatINR(totals.booked)}</div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4">
          <div className="text-[11px] font-mono uppercase text-zinc-400">Commission Earned</div>
          <div className="text-2xl font-bold text-purple-300 mt-1">{formatINR(totals.commEarned)}</div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4">
          <div className="text-[11px] font-mono uppercase text-zinc-400">Pending Payout</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {formatINR(Math.max(0, totals.commEarned - totals.commPaid))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-zinc-400 font-mono py-8">Loading passed deals...</div>
      ) : deals.length === 0 ? (
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-12 text-center text-zinc-400 text-sm">
          No deals have been passed to the developer yet. Once a prospect agrees, open{" "}
          <strong className="text-white">Leads &amp; Outreach</strong> and click{" "}
          <strong className="text-emerald-400">Pass Deal → Developer</strong>.
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {deals.map((d) => {
            const pct =
              Number(d.projectAmount) > 0
                ? Math.min(100, Math.round((Number(d.projectPaid || 0) / Number(d.projectAmount)) * 100))
                : 0;
            const isExpanded = expandedId === d._id;

            return (
              <div
                key={d._id}
                className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-white">{d.clientName}</h2>
                      <span className="px-2 py-0.5 rounded bg-white/[0.06] font-mono text-[10px] text-zinc-300">
                        {d.packageName}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">{d.projectTitle}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-zinc-400 mt-1.5">
                      {d.phone && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-emerald-400" /> {d.phone}
                        </span>
                      )}
                      {d.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-400" /> {d.city}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold shrink-0 ${
                      d.projectStatus === "Delivered"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35"
                        : d.handoffStatus === "Pending Acceptance"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-400/35"
                        : "bg-sky-500/20 text-sky-300 border border-sky-400/35"
                    }`}
                  >
                    {d.projectStatus === "Delivered" ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Delivered
                      </span>
                    ) : d.handoffStatus === "Pending Acceptance" ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Awaiting Dev Accept
                      </span>
                    ) : (
                      d.projectStatus
                    )}
                  </span>
                </div>

                {/* Deal & Commission Split */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-1.5">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <IndianRupee className="w-3 h-3 text-amber-400" /> Client Payment
                      </span>
                      <span className="font-mono text-white font-bold">{formatINR(d.projectAmount)}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-emerald-400">Paid {formatINR(d.projectPaid)}</span>
                      <span className="text-orange-400">Due {formatINR(d.projectPending)}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-purple-500/[0.06] border border-purple-400/25 space-y-1">
                    <div className="flex items-center justify-between text-purple-300">
                      <span className="inline-flex items-center gap-1">
                        <Percent className="w-3 h-3" /> Comm. ({d.commissionRate}%)
                      </span>
                      <span className="font-mono font-bold">{formatINR(d.commissionAmount)}</span>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-300">
                      Paid: {formatINR(d.commissionPaid)} · Pending: {formatINR(d.commissionPending)}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-purple-200">
                      Status: {d.commissionStatus}
                    </div>
                  </div>
                </div>

                {/* Expandable Requirements + Live link */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? "" : d._id)}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-amber-300 font-semibold"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {isExpanded ? "Hide Requirements Brief" : "View Handed-Over Requirements"}
                  </button>

                  {d.liveUrl && (
                    <a
                      href={d.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                    >
                      Live Website <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {isExpanded && (
                  <div className="rounded-xl bg-black/50 border border-white/[0.07] p-3.5 text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
                    {d.requirementsSummary || "No detailed requirements logged."}
                    {d.targetDeadline && `\nDeadline: ${d.targetDeadline}`}
                    {d.assetsStatus && `\nAssets: ${d.assetsStatus}`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

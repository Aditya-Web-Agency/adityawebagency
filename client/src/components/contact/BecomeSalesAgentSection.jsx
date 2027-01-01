import { useState } from "react";
import {
  Briefcase,
  Percent,
  ShieldCheck,
  CheckCircle2,
  Send,
  UserCheck,
  MessageSquare,
  IndianRupee,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const EXPERIENCE_TYPES = [
  "Student / Part-Time",
  "Tele-Caller / Sales Executive",
  "Freelancer / Digital Marketer",
  "Strong Local Business Network",
];

export default function BecomeSalesAgentSection({ settings = {} }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "Midnapore",
    experience: "Student / Part-Time",
    upiId: "",
    message: "",
    agreedTerms: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");

  const handleApply = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      setError("Please fill your full name, WhatsApp/phone number, and email ID.");
      return;
    }
    if (!form.agreedTerms) {
      setError(
        "Please tick the agreement confirming the 10% commission and delivery + first payment payout terms."
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/inquiries", {
        method: "POST",
        body: JSON.stringify({
          inquiryType: "sales_agent",
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim().toLowerCase(),
          city: form.city.trim(),
          experience: form.experience,
          upiId: form.upiId.trim(),
          message:
            form.message.trim() ||
            `Applied to join as Sales Agent starting at 10% commission (${form.experience}).`,
        }),
      });
      setSubmitted({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim().toLowerCase(),
        city: form.city.trim(),
      });
    } catch (err) {
      setError(err?.message || "Could not submit your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = submitted
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(
        `Hello Aditya Web Agency! I just applied on your website to become a Sales Agent (10% starting commission).\n• Name: ${submitted.name}\n• Phone: ${submitted.phone}\n• Email: ${submitted.email}\n• City: ${submitted.city}\nPlease verify my account in the Admin Panel.`
      )}`
    : "#";

  return (
    <section
      id="become-sales-agent"
      className="py-16 sm:py-24 border-t border-white/[0.08] bg-[#070709]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Program Rules & Commission Breakdown */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-purple-400">
              // PARTNER WITH ADITYA WEB AGENCY
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Become a{" "}
              <span className="font-editorial italic font-normal text-amber-400">
                Sales Agent.
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
              Refer local businesses, cafes, gyms, clinics, or brands that need a website or
              marketing — earn a direct commission on every closed deal with zero investment.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl bg-[#101016] border border-amber-400/35 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center shrink-0">
                <Percent className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Start Earning From 10% Commission
                </h3>
                <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                  You start with <strong className="text-amber-300">10% commission</strong> on
                  the locked project deal amount (e.g., ₹10,000 deal = ₹1,000 payout; ₹16,000 deal
                  = ₹1,600 payout). Top performers unlock higher tiers.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#101016] border border-emerald-400/35 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center shrink-0">
                <IndianRupee className="w-5 h-5 text-emerald-300" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Transparent Payout Rule
                </h3>
                <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                  Commission is released <strong className="text-emerald-300">after the project is
                  delivered to the client and the first client payment is received</strong> — safe,
                  fair, and tracked directly inside your Sales Portal.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#101016] border border-purple-400/35 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-purple-400/15 border border-purple-400/35 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5 text-purple-300" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Admin Panel Verification &amp; Portal ID
                </h3>
                <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                  Every request goes directly to our Admin Panel for verification. Once approved, we
                  send your private Sales Executive Email ID, Password, pitch scripts &amp; live rate card.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Sales Agent Application Form */}
        <div className="lg:col-span-7 rounded-[2rem] bg-[#0c0c12] border border-purple-400/25 p-6 sm:p-10">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-purple-500/15 border border-purple-400/40 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8 text-purple-300" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Sent to Admin Panel for Verification!
              </h3>
              <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
                Thanks <strong className="text-white">{submitted.name}</strong>! Your Sales Agent
                application (10% starting commission) is now queued for admin review. Once verified,
                you&apos;ll receive your login credentials on WhatsApp &amp; Email.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm"
                >
                  <MessageSquare className="w-4 h-4" /> Fast-Track on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="px-6 py-3 rounded-full border border-white/15 text-white text-sm font-semibold hover:bg-white/[0.04]"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-purple-300 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" /> // Sales Agent Application
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 font-mono text-[11px] font-bold text-amber-300">
                  10% Starting Commission
                </span>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-sm">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-purple-400 outline-none text-sm text-white"
                />
                <input
                  required
                  placeholder="WhatsApp / Phone Number *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-purple-400 outline-none text-sm text-white"
                />
                <input
                  type="email"
                  required
                  placeholder="Email ID (used for Sales Login) *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-purple-400 outline-none text-sm text-white"
                />
                <input
                  required
                  placeholder="City / Area You Cover *"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-purple-400 outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-2">
                  Your Background / Outreach Strength
                </label>
                <div className="flex flex-wrap gap-2">
                  {EXPERIENCE_TYPES.map((exp) => {
                    const active = form.experience === exp;
                    return (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setForm({ ...form, experience: exp })}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          active
                            ? "bg-purple-500/20 border-purple-400 text-purple-200 font-semibold"
                            : "bg-black/50 border-white/10 text-zinc-400 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        {exp}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                placeholder="Your UPI ID for payouts (optional — e.g. name@oksbi)"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-purple-400 outline-none text-sm text-white font-mono"
              />

              <textarea
                rows={3}
                placeholder="Tell us briefly how you plan to find or approach businesses (local shops, Instagram, calls, contacts)..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-purple-400 outline-none text-sm text-white resize-none"
              />

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/[0.06] border border-amber-400/25 cursor-pointer text-xs text-zinc-200 leading-relaxed">
                <input
                  type="checkbox"
                  checked={form.agreedTerms}
                  onChange={(e) => setForm({ ...form, agreedTerms: e.target.checked })}
                  className="mt-0.5 accent-amber-400 shrink-0"
                />
                <span>
                  I agree to start at <strong className="text-amber-300">10% commission</strong> on
                  the locked project deal amount. Commission payout is transferred{" "}
                  <strong className="text-emerald-300">
                    after the project is delivered and the client&apos;s first payment is received
                  </strong>
                  , subject to Admin verification.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-black font-bold text-sm transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? "Sending Request..." : "Apply Now — Submit for Admin Verification"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

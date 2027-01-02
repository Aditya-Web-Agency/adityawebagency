import { useMemo, useState } from "react";
import {
  Video,
  Phone,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  Send,
  MessageSquare,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const MEETING_MODES = [
  {
    id: "Face-to-Face Online Meeting (Google Meet / Video)",
    short: "Face-to-Face Online Meet",
    desc: "Live video call with screen share & live portfolio demo",
    icon: Video,
    badge: "Google Meet / Video",
    accent: "emerald",
  },
  {
    id: "Phone / WhatsApp Call",
    short: "Phone / WhatsApp Call",
    desc: "Quick 10–15 min voice consultation & exact quote",
    icon: Phone,
    badge: "Instant Call",
    accent: "amber",
  },
  {
    id: "In-Person Studio Meeting (Midnapore)",
    short: "Face-to-Face (Midnapore)",
    desc: "Meet directly in Midnapore for detailed discussion",
    icon: MapPin,
    badge: "Local Meet",
    accent: "sky",
  },
];

const TIME_SLOTS = [
  "10:00 AM IST",
  "11:30 AM IST",
  "01:00 PM IST",
  "03:00 PM IST",
  "04:30 PM IST",
  "06:00 PM IST",
  "07:30 PM IST",
  "09:00 PM IST",
];

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function buildNextDays(count = 6) {
  const days = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
    const shortDate = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(d);
    days.push({
      iso,
      topLabel: i === 0 ? "Today" : i === 1 ? "Tomorrow" : shortDate.split(",")[0],
      subLabel: shortDate.replace(/^[^,]+,\s*/, ""),
    });
  }
  return days;
}

function formatCustomTime24to12(val = "") {
  if (!val || !val.includes(":")) return val;
  const [hStr, mStr] = val.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${mStr} ${ampm} IST`;
}

export default function ScheduleMeetingSection({ settings = {}, trackingMeta = {} }) {
  const todayIST = useMemo(() => getTodayIST(), []);
  const quickDays = useMemo(() => buildNextDays(6), []);

  const [mode, setMode] = useState(MEETING_MODES[0].id);
  const [meetingDate, setMeetingDate] = useState(quickDays[1]?.iso || todayIST);
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [timeSlot, setTimeSlot] = useState("11:30 AM IST");
  const [customTimeRaw, setCustomTimeRaw] = useState("17:00");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    businessName: "",
    city: "Midnapore",
    topic: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedInfo, setBookedInfo] = useState(null);

  const finalTime = useCustomTime
    ? formatCustomTime24to12(customTimeRaw)
    : timeSlot;

  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");

  const handleBook = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || (!form.phone.trim() && !form.email.trim())) {
      setError("Please enter your name and WhatsApp/phone number (plus email for Google Meet).");
      return;
    }
    if (!meetingDate || !finalTime) {
      setError("Please select both a date and time for your call or online meeting.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/inquiries", {
        method: "POST",
        body: JSON.stringify({
          inquiryType: "meeting",
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          businessName: form.businessName.trim(),
          city: form.city.trim(),
          meetingMode: mode,
          meetingDate,
          meetingTime: finalTime,
          serviceInterest: mode.includes("Online")
            ? "Face-to-Face Online Meeting"
            : mode.includes("In-Person")
            ? "In-Person Studio Meeting"
            : "Scheduled Phone Call",
          packageInterest: trackingMeta.packageName || "Consultation Slot",
          sourceChannel: trackingMeta.sourceChannel || "",
          sourceUrl: trackingMeta.sourceUrl || "",
          catalogueItemCode: trackingMeta.catalogueItemCode || "",
          message: form.topic.trim() || `Requested ${mode} on ${meetingDate} at ${finalTime}`,
        }),
      });
      setBookedInfo({
        name: form.name.trim(),
        mode,
        meetingDate,
        meetingTime: finalTime,
        topic: form.topic.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      });
    } catch (err) {
      setError(err?.message || "Could not schedule meeting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmWaHref = bookedInfo
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(
        `Hello Aditya Web Agency! I just scheduled a ${bookedInfo.mode}.\n• Name: ${
          bookedInfo.name
        }\n• Date: ${bookedInfo.meetingDate}\n• Time: ${bookedInfo.meetingTime}\n• Topic: ${
          bookedInfo.topic || "Website Discussion"
        }`
      )}`
    : "#";

  return (
    <section
      id="schedule-meeting"
      className="py-16 sm:py-20 border-t border-white/[0.08] bg-[#050508]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
            // BOOK YOUR EXACT TIME SLOT
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Schedule a Call or{" "}
            <span className="font-editorial italic font-normal text-sky-400">
              Face-to-Face Meet.
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Prefer to talk before starting? Choose your exact date and time (IST) for a phone
            call, a live Google Meet / Zoom video discussion, or an in-person meet in Midnapore.
          </p>
        </div>

        <div className="rounded-[2rem] bg-[#0c0c12] border border-sky-400/25 p-6 sm:p-10">
          {bookedInfo ? (
            <div className="py-10 text-center space-y-5 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Slot Reserved!
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Your <strong className="text-white">{bookedInfo.mode}</strong> is scheduled for{" "}
                <strong className="text-sky-300">{bookedInfo.meetingDate}</strong> at{" "}
                <strong className="text-emerald-300">{bookedInfo.meetingTime}</strong>. Our desk
                will confirm the link or call right away.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={confirmWaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm"
                >
                  <MessageSquare className="w-4 h-4" /> Confirm Instantly on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setBookedInfo(null);
                    setForm((f) => ({ ...f, topic: "" }));
                  }}
                  className="px-6 py-3 rounded-full border border-white/15 text-white text-sm font-semibold hover:bg-white/[0.04]"
                >
                  Book Another Slot
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBook} className="grid lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: Date, Mode & Time Picker */}
              <div className="lg:col-span-7 space-y-6">
                {/* 1. Mode */}
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-zinc-300 mb-3">
                    1. Choose Meeting Format
                  </label>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {MEETING_MODES.map((m) => {
                      const Icon = m.icon;
                      const active = mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMode(m.id)}
                          className={`text-left p-4 rounded-2xl border transition-all ${
                            active
                              ? "bg-sky-500/15 border-sky-400 text-white shadow-[0_0_24px_rgba(56,189,248,0.16)]"
                              : "bg-black/50 border-white/10 text-zinc-300 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <Icon
                              className={`w-5 h-5 ${active ? "text-sky-300" : "text-zinc-400"}`}
                            />
                            <span
                              className={`font-mono text-[9px] uppercase px-2 py-0.5 rounded-full ${
                                active
                                  ? "bg-sky-400 text-black font-bold"
                                  : "bg-white/[0.06] text-zinc-400"
                              }`}
                            >
                              {m.badge}
                            </span>
                          </div>
                          <div className="font-bold text-sm">{m.short}</div>
                          <div className="text-[11px] text-zinc-400 mt-1 leading-snug">{m.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Date Picker */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <label className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-zinc-300">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" /> 2. Pick Preferred Date
                    </label>
                    <input
                      type="date"
                      min={todayIST}
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-black/70 border border-white/15 focus:border-sky-400 outline-none text-xs font-mono text-white [color-scheme:dark]"
                    />
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {quickDays.map((d) => {
                      const active = meetingDate === d.iso;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => setMeetingDate(d.iso)}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            active
                              ? "bg-sky-400 text-black border-sky-400 font-bold"
                              : "bg-black/50 border-white/10 text-zinc-300 hover:border-white/25"
                          }`}
                        >
                          <div className="text-xs font-semibold">{d.topLabel}</div>
                          <div
                            className={`font-mono text-[10px] mt-0.5 ${
                              active ? "text-black/80" : "text-zinc-400"
                            }`}
                          >
                            {d.subLabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Time Picker */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <label className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-zinc-300">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" /> 3. Pick Time Slot (IST)
                    </label>
                    <button
                      type="button"
                      onClick={() => setUseCustomTime((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[10px] border ${
                        useCustomTime
                          ? "bg-emerald-400 text-black border-emerald-400 font-bold"
                          : "bg-white/[0.04] text-zinc-300 border-white/10 hover:text-white"
                      }`}
                    >
                      {useCustomTime ? "Using Custom Time" : "Choose Exact Custom Time"}
                    </button>
                  </div>

                  {useCustomTime ? (
                    <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-black/50 border border-emerald-400/30">
                      <input
                        type="time"
                        value={customTimeRaw}
                        onChange={(e) => setCustomTimeRaw(e.target.value)}
                        className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-white/15 text-sm font-mono text-white [color-scheme:dark]"
                      />
                      <span className="text-xs font-mono text-emerald-300">
                        Selected: {formatCustomTime24to12(customTimeRaw)}
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {TIME_SLOTS.map((slot) => {
                        const active = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`py-2.5 px-3 rounded-xl font-mono text-xs border transition-all ${
                              active
                                ? "bg-emerald-400 text-black border-emerald-400 font-bold"
                                : "bg-black/50 border-white/10 text-zinc-300 hover:border-white/25"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: Contact Details & Confirm */}
              <div className="lg:col-span-5 rounded-2xl bg-black/45 border border-white/10 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                    // Selected Slot Summary
                  </span>
                  <span className="font-mono text-xs text-emerald-300 font-semibold">
                    {meetingDate} · {finalTime}
                  </span>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs">
                    {error}
                  </div>
                )}

                <input
                  required
                  placeholder="Your Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 focus:border-sky-400 outline-none text-sm text-white"
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Phone / WhatsApp *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 focus:border-sky-400 outline-none text-sm text-white"
                  />
                  <input
                    type="email"
                    required={mode.includes("Online")}
                    placeholder={
                      mode.includes("Online")
                        ? "Email (for Meet Link) *"
                        : "Email (optional)"
                    }
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 focus:border-sky-400 outline-none text-sm text-white"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Business / Brand Name"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 focus:border-sky-400 outline-none text-sm text-white"
                  />
                  <input
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 focus:border-sky-400 outline-none text-sm text-white"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="What would you like to discuss? (e.g. restaurant booking website, budget, live demo)"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 focus:border-sky-400 outline-none text-sm text-white resize-none"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-black font-bold text-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? "Booking Your Slot..." : "Confirm Call / Meeting Slot"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

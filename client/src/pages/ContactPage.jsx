import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageSquare } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import CinemaMasthead from "../components/animations/CinemaMasthead";
import { useSiteData } from "../context/SiteDataContext";
import { apiRequest } from "../services/api";

function LiveISTClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date())
      );
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs text-emerald-300">
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      IST {time || "--:--"}
    </span>
  );
}

export default function ContactPage() {
  const { settings, packages, services } = useSiteData();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    name: "",
    businessName: "",
    phone: "",
    email: "",
    city: "Midnapore",
    serviceInterest: params.get("service") || "Custom Website Development",
    packageInterest: params.get("package") || "Starter Launch",
    budget: params.get("budget") || "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const phoneClean = String(settings.phone || "+91 9476477956").replace(/\s+/g, "");
  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");
  const waMessage = encodeURIComponent(
    `Hello Aditya Web Agency!\nName: ${form.name || "-"}\nBusiness: ${form.businessName || "-"}\nPhone: ${form.phone || "-"}\nService: ${form.serviceInterest}\nPackage: ${form.packageInterest}\nBudget: ${form.budget || "Discuss"}\nDetails: ${form.message || "-"}`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || (!form.phone.trim() && !form.email.trim())) {
      setError("Please enter your name and at least a phone number or email.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/public/inquiries", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Could not submit. Please use WhatsApp or call us.");
    } finally {
      setSubmitting(false);
    }
  };

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Aditya Web Agency",
    url: "https://adityawebagency.in/contact",
    mainEntity: {
      "@type": "ProfessionalService",
      name: "Aditya Web Agency",
      url: "https://adityawebagency.in/",
      telephone: "+91-9476477956",
      email: "bhakataditya0@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Bhakat's Lodge, Khaprail Bazar, Habibpur, Phadi",
        addressLocality: "Midnapore",
        addressRegion: "West Bengal",
        postalCode: "721101",
        addressCountry: "IN",
      },
    },
  };

  return (
    <PageTransition>
      <SeoHead
        title="Contact & Book Website — Midnapore, West Bengal & India | Aditya Web Agency"
        description="Book a hand-coded website starting ₹6,500 + ₹199/mo fixed care from Aditya Web Agency (adityawebagency.in). Call or WhatsApp +91 9476477956 in Midnapore, West Bengal & Pan-India."
        path="/contact"
        keywords="contact Aditya Web Agency, hire website developer Midnapore, WhatsApp web designer West Bengal, adityawebagency.in contact"
        schemas={contactSchema}
      />

      <CinemaMasthead
        reel="REEL 06 // BOOKING DESK"
        title="Let’s Shoot Your"
        accentWord="Next Project."
        subtitle="Send your brief straight to our agency dashboard — or tap WhatsApp for an instant human reply."
        ringText="OPEN 24/7 · FAST REPLY · CALL NOW · "
      />

      <section className="py-16 sm:py-24 bg-[#030304]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[2rem] bg-[#0c0c12] border border-white/10 p-7 space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-amber-400">
                  Direct Desk
                </span>
                <LiveISTClock />
              </div>

              <a
                href={`tel:${phoneClean}`}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/50 transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-400">Call Anytime</div>
                  <div className="text-base font-bold text-white">{settings.phone}</div>
                </div>
              </a>

              <a
                href={`https://wa.me/${waNum}?text=${waMessage}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 hover:bg-emerald-500/15 transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-emerald-300">Fastest Reply</div>
                  <div className="text-base font-bold text-white">Chat on WhatsApp</div>
                </div>
              </a>

              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/50 transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase text-zinc-400">Email</div>
                  <div className="text-sm font-bold text-white break-all">{settings.email}</div>
                </div>
              </a>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-sm text-zinc-300 leading-relaxed">{settings.address}</div>
              </div>

              <div className="flex items-center gap-2 text-xs text-zinc-400 px-1">
                <Clock className="w-4 h-4 text-amber-400" />
                {settings.hours || "Open 24 Hours · Mon–Sun"}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-[#0f0f15] border border-white/10 p-7 sm:p-10">
              {submitted ? (
                <div className="py-12 text-center space-y-5">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="font-display text-3xl font-bold text-white">Inquiry Logged!</h2>
                  <p className="text-zinc-300 max-w-md mx-auto">
                    Thanks <strong>{form.name}</strong> — your project request is inside our studio dashboard. We’ll reach out shortly.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={`https://wa.me/${waNum}?text=${waMessage}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3 rounded-full bg-emerald-500 text-black font-bold text-sm"
                    >
                      Also Send on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-6 py-3 rounded-full border border-white/15 text-white text-sm font-semibold"
                    >
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="font-mono text-xs uppercase tracking-[0.24em] text-amber-400">
                    // Project Brief
                  </div>
                  {error && (
                    <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                      {error}
                    </div>
                  )}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <input required placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white" />
                    <input placeholder="Business Name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white" />
                    <input placeholder="Phone / WhatsApp *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white" />
                    <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white" />
                    <select value={form.serviceInterest} onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white">
                      {(services.length > 0 ? services.map((s) => s.title) : ["Custom Website Development", "Website Management & Maintenance", "Local & Technical SEO", "Google Business Profile Management"]).map((title) => (
                        <option key={title} value={title}>{title}</option>
                      ))}
                    </select>
                    <select value={form.packageInterest} onChange={(e) => setForm({ ...form, packageInterest: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white">
                      {(packages.length > 0 ? packages.map((p) => p.name) : ["Starter Launch", "Growth Multi-Page", "Cinema Animated Pro"]).map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                      <option value="Custom Requirement">Custom Requirement</option>
                    </select>
                    <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white" />
                    <input placeholder="Estimated Budget (e.g. ₹6,500 + ₹199/mo)" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white" />
                  </div>
                  <textarea rows={4} placeholder="Describe your website, features, SEO or Google Profile goal..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3.5 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white resize-none" />
                  <div className="flex flex-wrap gap-3">
                    <button type="submit" disabled={submitting} className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-black font-bold text-sm transition-colors">
                      <Send className="w-4 h-4" />
                      {submitting ? "Sending..." : "Submit Brief"}
                    </button>
                    <a href={`https://wa.me/${waNum}?text=${waMessage}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-semibold text-sm hover:bg-emerald-500/25">
                      Send on WhatsApp
                    </a>
                  </div>
                </form>
              )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

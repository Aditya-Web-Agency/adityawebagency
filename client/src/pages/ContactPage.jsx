import { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
  ChevronDown,
  Check,
  Sparkles,
  Briefcase,
  Globe,
} from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import CinemaMasthead from "../components/animations/CinemaMasthead";
import ScheduleMeetingSection from "../components/contact/ScheduleMeetingSection";
import BecomeSalesAgentSection from "../components/contact/BecomeSalesAgentSection";
import { useSiteData } from "../context/SiteDataContext";
import { apiRequest, formatINR } from "../services/api";
import { getAddonIcon, computePresetTotals } from "../utils/pricingHelpers";

const BUSINESS_TYPES = [
  {
    id: "showcase",
    label: "Cafe / Shop / Salon",
    packageMatch: "Frontend Website",
    serviceMatch: "Frontend Website Build",
    addons: [],
  },
  {
    id: "management",
    label: "Gym / Tuition / Clinic",
    packageMatch: "Frontend + Server System",
    serviceMatch: "Server, Booking & Management Systems",
    addons: ["server"],
  },
  {
    id: "booking_pay",
    label: "Turf / Restaurant / Store",
    packageMatch: "Server + Payment Gateway",
    serviceMatch: "Payment Gateway Integration",
    addons: ["server", "gateway"],
  },
  {
    id: "growth_suite",
    label: "Complete Suite + SEO",
    packageMatch: "Complete Suite + On-Site SEO",
    serviceMatch: "On-Site SEO Setup",
    addons: ["server", "gateway", "seo"],
  },
  {
    id: "marketing_only",
    label: "Maps SEO / Instagram",
    packageMatch: "Frontend Website",
    serviceMatch: "Google Business Profile Management",
    addons: ["gbp", "instagram"],
  },
  {
    id: "custom",
    label: "Other / Custom",
    hint: "Tell us your idea",
    packageMatch: "Custom Requirement",
    serviceMatch: "Frontend Website Build",
    addons: [],
  },
];

const PACKAGE_ADDON_MAP = {
  "Frontend Website": [],
  "Frontend + Server System": ["server"],
  "Server + Payment Gateway": ["server", "gateway"],
  "Complete Suite + On-Site SEO": ["server", "gateway", "seo"],
};

const QUICK_CITIES = ["Midnapore", "Kharagpur", "Kolkata", "Howrah", "Pan-India"];

function normalizePkgName(str = "") {
  return String(str)
    .toLowerCase()
    .replace(/\+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveCatalogueItemCode(pkgName = "", explicitCode = "") {
  if (explicitCode && String(explicitCode).trim()) {
    return String(explicitCode).trim().toUpperCase();
  }
  const clean = normalizePkgName(pkgName);
  if (clean.includes("complete suite")) return "AWA-04";
  if (clean.includes("payment gateway")) return "AWA-03";
  if (clean.includes("server system")) return "AWA-02";
  if (clean.includes("frontend")) return "AWA-01";
  return "";
}

function resolveSourceChannel(params, pkgParam = "") {
  const utm = (params.get("utm_source") || params.get("ref") || "").toLowerCase();
  if (utm.includes("catalogue") || utm === "wa_cat") return "WhatsApp Catalogue";
  if (utm.includes("whatsapp") || utm === "wa") return "WhatsApp";
  if (utm.includes("insta")) return "Instagram";
  if (utm.includes("google") || utm.includes("gbp")) return "Google Search / GBP";
  if (utm) return utm;

  const ref = (typeof document !== "undefined" ? document.referrer || "" : "").toLowerCase();
  if (ref.includes("wa.me") || ref.includes("whatsapp")) return "WhatsApp";
  if (ref.includes("instagram.com")) return "Instagram";
  if (ref.includes("google.")) return "Google Search";
  if (ref.includes("adityawebagency.in") || ref.includes("localhost")) return "Website Internal";
  if (pkgParam) return "WhatsApp Catalogue / External Link";
  return "Website Direct";
}

function getTrackSessionKey() {
  try {
    let sid = sessionStorage.getItem("awa_track_sid");
    if (!sid) {
      sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem("awa_track_sid", sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

function detectAddonsFromParam(text = "", availableAddons = []) {
  const lower = String(text).toLowerCase();
  const found = [];
  for (const addon of availableAddons) {
    const slug = (addon.slug || addon._id || "").toLowerCase();
    const labelFirst = String(addon.label || "").toLowerCase().split(" ")[0];
    if ((slug && lower.includes(slug)) || (labelFirst && lower.includes(labelFirst))) {
      found.push(addon.slug || addon._id);
    }
  }
  if (lower.includes("payment") && !found.includes("gateway")) found.push("gateway");
  if (lower.includes("google") && !found.includes("gbp")) found.push("gbp");
  if (lower.includes("social") && !found.includes("instagram")) found.push("instagram");
  return found;
}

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
  const { settings, packages, services, addons } = useSiteData();
  const [params] = useSearchParams();

  const baseFrontend = Number(settings.startingPrice ?? 6500);
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);

  const extraModules = useMemo(
    () =>
      (addons || [])
        .filter((a) => a.active !== false)
        .map((a) => ({
          id: a.slug || a._id,
          label: a.label.split("(")[0].trim(),
          fullLabel: a.label,
          tag:
            a.kind === "monthly"
              ? `+${formatINR(a.price)}/mo`
              : `+${formatINR(a.price)}`,
          price: Number(a.price || 0),
          kind: a.kind === "monthly" ? "monthly" : "once",
          icon: getAddonIcon(a.icon),
        })),
    [addons]
  );

  const packageOptions = useMemo(() => {
    const live = (packages || []).map((p) => ({
      name: p.name,
      tierLabel: p.tierLabel || "Package",
      price: Number(p.startingPrice || baseFrontend),
      maint: Number(p.monthlyMaintenance || fixedMaint),
      delivery: p.deliveryEstimate || "7–14 Days",
      idealFor: p.idealFor || p.description || "",
      popular: Boolean(p.popular),
    }));
    live.push({
      name: "Custom Requirement",
      tierLabel: "Flexible Scope",
      price: null,
      maint: fixedMaint,
      delivery: "Custom Timeline",
      idealFor: "Need something unique? Pick your features or describe below.",
      popular: false,
    });
    return live;
  }, [packages, baseFrontend, fixedMaint]);

  const serviceOptions = useMemo(
    () =>
      services?.length > 0
        ? services.map((s) => ({ title: s.title, price: s.startingPrice || "" }))
        : [
            { title: "Frontend Website Build", price: "₹6,500 once" },
            { title: "Server, Booking & Management Systems", price: "+ ₹5,000 once" },
            { title: "Payment Gateway Integration", price: "+ ₹3,000 once" },
            { title: "On-Site SEO Setup", price: "₹1,500 once" },
            { title: "Google Business Profile Management", price: "₹500 / month" },
            { title: "Instagram & Social Media Handling", price: "₹1,000 / month" },
          ],
    [services]
  );

  const paramPackage = params.get("package") || "";
  const paramService = params.get("service") || "";
  const paramBudget = params.get("budget") || "";
  const paramSection = params.get("section") || "";
  const paramItem = params.get("item") || params.get("code") || "";

  const matchedPkgObj = useMemo(() => {
    if (!paramPackage) return null;
    const normParam = normalizePkgName(paramPackage);
    return (
      packageOptions.find((p) => normalizePkgName(p.name) === normParam) ||
      packageOptions.find(
        (p) =>
          p.name !== "Custom Requirement" &&
          (normParam.includes(normalizePkgName(p.name)) ||
            normalizePkgName(p.name).includes(normParam))
      ) ||
      null
    );
  }, [paramPackage, packageOptions]);

  const initialMatchPkg = matchedPkgObj?.name || (paramPackage ? "Custom Requirement" : "Frontend Website");

  const initialAddons =
    PACKAGE_ADDON_MAP[initialMatchPkg] !== undefined
      ? PACKAGE_ADDON_MAP[initialMatchPkg]
      : detectAddonsFromParam(`${paramPackage} ${paramService}`, addons);

  const sourceChannel = useMemo(
    () => resolveSourceChannel(params, paramPackage),
    [params, paramPackage]
  );
  const catalogueItemCode = useMemo(
    () => resolveCatalogueItemCode(initialMatchPkg || paramPackage, paramItem),
    [initialMatchPkg, paramPackage, paramItem]
  );

  // Smooth-scroll directly to the relevant section or pre-selected brief when opened via deep link
  useEffect(() => {
    const targetId =
      paramSection === "meeting"
        ? "schedule-meeting"
        : paramSection === "sales-agent"
        ? "become-sales-agent"
        : paramPackage
        ? "project-brief"
        : "";
    if (!targetId) return;
    const t = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 300);
    return () => clearTimeout(t);
  }, [paramSection, paramPackage]);

  // Track deep-link package visits once per browser session + package
  useEffect(() => {
    if (!paramPackage && !paramItem) return;
    const pkgLabel = matchedPkgObj?.name || paramPackage;
    const code = resolveCatalogueItemCode(pkgLabel, paramItem);
    const sessionKey = getTrackSessionKey();
    const apiBase = import.meta.env.VITE_API_URL || "/api";
    fetch(`${apiBase}/public/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventType: "package_link_visit",
        page: "/contact",
        packageName: pkgLabel,
        itemCode: code,
        sourceChannel,
        fullUrl: window.location.href,
        referrer: document.referrer || "",
        sessionKey,
      }),
    }).catch(() => {});
  }, [paramPackage, paramItem, matchedPkgObj?.name, sourceChannel]);

  const formatEstimate = (pickedKeys, pkgName) => {
    if (pkgName === "Custom Requirement" && pickedKeys.length === 0) return "";
    const foundPkg = packageOptions.find((p) => p.name === pkgName);
    if (
      foundPkg &&
      foundPkg.price > 0 &&
      pickedKeys.length === 0 &&
      pkgName !== "Frontend Website"
    ) {
      return `${formatINR(foundPkg.price)} once + ${formatINR(foundPkg.maint)}/mo`;
    }
    const once =
      baseFrontend +
      extraModules
        .filter((m) => m.kind === "once" && pickedKeys.includes(m.id))
        .reduce((s, m) => s + m.price, 0);
    const mo =
      fixedMaint +
      extraModules
        .filter((m) => m.kind === "monthly" && pickedKeys.includes(m.id))
        .reduce((s, m) => s + m.price, 0);
    return `${formatINR(once)} once + ${formatINR(mo)}/mo`;
  };

  const [selectedBiz, setSelectedBiz] = useState("");
  const [selectedAddons, setSelectedAddons] = useState(initialAddons);
  const [budgetEdited, setBudgetEdited] = useState(Boolean(paramBudget));
  const [pkgMenuOpen, setPkgMenuOpen] = useState(false);
  const [svcMenuOpen, setSvcMenuOpen] = useState(false);

  const pkgRef = useRef(null);
  const svcRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    businessName: "",
    phone: "",
    email: "",
    city: "Midnapore",
    serviceInterest:
      serviceOptions.find((s) => s.title.toLowerCase() === paramService.toLowerCase())?.title ||
      serviceOptions[0]?.title ||
      "Frontend Website Build",
    packageInterest: initialMatchPkg,
    budget: paramBudget || formatEstimate(initialAddons, initialMatchPkg),
    message:
      paramPackage && initialMatchPkg === "Custom Requirement"
        ? `Interested in: ${paramPackage}`
        : "",
  });

  // Sync URL ?package= cleanly (including when dynamic packages load asynchronously)
  useEffect(() => {
    if (!paramPackage) return;
    const targetName = matchedPkgObj?.name || initialMatchPkg;
    const mappedAddons =
      PACKAGE_ADDON_MAP[targetName] !== undefined
        ? PACKAGE_ADDON_MAP[targetName]
        : detectAddonsFromParam(`${paramPackage} ${paramService}`, addons);
    const bizPreset = BUSINESS_TYPES.find((b) => b.packageMatch === targetName);
    const targetService =
      (paramService &&
        serviceOptions.find((s) => s.title.toLowerCase() === paramService.toLowerCase())?.title) ||
      bizPreset?.serviceMatch ||
      serviceOptions[0]?.title ||
      "Frontend Website Build";

    const nextBudget = paramBudget
      ? paramBudget
      : matchedPkgObj?.price
      ? `${formatINR(matchedPkgObj.price)} once + ${formatINR(matchedPkgObj.maint ?? fixedMaint)}/mo`
      : formatEstimate(mappedAddons, targetName);

    if (bizPreset) setSelectedBiz(bizPreset.id);
    setSelectedAddons(mappedAddons);
    setForm((f) => ({
      ...f,
      packageInterest: targetName,
      serviceInterest: targetService,
      ...(budgetEdited ? {} : { budget: nextBudget }),
    }));
  }, [paramPackage, paramService, paramBudget, matchedPkgObj, initialMatchPkg, addons, serviceOptions, fixedMaint, budgetEdited]);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onOutside = (e) => {
      if (pkgRef.current && !pkgRef.current.contains(e.target)) setPkgMenuOpen(false);
      if (svcRef.current && !svcRef.current.contains(e.target)) setSvcMenuOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setPkgMenuOpen(false);
        setSvcMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  const applyBusinessPreset = (preset) => {
    setSelectedBiz(preset.id);
    setSelectedAddons(preset.addons);
    setBudgetEdited(false);
    setForm((f) => ({
      ...f,
      packageInterest: preset.packageMatch,
      serviceInterest: preset.serviceMatch,
      budget: formatEstimate(preset.addons, preset.packageMatch),
    }));
  };

  const selectPackage = (pkg) => {
    const buildFromPkg = PACKAGE_ADDON_MAP[pkg.name];
    const monthlyKeys = extraModules.filter((m) => m.kind === "monthly").map((m) => m.id);
    const monthlyKept = selectedAddons.filter((id) => monthlyKeys.includes(id));
    const nextAddons = buildFromPkg ? [...new Set([...buildFromPkg, ...monthlyKept])] : [];
    setSelectedAddons(nextAddons);
    setPkgMenuOpen(false);
    setBudgetEdited(false);
    const monthlyExtra = extraModules
      .filter((m) => m.kind === "monthly" && monthlyKept.includes(m.id))
      .reduce((s, m) => s + m.price, 0);
    const calcBudget =
      pkg.price > 0
        ? `${formatINR(pkg.price)} once + ${formatINR(
            Number(pkg.maint ?? fixedMaint) + monthlyExtra
          )}/mo`
        : formatEstimate(nextAddons, pkg.name);
    setForm((f) => ({
      ...f,
      packageInterest: pkg.name,
      budget: calcBudget,
    }));
  };

  const toggleAddon = (id) => {
    const next = selectedAddons.includes(id)
      ? selectedAddons.filter((x) => x !== id)
      : [...selectedAddons, id];
    setSelectedAddons(next);

    // Smartly resolve matching package name from selected build modules
    const onceKeys = extraModules.filter((m) => m.kind === "once").map((m) => m.id);
    const pickedOnce = next.filter((x) => onceKeys.includes(x));
    const hasS = pickedOnce.includes("server");
    const hasG = pickedOnce.includes("gateway");
    const hasSeo = pickedOnce.includes("seo");
    let matchedPkg = form.packageInterest;
    if (pickedOnce.length === 0) matchedPkg = "Frontend Website";
    else if (pickedOnce.every((k) => ["server", "gateway", "seo"].includes(k))) {
      if (hasS && hasG && hasSeo) matchedPkg = "Complete Suite + On-Site SEO";
      else if (hasS && hasG && !hasSeo) matchedPkg = "Server + Payment Gateway";
      else if (hasS && !hasG && !hasSeo) matchedPkg = "Frontend + Server System";
      else matchedPkg = "Custom Requirement";
    } else {
      matchedPkg = "Custom Requirement";
    }

    setForm((f) => ({
      ...f,
      packageInterest: matchedPkg,
      ...(budgetEdited ? {} : { budget: formatEstimate(next, matchedPkg) }),
    }));
  };

  const activePackageObj =
    packageOptions.find((p) => p.name === form.packageInterest) || packageOptions[0];

  const activeServiceObj =
    serviceOptions.find((s) => s.title === form.serviceInterest) || serviceOptions[0];

  const addonSummaryText = extraModules
    .filter((m) => selectedAddons.includes(m.id))
    .map((m) => m.label)
    .join(", ");

  const phoneClean = String(settings.phone || "+91 9476477956").replace(/\s+/g, "");
  const contactEmail = String(settings.email || "contact@adityawebagency.in").trim();
  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");
  const plainBriefText = `Hello Aditya Web Agency!\nName: ${form.name || "-"}\nBusiness: ${
    form.businessName || "-"
  }\nPhone: ${form.phone || "-"}\nCity: ${form.city || "-"}\nService: ${
    form.serviceInterest
  }\nPackage: ${form.packageInterest}${
    addonSummaryText ? `\nModules: ${addonSummaryText}` : ""
  }\nEstimated Budget: ${form.budget || "Discuss"}\nDetails: ${form.message || "-"}`;
  const waMessage = encodeURIComponent(plainBriefText);
  const mailHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `Website Inquiry — ${form.businessName || form.name || form.packageInterest}`
  )}&body=${encodeURIComponent(plainBriefText)}`;

  const trackWhatsAppTap = () => {
    const pkgName = activePackageObj?.name || form.packageInterest || paramPackage;
    const code = resolveCatalogueItemCode(pkgName, paramItem);
    const apiBase = import.meta.env.VITE_API_URL || "/api";
    fetch(`${apiBase}/public/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventType: "wa_click",
        page: "/contact",
        packageName: pkgName,
        itemCode: code,
        sourceChannel,
        fullUrl: window.location.href,
        referrer: document.referrer || "",
        sessionKey: getTrackSessionKey(),
      }),
    }).catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || (!form.phone.trim() && !form.email.trim())) {
      setError("Please enter your name and at least a phone number or email.");
      return;
    }
    setSubmitting(true);
    try {
      const enrichedMessage = [
        addonSummaryText ? `Selected features: ${addonSummaryText}` : "",
        form.message.trim(),
      ]
        .filter(Boolean)
        .join("\n");

      const activeCode = resolveCatalogueItemCode(form.packageInterest, paramItem);

      await apiRequest("/public/inquiries", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          message: enrichedMessage,
          sourceChannel,
          sourceUrl: window.location.href,
          catalogueItemCode: activeCode,
        }),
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
      email: "contact@adityawebagency.in",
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
        title={`Contact & Book Website — Midnapore, West Bengal & India | ${
          settings.agencyName || "Aditya Web Agency"
        }`}
        description={`Book a hand-coded website starting ${formatINR(baseFrontend)} + ${formatINR(
          fixedMaint
        )}/mo fixed care from Aditya Web Agency (adityawebagency.in). Call or WhatsApp ${
          settings.phone || "+91 9476477956"
        } in Midnapore, West Bengal & Pan-India.`}
        path="/contact"
        keywords="contact Aditya Web Agency, hire website developer Midnapore, WhatsApp web designer West Bengal, adityawebagency.in contact"
        schemas={contactSchema}
      />

      <CinemaMasthead
        reel="REEL 06 // BOOKING & PARTNERSHIP DESK"
        title="Let’s Shoot Your"
        accentWord="Next Project."
        subtitle="Send a project brief, schedule a call or face-to-face online meeting for your preferred date & time, or apply to become a 10% commission sales partner."
        ringText="OPEN 24/7 · MEET OR CALL · EARN 10% · "
      />

      <section id="project-brief" className="py-16 sm:py-24 bg-[#030304]">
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
                onClick={trackWhatsAppTap}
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
                href={mailHref}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/50 transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase text-zinc-400">Email</div>
                  <div className="text-sm font-bold text-white break-all">{contactEmail}</div>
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

              {(settings.socials?.instagram || settings.socials?.facebook || settings.socials?.linkedin) && (
                <div className="pt-3 border-t border-white/[0.08] flex flex-wrap gap-2">
                  {settings.socials?.instagram && (
                    <a
                      href={settings.socials.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full border border-pink-400/30 bg-pink-500/10 text-xs font-semibold text-pink-300 hover:bg-pink-500/20 transition-colors"
                    >
                      Instagram ↗
                    </a>
                  )}
                  {settings.socials?.facebook && (
                    <a
                      href={settings.socials.facebook}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 transition-colors"
                    >
                      Facebook ↗
                    </a>
                  )}
                  {settings.socials?.linkedin && (
                    <a
                      href={settings.socials.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.03] text-xs font-semibold text-zinc-300 hover:border-amber-400 hover:text-amber-300 transition-colors"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-[#0f0f15] border border-white/10 p-6 sm:p-9">
            {submitted ? (
              <div className="py-12 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="font-display text-3xl font-bold text-white">Inquiry Logged!</h2>
                <p className="text-zinc-300 max-w-md mx-auto">
                  Thanks <strong>{form.name}</strong> — your brief for{" "}
                  <span className="text-amber-300">{form.packageInterest}</span> is inside our studio
                  dashboard. We’ll reach out shortly.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/${waNum}?text=${waMessage}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={trackWhatsAppTap}
                    className="px-6 py-3 rounded-full bg-emerald-500 text-black font-bold text-sm"
                  >
                    Also Send on WhatsApp
                  </a>
                  <a
                    href={mailHref}
                    className="px-6 py-3 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 font-semibold text-sm hover:bg-sky-500/25"
                  >
                    Send via Email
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
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-xs uppercase tracking-[0.24em] text-amber-400">
                    // Smart Project Brief
                  </div>
                  {form.budget && (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 font-mono text-[11px] font-semibold text-emerald-300">
                      Est: {form.budget}
                    </span>
                  )}
                </div>

                {paramPackage && activePackageObj && (
                  <div className="rounded-2xl bg-amber-400/10 border border-amber-400/40 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {catalogueItemCode && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-400 text-black font-mono text-[10px] font-bold">
                            {catalogueItemCode}
                          </span>
                        )}
                        <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                          Plan Pre-Selected From Link
                        </span>
                      </div>
                      <div className="text-base font-bold text-white mt-1">
                        {activePackageObj.name}
                      </div>
                      <div className="text-xs text-zinc-300 mt-0.5">
                        {activePackageObj.delivery ? `Delivery: ${activePackageObj.delivery} · ` : ""}
                        {activePackageObj.idealFor}
                      </div>
                    </div>
                    <div className="text-right">
                      {activePackageObj.price ? (
                        <div className="font-display text-xl font-bold text-amber-300">
                          {formatINR(activePackageObj.price)}
                        </div>
                      ) : null}
                      <div className="font-mono text-[10px] text-emerald-300">
                        + {formatINR(activePackageObj.maint ?? fixedMaint)}/mo Fixed Care
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                    {error}
                  </div>
                )}

                {/* STEP 1: 1-Tap Business Type Preset */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    1. Quick Pick: What type of project do you need?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BUSINESS_TYPES.map((biz) => {
                      const active = selectedBiz === biz.id;
                      const calc = computePresetTotals({ addonSlugs: biz.addons }, settings, addons);
                      const hint =
                        biz.hint ||
                        (biz.id === "marketing_only"
                          ? `Site + ${formatINR(calc.monthlyTotal)}/mo`
                          : `Best fit: ${formatINR(calc.oneTimeTotal)}`);
                      return (
                        <button
                          key={biz.id}
                          type="button"
                          onClick={() => applyBusinessPreset(biz)}
                          className={`text-left p-2.5 rounded-xl border transition-all ${
                            active
                              ? "bg-amber-400/15 border-amber-400 text-white"
                              : "bg-black/50 border-white/10 hover:border-white/25 text-zinc-300"
                          }`}
                        >
                          <div className="text-xs font-bold leading-snug">{biz.label}</div>
                          <div
                            className={`font-mono text-[10px] mt-0.5 ${
                              active ? "text-amber-300" : "text-zinc-500"
                            }`}
                          >
                            {hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 2: Intelligent Rich Dropdowns (Package + Primary Service) */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Intelligent Package Dropdown */}
                  <div className="relative" ref={pkgRef}>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                      Recommended Package
                    </label>
                    <button
                      type="button"
                      aria-expanded={pkgMenuOpen}
                      onClick={() => {
                        setPkgMenuOpen((o) => !o);
                        setSvcMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-3 rounded-xl bg-black/75 border text-left flex items-center justify-between gap-2 transition-colors ${
                        pkgMenuOpen
                          ? "border-amber-400"
                          : "border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="text-sm font-semibold text-white truncate">
                            {activePackageObj?.name}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 mt-0.5 truncate">
                          {activePackageObj?.price
                            ? `${formatINR(activePackageObj.price)} once + ₹${activePackageObj.maint}/mo · ${activePackageObj.delivery}`
                            : "Custom modular scope"}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                          pkgMenuOpen ? "rotate-180 text-amber-400" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {pkgMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 right-0 mt-2 z-30 rounded-2xl bg-[#13131c] border border-white/15 shadow-2xl p-1.5 space-y-1 max-h-80 overflow-y-auto"
                        >
                          {packageOptions.map((pkg) => {
                            const picked = pkg.name === form.packageInterest;
                            return (
                              <button
                                key={pkg.name}
                                type="button"
                                onClick={() => selectPackage(pkg)}
                                className={`w-full text-left p-2.5 rounded-xl transition-colors flex items-start justify-between gap-2 ${
                                  picked
                                    ? "bg-amber-400/15 border border-amber-400/40"
                                    : "hover:bg-white/[0.06] border border-transparent"
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-bold text-white">
                                      {pkg.name}
                                    </span>
                                    {pkg.popular && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black font-mono text-[9px] font-bold uppercase">
                                        Popular
                                      </span>
                                    )}
                                  </div>
                                  {pkg.idealFor && (
                                    <div className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                                      {pkg.idealFor}
                                    </div>
                                  )}
                                  <div className="font-mono text-[10px] text-emerald-400 mt-0.5">
                                    {pkg.price
                                      ? `${formatINR(pkg.price)} + ₹${pkg.maint}/mo · ${pkg.delivery}`
                                      : pkg.delivery}
                                  </div>
                                </div>
                                {picked && <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Intelligent Primary Focus Dropdown */}
                  <div className="relative" ref={svcRef}>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                      Primary Focus
                    </label>
                    <button
                      type="button"
                      aria-expanded={svcMenuOpen}
                      onClick={() => {
                        setSvcMenuOpen((o) => !o);
                        setPkgMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-3 rounded-xl bg-black/75 border text-left flex items-center justify-between gap-2 transition-colors ${
                        svcMenuOpen
                          ? "border-amber-400"
                          : "border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="text-sm font-semibold text-white truncate">
                            {activeServiceObj?.title}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 mt-0.5 truncate">
                          {activeServiceObj?.price || "Custom scope"}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                          svcMenuOpen ? "rotate-180 text-amber-400" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {svcMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 right-0 mt-2 z-30 rounded-2xl bg-[#13131c] border border-white/15 shadow-2xl p-1.5 space-y-1 max-h-72 overflow-y-auto"
                        >
                          {serviceOptions.map((svc) => {
                            const picked = svc.title === form.serviceInterest;
                            return (
                              <button
                                key={svc.title}
                                type="button"
                                onClick={() => {
                                  setForm((f) => ({ ...f, serviceInterest: svc.title }));
                                  setSvcMenuOpen(false);
                                }}
                                className={`w-full text-left p-2.5 rounded-xl transition-colors flex items-center justify-between gap-2 ${
                                  picked
                                    ? "bg-amber-400/15 border border-amber-400/40"
                                    : "hover:bg-white/[0.06] border border-transparent"
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {svc.title}
                                  </div>
                                  {svc.price && (
                                    <div className="font-mono text-[10px] text-amber-300 mt-0.5">
                                      {svc.price}
                                    </div>
                                  )}
                                </div>
                                {picked && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* STEP 3: Optional Add-On Feature Pills */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                      Add / Remove Features (Auto-Updates Quote)
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500">
                      Base {formatINR(baseFrontend)} + {formatINR(fixedMaint)}/mo
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {extraModules.map((mod) => {
                      const Icon = mod.icon;
                      const active = selectedAddons.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => toggleAddon(mod.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            active
                              ? "bg-emerald-500/15 border-emerald-400/60 text-emerald-200"
                              : "bg-black/50 border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{mod.label}</span>
                          <span className="font-mono text-[10px] opacity-80">{mod.tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 4: Contact Fields */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Your Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
                  />
                  <input
                    placeholder="Business / Shop Name"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
                  />
                  <input
                    placeholder="Phone / WhatsApp *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
                  />

                  <div>
                    <input
                      placeholder="City"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {QUICK_CITIES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, city: c }))}
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] border transition-colors ${
                            form.city.toLowerCase() === c.toLowerCase()
                              ? "bg-amber-400/20 border-amber-400/50 text-amber-300"
                              : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <input
                      placeholder="Estimated Budget (auto or custom)"
                      value={form.budget}
                      onChange={(e) => {
                        setBudgetEdited(true);
                        setForm({ ...form, budget: e.target.value });
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
                    />
                    {budgetEdited && (
                      <button
                        type="button"
                        onClick={() => {
                          setBudgetEdited(false);
                          setForm((f) => ({
                            ...f,
                            budget: formatEstimate(selectedAddons, form.packageInterest),
                          }));
                        }}
                        className="mt-1.5 font-mono text-[10px] text-amber-400 hover:underline"
                      >
                        Reset to auto-calculated estimate
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  rows={3}
                  placeholder="Anything extra? Tell us about your business, menu/booking needs, or existing website link..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/10 focus:border-amber-400 outline-none text-sm text-white resize-none"
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-black font-bold text-sm transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? "Sending..." : "Submit Brief"}
                  </button>
                  <a
                    href={`https://wa.me/${waNum}?text=${waMessage}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={trackWhatsAppTap}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-semibold text-sm hover:bg-emerald-500/25"
                  >
                    Send on WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <ScheduleMeetingSection
        settings={settings}
        trackingMeta={{
          packageName: activePackageObj?.name || paramPackage || "",
          sourceChannel,
          sourceUrl: typeof window !== "undefined" ? window.location.href : "",
          catalogueItemCode,
        }}
      />

      <BecomeSalesAgentSection settings={settings} />
    </PageTransition>
  );
}

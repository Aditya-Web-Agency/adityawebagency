export const DEFAULT_SETTINGS = {
  agencyName: "Aditya Web Agency",
  tagline: "Cinematic Websites, Management, SEO & Social Media",
  announcementText: "Frontend websites ₹6,500 · Fixed ₹199/mo maintenance",
  startingPrice: 6500,
  defaultMonthlyMaintenance: 199,
  upiId: "adityaba.4403-1@oksbi",
  upiPayeeName: "Aditya Web Agency",
  phone: "+91 9476477956",
  whatsapp: "919476477956",
  email: "contact@adityawebagency.in",
  address:
    "Bhakat's Lodge, Khaprail Bazar, Habibpur, Phadi, Midnapore, West Bengal 721101",
  hours: "Open 24 Hours · Mon–Sun",
  cities: [
    "Midnapore",
    "Kolkata",
    "Kharagpur",
    "Howrah",
    "Durgapur",
    "Asansol",
    "Haldia",
    "Tamluk",
    "Bankura",
    "Burdwan",
    "Siliguri",
  ],
  socials: {
    linkedin: "https://www.linkedin.com/in/aditya-bhakat-anshu/",
    github: "https://github.com/Bhakat-Aditya",
  },
};

export const DEFAULT_PACKAGES = [
  {
    _id: "pkg-1",
    name: "Frontend Website",
    tierLabel: "Base Build",
    startingPrice: 6500,
    priceSuffix: "",
    monthlyMaintenance: 199,
    deliveryEstimate: "5–7 Days",
    idealFor: "Cafes, salons, shops, clinics & personal brands",
    description:
      "Hand-coded, responsive multi-page frontend website with smooth cinematic animations, clear readability, gallery/menu & direct WhatsApp/call buttons.",
    features: [
      "Custom hand-coded React multi-page frontend (zero templates)",
      "Responsive on mobile, tablet & desktop",
      "Smooth movie, subtitle & circle animations",
      "Gallery, menu/services, pricing & contact sections",
      "Direct WhatsApp & Click-to-Call integration",
      "Fixed ₹199/month maintenance & updates",
    ],
    notIncluded: [
      "Server / database / admin panel (+₹5,000 once)",
      "Payment gateway (+₹3,000 once)",
      "On-Site SEO setup (+₹1,500 once)",
    ],
    accentColor: "#f59e0b",
    popular: false,
  },
  {
    _id: "pkg-2",
    name: "Frontend + Server System",
    tierLabel: "Most Popular",
    startingPrice: 11500,
    priceSuffix: "",
    monthlyMaintenance: 199,
    deliveryEstimate: "10–14 Days",
    idealFor: "Restaurant booking, gym membership cards, tuition centres & clinics",
    description:
      "₹6,500 frontend website + ₹5,000 dedicated server & database system — built for live bookings, member cards, fee/student management & admin dashboards.",
    features: [
      "Everything in Frontend Website (₹6,500)",
      "Dedicated Node.js + MongoDB server (+₹5,000 once)",
      "Custom booking flow (restaurant tables, turf slots, appointments)",
      "Or management system (gym membership card, tuition centre students/fees)",
      "Protected Admin Panel to control content & records",
      "Fixed ₹199/month maintenance & care",
    ],
    notIncluded: [
      "Payment gateway (+₹3,000 once)",
      "On-Site SEO setup (+₹1,500 once)",
    ],
    accentColor: "#38bdf8",
    popular: true,
  },
  {
    _id: "pkg-3",
    name: "Server + Payment Gateway",
    tierLabel: "Accept Online Payments",
    startingPrice: 14500,
    priceSuffix: "",
    monthlyMaintenance: 199,
    deliveryEstimate: "2 Weeks",
    idealFor: "Online stores, prepaid turf/restaurant booking & paid memberships",
    description:
      "₹6,500 frontend + ₹5,000 server + ₹3,000 payment gateway integration to collect UPI, cards & netbanking payments right on your site.",
    features: [
      "Everything in Frontend + Server System (₹11,500)",
      "Razorpay / PhonePe / UPI Payment Gateway (+₹3,000 once)",
      "Automated payment confirmation & order/booking records",
      "Admin dashboard payment tracking",
      "Fixed ₹199/month maintenance & care",
    ],
    notIncluded: ["On-Site SEO setup (+₹1,500 once)"],
    accentColor: "#10b981",
    popular: false,
  },
  {
    _id: "pkg-4",
    name: "Complete Suite + On-Site SEO",
    tierLabel: "All-In-One Build",
    startingPrice: 16000,
    priceSuffix: "",
    monthlyMaintenance: 199,
    deliveryEstimate: "2–3 Weeks",
    idealFor: "Businesses wanting full automation + Google indexing from day 1",
    description:
      "₹6,500 frontend + ₹5,000 server + ₹3,000 payment gateway + ₹1,500 one-time On-Site SEO setup — everything ready to sell and rank.",
    features: [
      "Frontend Website (₹6,500) + Server System (₹5,000)",
      "Payment Gateway Integration (₹3,000 once)",
      "Complete On-Site SEO Setup (₹1,500 once — NOT monthly)",
      "Meta tags, LocalBusiness JSON-LD schema & sitemap.xml",
      "Google Search Console submission & speed optimization",
      "Fixed ₹199/month maintenance & care",
    ],
    notIncluded: [
      "Google Profile management (+₹500/mo optional)",
      "Instagram handling (+₹1,000/mo optional)",
    ],
    accentColor: "#a855f7",
    popular: false,
  },
];

export const DEFAULT_SERVICES = [
  {
    _id: "svc-1",
    slug: "website-development",
    number: "01",
    title: "Frontend Website Build",
    subtitle: "Hand-coded, fast & cinematic — base ₹6,500",
    description:
      "Every project starts with a clean, mobile-first React frontend website at ₹6,500 (one-time build) paired with fixed ₹199/month maintenance.",
    startingPrice: "₹6,500 once",
    billingType: "Base build + ₹199/mo fixed",
    deliverables: [
      "Custom hand-coded multi-page React website",
      "Movie, subtitle & circle animation choreography",
      "Gallery, menu, services, pricing & contact layout",
      "Direct WhatsApp & Click-to-Call buttons",
      "Fast responsive layout for mobile & desktop",
    ],
    idealFor: "Cafes, salons, hardware shops, studios & local businesses",
    icon: "Code2",
    accentColor: "#f59e0b",
  },
  {
    _id: "svc-2",
    slug: "dashboards-crm",
    number: "02",
    title: "Server, Booking & Management Systems",
    subtitle: "Backend + Admin Panel — add ₹5,000 once",
    description:
      "Need live bookings or internal management? Add our dedicated Node.js + MongoDB server for just ₹5,000 one-time — ideal for restaurant table booking, turf slot booking, gym membership cards, or tuition centre student & fee management.",
    startingPrice: "+ ₹5,000 once",
    billingType: "One-time server add-on",
    deliverables: [
      "Dedicated Node.js + Express + MongoDB backend",
      "Restaurant table / turf / clinic appointment booking",
      "Gym digital membership card & attendance tracking",
      "Tuition centre student, batch & fee management",
      "Secure JWT Admin Panel for live control",
    ],
    idealFor: "Restaurants, turfs, gyms, tuition centres, clinics & service hubs",
    icon: "LayoutDashboard",
    accentColor: "#38bdf8",
  },
  {
    _id: "svc-3",
    slug: "ecommerce-payments",
    number: "03",
    title: "Payment Gateway Integration",
    subtitle: "Accept UPI, Cards & Netbanking — add ₹3,000 once",
    description:
      "Collect online payments directly inside your website via Razorpay, PhonePe, or UPI checkout — a simple one-time ₹3,000 add-on.",
    startingPrice: "+ ₹3,000 once",
    billingType: "One-time gateway add-on",
    deliverables: [
      "Razorpay / PhonePe / UPI checkout setup",
      "Server-verified payment confirmations",
      "Instant booking/order payment status tracking",
      "Admin payment log visibility",
    ],
    idealFor: "Online stores, prepaid bookings & paid membership plans",
    icon: "ShoppingBag",
    accentColor: "#10b981",
  },
  {
    _id: "svc-4",
    slug: "seo-optimization",
    number: "04",
    title: "On-Site SEO Setup",
    subtitle: "One-time setup — ₹1,500 only (NOT monthly)",
    description:
      "Get your site cleanly structured so Google understands and indexes every page properly. Charged strictly once at ₹1,500 — no recurring monthly SEO trap.",
    startingPrice: "₹1,500 once",
    billingType: "Single one-time payment",
    deliverables: [
      "Targeted page titles, meta descriptions & Open Graph tags",
      "Semantic HTML5 headings & keyword structure",
      "LocalBusiness & FAQ JSON-LD schema markup",
      "sitemap.xml, robots.txt & Google Search Console setup",
      "Core Web Vitals speed & image optimization",
    ],
    idealFor: "Every business site launching for Google search visibility",
    icon: "TrendingUp",
    accentColor: "#22d3ee",
  },
  {
    _id: "svc-5",
    slug: "google-business-profile",
    number: "05",
    title: "Google Business Profile Management",
    subtitle: "Rank on Google Maps — ₹500 / month",
    description:
      "Complete ongoing management of your Google Business Profile for just ₹500 per month — turning Maps searches into direct calls and walk-ins.",
    startingPrice: "₹500 / month",
    billingType: "Optional monthly add-on",
    deliverables: [
      "Profile optimization, categories & service areas",
      "Weekly update posts (offers, photos & announcements)",
      "Photo uploads & business hours maintenance",
      "Review reply drafting & 5-star growth guidance",
      "Q&A updates & local Maps visibility checks",
    ],
    idealFor: "Shops, cafes, clinics, salons, gyms & tuition centres",
    icon: "MapPin",
    accentColor: "#f97316",
  },
  {
    _id: "svc-6",
    slug: "social-media-instagram",
    number: "06",
    title: "Instagram & Social Media Handling",
    subtitle: "22 image posts + 2 reels every month — ₹1,000 / month",
    description:
      "For ₹1,000/month we handle your Instagram with 22 designed image posts plus 2 edited reels every month — captions, hashtags & posting included.",
    startingPrice: "₹1,000 / month",
    billingType: "Optional monthly add-on",
    deliverables: [
      "22 branded image posts published per month",
      "2 engaging reels edited & posted per month",
      "Captions, hashtags & posting schedule",
      "Consistent visual identity matching your website",
      "Direct WhatsApp approval workflow",
    ],
    idealFor: "Brands wanting daily Instagram reach on a budget",
    icon: "Sparkles",
    accentColor: "#ec4899",
  },
  {
    _id: "svc-7",
    slug: "website-management",
    number: "07",
    title: "Website Maintenance (Fixed)",
    subtitle: "Fixed ₹199 / month — nothing else hidden",
    description:
      "Every active website runs smoothly with one simple fixed ₹199/month maintenance charge. No surprise fees — we monitor uptime, fix bugs, and handle minor updates.",
    startingPrice: "₹199 / month",
    billingType: "Fixed monthly maintenance",
    deliverables: [
      "24/7 uptime monitoring & bug fixes",
      "Minor text, price, menu & photo edits on WhatsApp",
      "SSL certificate & domain renewal reminders",
      "Monthly speed, mobile & broken-link health check",
      "Direct developer priority support",
    ],
    idealFor: "Every live website built with Aditya Web Agency",
    icon: "ShieldCheck",
    accentColor: "#10b981",
  },
];

export const DEFAULT_FAQS = [
  {
    _id: "faq-1",
    question: "How is your exact pricing calculated? (₹6,500 base)",
    answer:
      "Every website starts at ₹6,500 for the complete hand-coded frontend. If you need a server (restaurant/turf booking, gym membership cards, tuition centre management, or admin panel), add ₹5,000 once. Need online payments? Add Payment Gateway for ₹3,000 once. On-Site SEO setup is ₹1,500 once (NOT monthly). Plus a fixed ₹199/month maintenance charge — nothing else hidden.",
    category: "Pricing",
  },
  {
    _id: "faq-2",
    question: "What costs monthly vs one-time?",
    answer:
      "One-time build costs: Frontend Website (₹6,500), Server / Management System (+₹5,000), Payment Gateway (+₹3,000), and On-Site SEO Setup (+₹1,500 once). Monthly costs: Maintenance is fixed at ₹199/month. Optional monthly growth plans: Google Business Profile management (₹500/month) and Instagram / Social Media handling (₹1,000/month for 22 image posts + 2 reels).",
    category: "Pricing",
  },
  {
    _id: "faq-3",
    question: "When do I need the ₹5,000 Server add-on?",
    answer:
      "Choose only ₹6,500 if you just need a showcase, menu, gallery, or portfolio site. Add the ₹5,000 server whenever data needs to be saved or managed — such as restaurant table booking, turf slot booking, gym digital membership cards, tuition centre student/fee management, or an admin dashboard.",
    category: "Pricing",
  },
  {
    _id: "faq-4",
    question: "Is On-Site SEO (₹1,500) charged every month?",
    answer:
      "No! On-Site SEO Setup is a single one-time ₹1,500 payment. We configure meta titles, descriptions, semantic headings, LocalBusiness & FAQ schema, sitemap.xml, robots.txt, Google Search Console indexing, and speed optimization once at launch.",
    category: "SEO",
  },
  {
    _id: "faq-5",
    question: "What do I get in ₹1,000/month Instagram / Social Media handling?",
    answer:
      "Every month we design, caption, and post 22 branded image posts plus 2 reels for your Instagram page — keeping your business active daily alongside your website and Google Maps listing.",
    category: "Social Media",
  },
  {
    _id: "faq-6",
    question: "What is included in ₹500/month Google Business Profile management?",
    answer:
      "We optimize your Google Maps listing, categories, photos, business hours, post weekly updates/offers, help maintain Q&A, and assist with replying to customer reviews to drive more local phone calls.",
    category: "Marketing",
  },
  {
    _id: "faq-7",
    question: "Amar choto dokan, amar ki sotti website er dorkar ache?",
    answer:
      "Ekdom! Frontend website matro ₹6,500 ar fixed ₹199/month maintenance. Ajkal sobai Google-e aage search kore — ekta fast, professional website apnar dokan ke onnoder theke alada ar trustworthy dekhaabe.",
    category: "General",
  },
  {
    _id: "faq-8",
    question: "What happens if I want to edit photos, prices, or text after launch?",
    answer:
      "Under your fixed ₹199/month maintenance plan, just WhatsApp us the changes and we update them quickly. If you take the +₹5,000 Server add-on, you also get an admin panel to manage records yourself.",
    category: "Maintenance",
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    _id: "rev-1",
    name: "Powerplay Turf",
    business: "Sports Arena",
    stars: 5,
    review:
      "We recently got our website developed by Aditya Web Agency for PowerPlay Turf, and the experience has been amazing. Everything looks clean, modern, and works perfectly on all devices.",
    source: "Google Review",
  },
  {
    _id: "rev-2",
    name: "The Decor Art Home",
    business: "Luxury Home Decor",
    stars: 5,
    review:
      "I am fully satisfied with my website design. The service provided was exceptional, and the team delivered excellent quality of work from start to finish.",
    source: "Google Review",
  },
  {
    _id: "rev-3",
    name: "Bhakat Hardware",
    business: "Hardware Store",
    stars: 5,
    review:
      "Sotti bolte gele amra eto bhalo output expect kori ni. Amader hardware shop er jonno ekta sundor website hoyeche. Customer ra easily contact korte parche.",
    source: "Google Review",
  },
  {
    _id: "rev-4",
    name: "SUMITRA DEVI",
    business: "Business Owner",
    stars: 5,
    review:
      "Got our business website done and believe me I got the best service possible at this price range. Recommended for every business owner who needs a website.",
    source: "Google Review",
  },
];

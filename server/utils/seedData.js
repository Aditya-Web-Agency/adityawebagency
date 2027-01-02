import bcrypt from "bcryptjs";
import User from "../models/model.user.js";
import Project from "../models/model.project.js";
import Package from "../models/model.package.js";
import Addon from "../models/model.addon.js";
import Service from "../models/model.service.js";
import Testimonial from "../models/model.testimonial.js";
import Faq from "../models/model.faq.js";
import Settings from "../models/model.settings.js";
import TechStack from "../models/model.techStack.js";
import Client from "../models/model.client.js";
import Payment from "../models/model.payment.js";

const INITIAL_PROJECTS = [
  {
    title: "Powerplay Turf Booking",
    slug: "powerplay-turf-booking",
    clientType: "Sports & Recreation Facility",
    category: "Booking & SaaS",
    featured: true,
    shortPitch:
      "High-conversion turf booking platform built for a dedicated single-branch sports arena. Features real-time slot calendar sync, automated booking confirmations, and instant UPI checkout.",
    workDone: [
      "Engineered a real-time hourly turf slot reservation & availability engine for the branch",
      "Integrated instant UPI/gateway checkout with automated booking confirmations",
      "Built an admin operations panel to manage daily branch bookings and peak-hour pricing",
      "Crafted fast-loading GSAP micro-interactions optimized for mobile players",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP", "Node.js", "MongoDB"],
    deliveryTime: "2 Weeks",
    budgetRange: "₹25,000 – ₹30,000",
    clientResponse:
      "The website looks clean, modern, and works perfectly on all devices. It has already started making a great impression on our customers and streamlined our slot bookings.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215180/aditya-web-agency/projects/powerplay-turf-booking.webp",
    liveLink: "https://powerplayturf.vercel.app/",
    accentColor: "#10b981",
    order: 1,
  },
  {
    title: "Medipath Laboratory",
    slug: "medipath-laboratory",
    clientType: "Clinical Diagnostics & Pathology Center",
    category: "Healthcare & Fitness",
    featured: true,
    shortPitch:
      "Full-stack clinical diagnostics portal featuring online test booking, digital report downloads, doctor consultations, home sample collection, and integrated online payments.",
    workDone: [
      "Engineered end-to-end diagnostic test booking & home blood sample collection scheduling",
      "Built secure digital lab report download portal and online doctor consultation workflows",
      "Integrated online payment gateway for seamless prepaid test & package checkouts",
      "Architected high-trust healthcare UI on medipath.in with local SEO optimization",
    ],
    frameworks: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "GSAP"],
    deliveryTime: "3 Weeks",
    budgetRange: "₹25,000 – ₹30,000",
    clientResponse:
      "Patients effortlessly book tests, schedule home collections, consult doctors, pay online, and download reports directly—transforming our lab operations.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215181/aditya-web-agency/projects/medipath-laboratory.webp",
    liveLink: "https://medipath.in/",
    accentColor: "#06b6d4",
    order: 2,
  },
  {
    title: "Time For Woodfire",
    slug: "time-for-woodfire",
    clientType: "Artisan Pizzeria & Dine-In",
    category: "Food & Hospitality",
    featured: true,
    shortPitch:
      "Warm frontend dining showcase capturing the rustic artistry of authentic woodfired pizzas. Highlights rich food photography, an interactive visual menu, and dine-in ambiance.",
    workDone: [
      "Designed a warm, editorial frontend brand experience with custom food photography framing",
      "Built a clean categorized visual menu showcasing pizzas, sides, and chef specials",
      "Highlighted pizzeria ambiance, story, and walk-in location details",
      "Optimized Core Web Vitals for instant 4G mobile loading in local searches",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP", "Vercel"],
    deliveryTime: "7 Days",
    budgetRange: "₹6,500 – ₹10,000",
    clientResponse:
      "Customers frequently mention how mouthwatering the menu and photos look before they even step inside our pizzeria.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215183/aditya-web-agency/projects/time-for-woodfire.webp",
    liveLink: "https://time-for-woodfire.vercel.app/",
    accentColor: "#f97316",
    order: 3,
  },
  {
    title: "The Decor Art Home",
    slug: "the-decor-art-home",
    clientType: "Luxury Home Decor & Interior Art",
    category: "Creative & Luxury",
    featured: true,
    shortPitch:
      "Elegant boutique portfolio exhibiting bespoke sculptures, handcrafted wall art, and luxury home accents. Features editorial lookbooks, room curation previews, and direct designer consultations.",
    workDone: [
      "Designed an editorial luxury lookbook highlighting handcrafted decor & sculptures",
      "Implemented silky GSAP image mask reveals and category-wise product curations",
      "Integrated direct custom-order and interior consultation WhatsApp pipelines",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP", "Lenis"],
    deliveryTime: "8 Days",
    budgetRange: "₹8,000 – ₹12,000",
    clientResponse:
      "Very patiently and efficiently created our website. The service provided was exceptional, and the team delivered excellent quality from start to finish.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215184/aditya-web-agency/projects/the-decor-art-home.webp",
    liveLink: "https://thedecorarthome.vercel.app/",
    accentColor: "#d97706",
    order: 4,
  },
  {
    title: "Eccopulps",
    slug: "eccopulps",
    clientType: "Eco Paper & Pulp Manufacturing",
    category: "Corporate & B2B",
    featured: true,
    shortPitch:
      "Corporate industrial presence for sustainable, biodegradable paper and pulp manufacturing in India. Structured for Pan-India wholesale distributors, corporate inquiries, and green certifications.",
    workDone: [
      "Built a clean, corporate B2B manufacturing showcase for Pan-India buyers",
      "Detailed product specifications, eco-sustainability metrics, and bulk supply specs",
      "Engineered structured wholesale distributor & B2B quotation enquiry forms",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP", "Vite"],
    deliveryTime: "10 Days",
    budgetRange: "₹10,000 – ₹16,000",
    clientResponse:
      "Delivered a sharp, globally presentable corporate site that gives wholesale distributors immediate confidence in our manufacturing scale.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215185/aditya-web-agency/projects/eccopulps.webp",
    liveLink: "https://eccopupls.com",
    accentColor: "#84cc16",
    order: 5,
  },
  {
    title: "Salon 88",
    slug: "salon-88",
    clientType: "Luxury Hair Styling & Bridal Salon",
    category: "Creative & Luxury",
    featured: true,
    shortPitch:
      "High-fashion salon experience capturing luxury hair makeovers, bridal treatments, and premium skincare. Integrated with bridal transformations, stylist portfolios, and frictionless appointment booking.",
    workDone: [
      "Crafted a sleek luxury editorial aesthetic tailored for bridal & hair styling clients",
      "Showcased service tiers, bridal makeover highlights, and portfolio transformation cards",
      "Added direct appointment scheduling and instant salon consultation triggers",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP"],
    deliveryTime: "8 Days",
    budgetRange: "₹8,000 – ₹12,000",
    clientResponse:
      "Bridal clients love browsing our transformations on the site before booking consultations. Looks just like a top metro luxury salon.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215186/aditya-web-agency/projects/salon-88.webp",
    liveLink: "https://salon88.vercel.app/",
    accentColor: "#f43f5e",
    order: 6,
  },
  {
    title: "Biswajit Gym",
    slug: "biswajit-gym",
    clientType: "Fitness & Bodybuilding Studio",
    category: "Healthcare & Fitness",
    featured: false,
    shortPitch:
      "Full-featured fitness platform combining an energetic gym showcase with a member tracking management system. Tracks memberships, attendance, workout logs, and renewal reminders.",
    workDone: [
      "Built a full-stack member tracking & gym management system with admin controls",
      "Implemented membership expiry tracking, attendance logs, and workout progress tracking",
      "Designed a high-contrast public showcase for training zones, transformations, and trainers",
      "Optimized mobile dashboard access for both gym staff and active members",
    ],
    frameworks: ["React", "Node.js", "MongoDB", "Tailwind CSS", "Framer Motion"],
    deliveryTime: "2 Weeks",
    budgetRange: "₹18,000 – ₹24,000",
    clientResponse:
      "Gives our gym a truly professional identity and replaced our manual registers with smooth digital member tracking.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215187/aditya-web-agency/projects/biswajit-gym.webp",
    liveLink: "https://biswajitgym.vercel.app/",
    accentColor: "#3b82f6",
    order: 7,
  },
  {
    title: "Rainbow Cafe",
    slug: "rainbow-cafe",
    clientType: "Specialty Cafe & Beverage Lounge",
    category: "Food & Hospitality",
    featured: false,
    shortPitch:
      "Lively frontend showcase tailored for youth cafe culture and specialty beverage lovers. Features crisp visual menus, cafe interior photography, and store location details.",
    workDone: [
      "Created a colorful, youth-focused frontend UI with smooth scroll-triggered reveals",
      "Built a mobile-first visual menu with signature beverage & snack photography",
      "Added cafe photo gallery, opening hours, and location map guidance",
    ],
    frameworks: ["React", "Tailwind CSS", "Framer Motion"],
    deliveryTime: "5 Days",
    budgetRange: "₹6,500 – ₹8,500",
    clientResponse:
      "Super vibrant and matches our cafe vibe perfectly. Guests love browsing the menu and photos on their phones before visiting.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215187/aditya-web-agency/projects/rainbow-cafe.webp",
    liveLink: "https://rainbowcafe.vercel.app/",
    accentColor: "#ec4899",
    order: 8,
  },
  {
    title: "Wow Wow Cafe",
    slug: "wow-wow-cafe",
    clientType: "Gourmet Bistro & Hangout Cafe",
    category: "Food & Hospitality",
    featured: false,
    shortPitch:
      "Dynamic frontend storefront spotlighting trendy fusion bites and urban cafe ambiance. Features buttery-smooth animations, curated menu sections, and high-resolution cafe photography.",
    workDone: [
      "Crafted a pure frontend showcase with fluid page transitions and hover micro-interactions",
      "Presented full food & beverage menu categories with appetizing item visuals",
      "Showcased interior hangout spaces, gallery photos, and store timings",
    ],
    frameworks: ["React", "Tailwind CSS", "Framer Motion"],
    deliveryTime: "6 Days",
    budgetRange: "₹6,500 – ₹9,000",
    clientResponse:
      "Smooth animations and zero clutter. The menu and photos elevated how walk-in guests perceive our bistro compared to nearby cafes.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215188/aditya-web-agency/projects/wow-wow-cafe.webp",
    liveLink: "https://wowwowcafe.vercel.app/",
    accentColor: "#8b5cf6",
    order: 9,
  },
  {
    title: "Uns Cafe",
    slug: "uns-cafe",
    clientType: "Artisanal Coffee & Literary Lounge",
    category: "Food & Hospitality",
    featured: false,
    shortPitch:
      "Cozy, atmospheric frontend website crafted for coffee lovers and quiet conversations. Highlights curated brews, visual menu boards, and warm cafe gallery photography.",
    workDone: [
      "Built an atmospheric dark-gold frontend aesthetic echoing acoustic cafe evenings",
      "Implemented GSAP parallax storytelling for signature brews and cafe photography",
      "Designed a clean, distraction-free menu display and store address section",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP"],
    deliveryTime: "7 Days",
    budgetRange: "₹6,500 – ₹9,500",
    clientResponse:
      "Captured the exact soulful mood of Uns Cafe. Visitors immediately connect with our ambiance and coffee menu.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215189/aditya-web-agency/projects/uns-cafe.webp",
    liveLink: "https://uns-cafe.vercel.app/",
    accentColor: "#eab308",
    order: 10,
  },
  {
    title: "Spoonful Cafe",
    slug: "spoonful-cafe",
    clientType: "Contemporary Eatery & Patisserie",
    category: "Food & Hospitality",
    featured: false,
    shortPitch:
      "Appetite-inducing frontend culinary showcase highlighting gourmet bowls, brunches, and desserts. Built purely for visual menu exploration, food photography, and effortless discovery.",
    workDone: [
      "Developed a clean, editorial frontend food showcase with GSAP scroll reveals",
      "Organized continental brunch, gourmet bowl, and dessert menus with rich photos",
      "Tuned local SEO metadata and store location details for city foodies",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP"],
    deliveryTime: "6 Days",
    budgetRange: "₹6,500 – ₹9,000",
    clientResponse:
      "Clean, fast, and effortless to browse. Guests love exploring our brunch menu and food photography online.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215190/aditya-web-agency/projects/spoonful-cafe.webp",
    liveLink: "https://spoonful-cafe.vercel.app/",
    accentColor: "#14b8a6",
    order: 11,
  },
  {
    title: "Art Cafe",
    slug: "art-cafe",
    clientType: "Creative Arts & Cultural Bistro",
    category: "Creative & Luxury",
    featured: false,
    shortPitch:
      "Immersive frontend digital gallery blending specialty coffee with expressive artwork and cultural vibes. Showcases curated gallery photography, craft menus, and cafe story.",
    workDone: [
      "Designed an asymmetric gallery-inspired frontend layout blending art & culinary aesthetics",
      "Built custom GSAP reveal timelines for curated artwork photos and cafe menu items",
      "Highlighted artistic interiors, menu highlights, and visitor hours",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP"],
    deliveryTime: "8 Days",
    budgetRange: "₹7,500 – ₹11,000",
    clientResponse:
      "Feels like walking into an online art gallery. Visitors constantly compliment the visual character, photos, and fluidity of the site.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215191/aditya-web-agency/projects/art-cafe.webp",
    liveLink: "https://art-cafe-swart.vercel.app/",
    accentColor: "#a855f7",
    order: 12,
  },
  {
    title: "How Mou Khow Momo",
    slug: "how-mou-khow-momo",
    clientType: "Fast-Casual Restaurant & Cloud Kitchen",
    category: "Food & Hospitality",
    featured: false,
    shortPitch:
      "Mouthwatering frontend identity celebrating authentic Himalayan and Kolkata street-style momos. Packed with vibrant food photography, full dish menus, and snappy visual animations.",
    workDone: [
      "Engineered a bold, appetizing frontend storefront with snappy GSAP motion graphics",
      "Showcased momo varieties, combo menus, and high-res dish photography",
      "Highlighted outlet address, timings, and brand story cleanly on mobile",
    ],
    frameworks: ["React", "Tailwind CSS", "GSAP"],
    deliveryTime: "5 Days",
    budgetRange: "₹6,500 – ₹8,500",
    clientResponse:
      "Our brand looks ten times bigger and more memorable now. Customers love checking out all our momo varieties and photos.",
    imagePath: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215192/aditya-web-agency/projects/how-mou-khow-momo.webp",
    liveLink: "https://how-mou-khow-momo.vercel.app/",
    accentColor: "#ef4444",
    order: 13,
  },
  {
    title: "Tropixie Animation Studio",
    slug: "tropixie-animation-studio",
    clientType: "3D Animation & Visual Effects Studio",
    category: "Creative & Luxury",
    featured: false,
    shortPitch:
      "High-impact creative studio showcase featuring character animation reels, 3D CGI, and commercial advertising. Features video embeds, brand collaborations, and direct production briefing.",
    workDone: [
      "Built a full-stack agency showcase displaying animation showreels, team, and client reports",
      "Integrated high-bitrate video reel previews with lazy loading for smooth scrolling",
      "Added studio pipeline breakdown and direct commercial production enquiry forms",
    ],
    frameworks: ["React", "Node.js", "Tailwind CSS", "GSAP"],
    deliveryTime: "2 Weeks",
    budgetRange: "₹14,000 – ₹20,000",
    clientResponse:
      "Gave our animation studio a proper digital home to pitch commercial clients and display our 3D reels & production reports cleanly.",
    imagePath: "",
    liveLink: "https://www.tropixiee.com/",
    accentColor: "#6366f1",
    order: 14,
  },
];

const INITIAL_PACKAGES = [
  {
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
    notIncluded: ["Server / database / admin panel (+₹5,000)", "Payment gateway (+₹3,000)", "On-Site SEO setup (+₹1,500 once)"],
    accentColor: "#f59e0b",
    popular: false,
    active: true,
    order: 1,
  },
  {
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
    notIncluded: ["Payment gateway (+₹3,000)", "On-Site SEO setup (+₹1,500 once)"],
    accentColor: "#38bdf8",
    popular: true,
    active: true,
    order: 2,
  },
  {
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
    active: true,
    order: 3,
  },
  {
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
    notIncluded: ["Google Profile management (+₹500/mo optional)", "Instagram handling (+₹1,000/mo optional)"],
    accentColor: "#a855f7",
    popular: false,
    active: true,
    order: 4,
  },
];

const INITIAL_SERVICES = [
  {
    slug: "website-development",
    number: "01",
    title: "Frontend Website Build",
    subtitle: "Hand-coded, fast & cinematic — base ₹6,500",
    description:
      "Every project starts with a clean, mobile-first React frontend website at ₹6,500 (one-time build) paired with fixed ₹199/month maintenance. Zero clunky drag-and-drop templates.",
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
    order: 1,
    active: true,
  },
  {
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
    order: 2,
    active: true,
  },
  {
    slug: "ecommerce-payments",
    number: "03",
    title: "Payment Gateway Integration",
    subtitle: "Accept UPI, Cards & Netbanking — add ₹3,000 once",
    description:
      "Collect online payments directly inside your website for orders, bookings, or memberships via Razorpay, PhonePe, or UPI checkout — a simple one-time ₹3,000 add-on.",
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
    order: 3,
    active: true,
  },
  {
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
    order: 4,
    active: true,
  },
  {
    slug: "google-business-profile",
    number: "05",
    title: "Google Business Profile Management",
    subtitle: "Rank on Google Maps — ₹500 / month",
    description:
      "Turn local Google Maps searches into direct phone calls and walk-ins. Complete ongoing management of your Google Business Profile for just ₹500 per month.",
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
    order: 5,
    active: true,
  },
  {
    slug: "social-media-instagram",
    number: "06",
    title: "Instagram & Social Media Handling",
    subtitle: "22 image posts + 2 reels every month — ₹1,000 / month",
    description:
      "Stay active every single day without stressing over content. For ₹1,000/month we handle your Instagram with 22 designed image posts plus 2 edited reels every month.",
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
    order: 6,
    active: true,
  },
  {
    slug: "website-management",
    number: "07",
    title: "Website Maintenance (Fixed)",
    subtitle: "Fixed ₹199 / month — nothing else hidden",
    description:
      "Every active website runs smoothly with one simple fixed ₹199/month maintenance charge. No surprise fees — we monitor uptime, fix bugs, and handle minor updates whenever you text us.",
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
    order: 7,
    active: true,
  },
];

const INITIAL_TESTIMONIALS = [
  {
    name: "Powerplay Turf",
    business: "Sports Arena",
    stars: 5,
    review:
      "We recently got our website developed by Aditya Web Agency for PowerPlay Turf, and the experience has been amazing. From the very beginning, everything was handled smoothly and professionally. The website looks clean, modern, and works perfectly on all devices.",
    featured: true,
    source: "Google Review",
    order: 1,
  },
  {
    name: "The Decor Art Home",
    business: "Luxury Home Decor",
    stars: 5,
    review:
      "I am fully satisfied with my website design. The service provided was exceptional, and the team delivered excellent quality of work from start to finish. I highly recommend their web design services to anyone looking for great results.",
    featured: true,
    source: "Google Review",
    order: 2,
  },
  {
    name: "Bhakat Hardware",
    business: "Hardware Store",
    stars: 5,
    review:
      "Sotti bolte gele amra eto bhalo output expect kori ni. Amader hardware shop er jonno ekta sundor website hoyeche. Customer ra easily contact korte parche aar sob kichu smooth bhabe kaj korche. Overall khub bhalo laglo.",
    featured: true,
    source: "Google Review",
    order: 3,
  },
  {
    name: "SUMITRA DEVI",
    business: "Business Owner",
    stars: 5,
    review:
      "Got our business website done and believe me I got the best service possible at this price range. Recommended for every business owner who needs a website.",
    featured: true,
    source: "Google Review",
    order: 4,
  },
  {
    name: "SANJANA BHAKAT",
    business: "Bhakat Financial Services",
    stars: 5,
    review:
      "I got excellent work done by Aditya Web Agency for my Bhakat Financial Services.",
    featured: true,
    source: "Google Review",
    order: 5,
  },
  {
    name: "Poonam Kabra",
    business: "Client",
    stars: 5,
    review:
      "Very professional service and great communication throughout the entire process!",
    featured: true,
    source: "Google Review",
    order: 6,
  },
  {
    name: "Saroj Kumar Samanta",
    business: "Client",
    stars: 5,
    review:
      "Great work by Aditya Web Agency. I am fully satisfied with their work.",
    featured: false,
    source: "Google Review",
    order: 7,
  },
  {
    name: "Nancy Jaiswal",
    business: "Client",
    stars: 5,
    review: "Excellent job.",
    featured: false,
    source: "Google Review",
    order: 8,
  },
  {
    name: "Ranjan Sur",
    business: "Client",
    stars: 5,
    review: "5-star verified Google rating.",
    featured: false,
    source: "Google Review",
    order: 9,
  },
  {
    name: "Pinky Banerjee",
    business: "Client",
    stars: 5,
    review: "5-star verified Google rating.",
    featured: false,
    source: "Google Review",
    order: 10,
  },
];

const INITIAL_FAQS = [
  {
    question: "How is your exact pricing calculated? (₹6,500 base)",
    answer:
      "Every website starts at ₹6,500 for the complete hand-coded frontend. If you need a server (restaurant/turf booking, gym membership cards, tuition centre management, or admin panel), add ₹5,000 once. Need online payments? Add Payment Gateway for ₹3,000 once. On-Site SEO setup is ₹1,500 once (NOT monthly). Plus a fixed ₹199/month maintenance charge — nothing else hidden.",
    category: "Pricing",
    order: 1,
    active: true,
  },
  {
    question: "What costs monthly vs one-time?",
    answer:
      "One-time build costs: Frontend Website (₹6,500), Server / Management System (+₹5,000), Payment Gateway (+₹3,000), and On-Site SEO Setup (+₹1,500 once). Monthly costs: Maintenance is fixed at ₹199/month. Optional monthly growth plans: Google Business Profile management (₹500/month) and Instagram / Social Media handling (₹1,000/month for 22 image posts + 2 reels).",
    category: "Pricing",
    order: 2,
    active: true,
  },
  {
    question: "When do I need the ₹5,000 Server add-on?",
    answer:
      "Choose only ₹6,500 if you just need a showcase, menu, gallery, or portfolio site. Add the ₹5,000 server whenever data needs to be saved or managed — such as restaurant table booking, turf slot booking, gym digital membership cards, tuition centre student/fee management, or an admin dashboard.",
    category: "Pricing",
    order: 3,
    active: true,
  },
  {
    question: "Is On-Site SEO (₹1,500) charged every month?",
    answer:
      "No! On-Site SEO Setup is a single one-time ₹1,500 payment. We configure meta titles, descriptions, semantic headings, LocalBusiness & FAQ schema, sitemap.xml, robots.txt, Google Search Console indexing, and speed optimization once at launch.",
    category: "SEO",
    order: 4,
    active: true,
  },
  {
    question: "What do I get in ₹1,000/month Instagram / Social Media handling?",
    answer:
      "Every month we design, caption, and post 22 branded image posts plus 2 reels for your Instagram page — keeping your business active daily alongside your website and Google Maps listing.",
    category: "Social Media",
    order: 5,
    active: true,
  },
  {
    question: "What is included in ₹500/month Google Business Profile management?",
    answer:
      "We optimize your Google Maps listing, categories, photos, business hours, post weekly updates/offers, help maintain Q&A, and assist with replying to customer reviews to drive more local phone calls.",
    category: "Marketing",
    order: 6,
    active: true,
  },
  {
    question: "Amar choto dokan, amar ki sotti website er dorkar ache?",
    answer:
      "Ekdom! Frontend website matro ₹6,500 ar fixed ₹199/month maintenance. Ajkal sobai Google-e aage search kore — ekta fast, professional website apnar dokan ke onnoder theke alada ar trustworthy dekhaabe.",
    category: "General",
    order: 7,
    active: true,
  },
  {
    question: "What happens if I want to edit photos, prices, or text after launch?",
    answer:
      "Under your fixed ₹199/month maintenance plan, just WhatsApp us the changes and we update them quickly. If you take the +₹5,000 Server add-on, you also get an admin panel to manage records yourself.",
    category: "Maintenance",
    order: 8,
    active: true,
  },
];

const INITIAL_TECH_STACK = [
  { name: "React", category: "Frontend", color: "#38bdf8", isPermanent: true },
  { name: "Vite", category: "Frontend", color: "#a855f7", isPermanent: true },
  { name: "Tailwind CSS", category: "Frontend", color: "#2dd4bf", isPermanent: true },
  { name: "GSAP", category: "Frontend", color: "#22c55e", isPermanent: true },
  { name: "Framer Motion", category: "Frontend", color: "#ec4899", isPermanent: true },
  { name: "Lenis", category: "Frontend", color: "#f59e0b", isPermanent: true },
  { name: "Node.js", category: "Backend", color: "#10b981", isPermanent: true },
  { name: "Express.js", category: "Backend", color: "#94a3b8", isPermanent: true },
  { name: "MongoDB", category: "Database", color: "#16a34a", isPermanent: true },
  { name: "Cloudinary", category: "Media", color: "#3b82f6", isPermanent: true },
  { name: "GitHub", category: "Tools", color: "#e4e4e7", isPermanent: true },
  { name: "Vercel", category: "Hosting", color: "#f4f4f5", isPermanent: true },
  { name: "Render", category: "Hosting", color: "#6366f1", isPermanent: true },
  { name: "Hostinger", category: "Hosting", color: "#8b5cf6", isPermanent: true },
  { name: "GoDaddy", category: "Hosting", color: "#14b8a6", isPermanent: true },
  { name: "Razorpay", category: "Payment", color: "#0ea5e9", isPermanent: true },
  { name: "PhonePe", category: "Payment", color: "#7c3aed", isPermanent: true },
  { name: "Firebase", category: "Database", color: "#f97316", isPermanent: true },
  { name: "Google Business Profile", category: "Marketing", color: "#fbbf24", isPermanent: true },
  { name: "Local SEO", category: "Marketing", color: "#84cc16", isPermanent: true },
];

const INITIAL_ADDONS = [
  {
    slug: "server",
    label: "Server / Backend & Management System",
    kind: "once",
    price: 5000,
    icon: "Server",
    accent: "#38bdf8",
    order: 1,
    active: true,
    note: "Required for live data: restaurant booking, turf booking, gym membership cards, tuition centre management, or admin panel.",
  },
  {
    slug: "gateway",
    label: "Payment Gateway Integration",
    kind: "once",
    price: 3000,
    icon: "CreditCard",
    accent: "#10b981",
    order: 2,
    active: true,
    note: "Accept online UPI, cards & netbanking (Razorpay / PhonePe / online checkout).",
  },
  {
    slug: "seo",
    label: "On-Site SEO Setup (One-Time Only)",
    kind: "once",
    price: 1500,
    icon: "Search",
    accent: "#22d3ee",
    order: 3,
    active: true,
    note: "Charged ONCE, NOT monthly — meta tags, JSON-LD schema, sitemap.xml, Search Console indexing & speed tuning.",
  },
  {
    slug: "gbp",
    label: "Google Business Profile Management",
    kind: "monthly",
    price: 500,
    icon: "MapPin",
    accent: "#f97316",
    order: 4,
    active: true,
    note: "Google Maps optimization, weekly posts, photo uploads, Q&A & review reply support.",
  },
  {
    slug: "instagram",
    label: "Instagram / Social Media Handling",
    kind: "monthly",
    price: 1000,
    icon: "Instagram",
    accent: "#ec4899",
    order: 5,
    active: true,
    note: "Includes 22 designed image posts + 2 reels published every month, with captions & hashtags.",
  },
];

function getOffsetMonthDate(monthOffset, day = 5) {
  const d = new Date();
  d.setMonth(d.getMonth() + monthOffset);
  d.setDate(Math.min(day, 28));
  return d.toISOString().slice(0, 10);
}

// Admin-only actual historical one-time project amounts (strictly separate from public website budgetRange estimates).
// Zero monthly maintenance — all built & delivered one-time before the ₹199/mo plan.
const HISTORICAL_ONE_TIME_AMOUNTS = {
  "powerplay-turf-booking": { amount: 0, paid: 0, monthsAgo: -1, day: 18 },
  "medipath-laboratory": { amount: 4500, paid: 4500, monthsAgo: -1, day: 8 },
  "time-for-woodfire": { amount: 3500, paid: 1000, monthsAgo: -2, day: 20 }, // ₹1,000 paid, ₹2,500 remaining
  "the-decor-art-home": { amount: 3500, paid: 3500, monthsAgo: -2, day: 10 },
  "eccopulps": { amount: 1500, paid: 1500, monthsAgo: -3, day: 22 },
  "salon-88": { amount: 0, paid: 0, monthsAgo: -3, day: 11 },
  "biswajit-gym": { amount: 0, paid: 0, monthsAgo: -4, day: 19 },
  "rainbow-cafe": { amount: 0, paid: 0, monthsAgo: -4, day: 6 },
  "wow-wow-cafe": { amount: 1500, paid: 1500, monthsAgo: -5, day: 24 },
  "uns-cafe": { amount: 0, paid: 0, monthsAgo: -5, day: 14 },
  "spoonful-cafe": { amount: 0, paid: 0, monthsAgo: -6, day: 21 },
  "art-cafe": { amount: 0, paid: 0, monthsAgo: -6, day: 9 },
  "how-mou-khow-momo": { amount: 0, paid: 0, monthsAgo: -7, day: 17 },
  "tropixie-animation-studio": { amount: 4500, paid: 4500, monthsAgo: -7, day: 5 },
};

export async function seedInitialData() {
  // 1. Admin User
  const adminCount = await User.countDocuments();
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || "aditya@adityawebagency.in").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "change_me_in_env";
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({
      name: process.env.ADMIN_NAME || "Aditya Bhakat",
      email,
      passwordHash,
      role: "admin",
    });
    console.log(`[SEED] Created initial admin user: ${email}`);
  }

  // 2. Site Settings (use .lean() so missing fields on older Atlas docs are actually patched)
  const settings = await Settings.findOne({ key: "agency_main" }).lean();
  if (!settings) {
    await Settings.create({ key: "agency_main" });
    console.log("[SEED] Created default agency settings.");
  } else {
    const patch = {};
    if (!settings.baseFrontendLabel) patch.baseFrontendLabel = "Frontend Website";
    if (!settings.baseFrontendNote) {
      patch.baseFrontendNote =
        "Fast, mobile-first multi-page React site with gallery, services, menu & WhatsApp.";
    }
    if (!settings.baseMaintenanceLabel) patch.baseMaintenanceLabel = "Fixed Monthly Care";
    if (!settings.baseMaintenanceNote) {
      patch.baseMaintenanceNote =
        "Required fixed monthly care: hosting uptime, SSL, minor text/photo edits & support.";
    }
    if (!Array.isArray(settings.monthlyRentalPresets) || settings.monthlyRentalPresets.length === 0) {
      patch.monthlyRentalPresets = [
        { label: "Off", amount: 0 },
        { label: "Care Only", amount: 199 },
        { label: "Care + Maps", amount: 699 },
        { label: "Care + Insta", amount: 1199 },
        { label: "Full Growth", amount: 1699 },
      ];
    }
    if (!Array.isArray(settings.pricingPresets) || settings.pricingPresets.length === 0) {
      patch.pricingPresets = [
        {
          title: "Cafe / Salon / Shop",
          subtitle: "Frontend Only",
          addonSlugs: [],
          accent: "#f59e0b",
        },
        {
          title: "Gym / Tuition / Restaurant Booking",
          subtitle: "Frontend + Server",
          addonSlugs: ["server"],
          accent: "#38bdf8",
        },
        {
          title: "Booking + Payments + On-Site SEO",
          subtitle: "Complete Digital System",
          addonSlugs: ["server", "gateway", "seo"],
          accent: "#10b981",
        },
        {
          title: "Frontend + Google + Instagram",
          subtitle: "Full Local Visibility",
          addonSlugs: ["gbp", "instagram"],
          accent: "#ec4899",
        },
      ];
    }
    const needsSocialSync =
      !settings.socials?.instagram ||
      !settings.socials?.facebook ||
      settings.socials?.facebook === "https://www.facebook.com/profile.php?id=61598142790724" ||
      !settings.socials?.linkedin ||
      settings.socials?.linkedin === "https://www.linkedin.com/in/aditya-bhakat-anshu/" ||
      !settings.socials?.github ||
      settings.socials?.github === "https://github.com/Bhakat-Aditya";

    if (needsSocialSync) {
      patch.socials = {
        googleMaps: "",
        ...(settings.socials || {}),
        linkedin:
          settings.socials?.linkedin &&
          settings.socials.linkedin !== "https://www.linkedin.com/in/aditya-bhakat-anshu/"
            ? settings.socials.linkedin
            : "https://www.linkedin.com/in/adityawebagency/",
        github:
          settings.socials?.github && settings.socials.github !== "https://github.com/Bhakat-Aditya"
            ? settings.socials.github
            : "https://github.com/Aditya-Web-Agency",
        instagram: settings.socials?.instagram || "https://www.instagram.com/adityawebagency/",
        facebook:
          settings.socials?.facebook &&
          settings.socials.facebook !== "https://www.facebook.com/profile.php?id=61598142790724"
            ? settings.socials.facebook
            : "https://www.facebook.com/adityawebagency",
      };
    }
    if (Object.keys(patch).length > 0) {
      await Settings.findOneAndUpdate({ key: "agency_main" }, { $set: patch });
      console.log("[SEED] Backfilled pricing & rental preset fields on existing Settings.");
    }
  }

  // 3. Projects
  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(INITIAL_PROJECTS);
    console.log(`[SEED] Seeded ${INITIAL_PROJECTS.length} portfolio projects.`);
  }

  // 4. Packages
  if ((await Package.countDocuments()) === 0) {
    await Package.insertMany(INITIAL_PACKAGES);
    console.log(`[SEED] Seeded ${INITIAL_PACKAGES.length} pricing packages.`);
  }

  // 4b. Customizable Add-ons (One-time build & monthly rentals)
  if ((await Addon.countDocuments()) === 0) {
    await Addon.insertMany(INITIAL_ADDONS);
    console.log(`[SEED] Seeded ${INITIAL_ADDONS.length} customizable pricing & monthly add-ons.`);
  }

  // 5. Services
  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany(INITIAL_SERVICES);
    console.log(`[SEED] Seeded ${INITIAL_SERVICES.length} services.`);
  }

  // 6. Testimonials
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany(INITIAL_TESTIMONIALS);
    console.log(`[SEED] Seeded ${INITIAL_TESTIMONIALS.length} testimonials.`);
  }

  // 7. FAQs
  if ((await Faq.countDocuments()) === 0) {
    await Faq.insertMany(INITIAL_FAQS);
    console.log(`[SEED] Seeded ${INITIAL_FAQS.length} FAQs.`);
  }

  // 8. Tech Stack permanent tags
  if ((await TechStack.countDocuments()) === 0) {
    await TechStack.insertMany(INITIAL_TECH_STACK);
    console.log(`[SEED] Seeded ${INITIAL_TECH_STACK.length} permanent tech stack tags.`);
  }

  // 9. Actual historical clients (ADMIN-ONLY figures — never exposed to public site estimates)
  if ((await Client.countDocuments()) === 0 && (await Payment.countDocuments()) === 0) {
    const clientsToCreate = INITIAL_PROJECTS.map((proj) => {
      const meta = HISTORICAL_ONE_TIME_AMOUNTS[proj.slug] || { amount: 0, paid: 0, monthsAgo: -3, day: 12 };
      const deliveredOn = getOffsetMonthDate(meta.monthsAgo, meta.day);
      const paymentStatus =
        meta.paid >= meta.amount
          ? "Paid"
          : meta.paid > 0
          ? "Partial"
          : "Pending";
      const pending = Math.max(0, meta.amount - meta.paid);

      return {
        clientName: proj.title,
        businessName: proj.title,
        phone: "",
        whatsapp: "",
        clientEmail: "",
        city: "Midnapore",
        projectTitle: `${proj.title} — ${proj.clientType}`,
        packageName: "Historical One-Time Build",
        servicesIncluded: ["Frontend Website Build"],
        projectStatus: "Delivered",
        startDate: getOffsetMonthDate(meta.monthsAgo, Math.max(1, meta.day - 4)),
        deliveryDate: deliveredOn,
        completedAt: deliveredOn,
        liveUrl: proj.liveLink || "",
        repoUrl: "",
        domainName: "",
        domainExpiryDate: "",
        accessEmail: "",
        accessPasswordEncrypted: "",
        credentialNotes: "No credentials stored yet — add Gmail ID & password anytime.",
        techStack: Array.isArray(proj.frameworks) ? proj.frameworks : ["React", "Tailwind CSS"],
        projectAmount: meta.amount,
        projectPaid: meta.paid,
        projectPaymentStatus: paymentStatus,
        maintenanceActive: false,
        monthlyFee: 0,
        billingDay: 1,
        nextDueDate: "",
        lastCollectedMonth: "",
        lastCollectedAt: "",
        totalMaintenanceCollected: 0,
        commissionEnabled: false,
        commissionPartner: "",
        commissionType: "percent",
        commissionRate: 15,
        commissionAppliesTo: "project",
        commissionAmount: 0,
        commissionPaid: 0,
        commissionStatus: "None",
        notes:
          pending > 0
            ? `Historical one-time build (₹${meta.paid} paid, ₹${pending} remaining to collect). No monthly plan.`
            : meta.amount === 0
            ? "Historical one-time build (₹0 billed — portfolio/free build, no monthly plan)."
            : "Historical one-time build — fully paid (no monthly plan).",
        isDemo: false,
      };
    });

    const createdClients = await Client.insertMany(clientsToCreate);

    const paymentEntries = createdClients
      .filter((c) => Number(c.projectPaid || 0) > 0)
      .map((c) => ({
        clientId: String(c._id),
        clientName: c.clientName,
        businessName: c.businessName,
        type: "project",
        amount: c.projectPaid,
        date: c.deliveryDate,
        method: "UPI",
        notes:
          c.projectPaid < c.projectAmount
            ? `Partial payment received (₹${c.projectAmount - c.projectPaid} pending)`
            : "Historical one-time build — paid in full (no monthly plan)",
      }));

    if (paymentEntries.length > 0) {
      await Payment.insertMany(paymentEntries);
    }
    const collectedSum = paymentEntries.reduce((s, p) => s + p.amount, 0);
    console.log(
      `[SEED] Seeded ${createdClients.length} real historical clients (₹${collectedSum} collected, 0 active monthly rentals).`
    );
  }
}

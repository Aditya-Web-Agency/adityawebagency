import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import HeroSection from "../components/home/HeroSection";
import CinemaSubtitleReel from "../components/home/CinemaSubtitleReel";
import ServicesPreview from "../components/home/ServicesPreview";
import WorksCinemaTunnel from "../components/home/WorksCinemaTunnel";
import PricingPreview from "../components/home/PricingPreview";
import ProcessTimeline from "../components/home/ProcessTimeline";
import TestimonialsPreview from "../components/home/TestimonialsPreview";
import CtaBanner from "../components/home/CtaBanner";

export default function HomePage() {
  const offerSchema = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Aditya Web Agency Services & Packages",
    url: "https://adityawebagency.in/pricing",
    itemListElement: [
      {
        "@type": "Offer",
        name: "Frontend Website Build",
        price: "6500",
        priceCurrency: "INR",
        description: "Hand-coded React multi-page responsive website (one-time build).",
      },
      {
        "@type": "Offer",
        name: "Server, Booking & Management System",
        price: "5000",
        priceCurrency: "INR",
        description: "Node.js + MongoDB server for booking, gym cards, tuition system & admin panel.",
      },
      {
        "@type": "Offer",
        name: "Payment Gateway Integration",
        price: "3000",
        priceCurrency: "INR",
        description: "Razorpay / PhonePe / UPI checkout add-on (one-time).",
      },
      {
        "@type": "Offer",
        name: "On-Site SEO Setup",
        price: "1500",
        priceCurrency: "INR",
        description: "One-time On-Site SEO optimization, meta tags, schema & Search Console indexing.",
      },
      {
        "@type": "Offer",
        name: "Fixed Monthly Website Maintenance",
        price: "199",
        priceCurrency: "INR",
        description: "Fixed ₹199/month uptime monitoring, edits & technical care.",
      },
      {
        "@type": "Offer",
        name: "Google Business Profile Management",
        price: "500",
        priceCurrency: "INR",
        description: "Monthly Google Maps ranking & profile management.",
      },
      {
        "@type": "Offer",
        name: "Instagram & Social Media Handling",
        price: "1000",
        priceCurrency: "INR",
        description: "22 branded image posts + 2 edited reels per month.",
      },
    ],
  };

  return (
    <PageTransition>
      <SeoHead
        title="Aditya Web Agency (adityawebagency.in) — Websites Starting ₹6,500 | Midnapore & India"
        description="Hand-coded, fast websites starting ₹6,500 with ₹199/mo fixed maintenance, booking & management servers (+₹5,000), On-Site SEO (₹1,500 once) & Google Business Profile management across Midnapore, Kolkata, Kharagpur, West Bengal & India."
        path="/"
        keywords="Aditya Web Agency, adityawebagency.in, website developer Midnapore, web design West Bengal, Kolkata website designer, Kharagpur web developer, affordable website ₹6500, website maintenance ₹199, local SEO West Bengal, Google Business Profile management, MERN stack agency"
        schemas={offerSchema}
      />
      <HeroSection />
      <CinemaSubtitleReel />
      <ServicesPreview />
      <WorksCinemaTunnel />
      <PricingPreview />
      <ProcessTimeline />
      <TestimonialsPreview />
      <CtaBanner />
    </PageTransition>
  );
}

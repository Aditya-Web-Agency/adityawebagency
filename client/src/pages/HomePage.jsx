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
  return (
    <PageTransition>
      <SeoHead
        title="Aditya Web Agency — Cinematic Websites Starting ₹6,500 | West Bengal"
        description="Hand-coded cinematic, easy-to-read multi-page websites starting ₹6,500 with ₹199/mo full maintenance, Local SEO & Google Business Profile management across Midnapore, Kolkata, Kharagpur, Howrah & India."
        path="/"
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

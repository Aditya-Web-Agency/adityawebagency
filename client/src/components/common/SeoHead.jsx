import { Helmet } from "react-helmet-async";

export default function SeoHead({
  title = "Aditya Web Agency — Websites Starting ₹6,500",
  description = "Hand-coded, cinematic and user-friendly websites starting ₹6,500 with ₹199/month maintenance, Local SEO, and Google Business Profile management across West Bengal & India.",
  path = "/",
}) {
  const canonical = `https://www.aditya-web-agency.online${path}`;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
    </Helmet>
  );
}

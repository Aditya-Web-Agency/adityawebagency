import { Helmet } from "react-helmet-async";

export const SITE_URL = "https://adityawebagency.in";
export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215198/aditya-web-agency/brand/awa-logo-full.jpg";

const DEFAULT_KEYWORDS =
  "Aditya Web Agency, adityawebagency.in, Aditya Bhakat, website developer Midnapore, web design West Bengal, website developer Kolkata, Kharagpur, affordable website ₹6500, ₹199 website maintenance, MERN stack developer India, local SEO West Bengal, Google Business Profile management";

const ROUTE_LABELS = {
  "/": "Home",
  "/services": "Services",
  "/works": "Works Archive",
  "/pricing": "Pricing & Calculator",
  "/about": "About Aditya Bhakat",
  "/contact": "Contact",
  "/terms": "Terms & Conditions",
  "/privacy": "Privacy Policy",
  "/refund": "Refund Policy",
};

export default function SeoHead({
  title = "Aditya Web Agency — Websites Starting ₹6,500 | Midnapore & India",
  description = "Hand-coded, fast & cinematic websites starting ₹6,500 with ₹199/month maintenance, server & booking systems, Local SEO, and Google Business Profile management across Midnapore, West Bengal & India.",
  path = "/",
  keywords = DEFAULT_KEYWORDS,
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noindex = false,
  schemas = [],
}) {
  const cleanPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const canonical = `${SITE_URL}${cleanPath}`;

  const breadcrumbSchema =
    !noindex && cleanPath !== "/"
      ? {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: ROUTE_LABELS[cleanPath] || title.split("—")[0].split("|")[0].trim(),
              item: canonical,
            },
          ],
        }
      : null;

  const allSchemas = [breadcrumbSchema, ...(Array.isArray(schemas) ? schemas : [schemas])].filter(
    Boolean
  );

  return (
    <Helmet htmlAttributes={{ lang: "en-IN" }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      {!noindex && <meta name="keywords" content={keywords} />}
      <meta
        name="robots"
        content={
          noindex
            ? "noindex, nofollow"
            : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        }
      />
      {!noindex && <link rel="canonical" href={canonical} />}

      {/* Open Graph / Facebook / WhatsApp / LinkedIn */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="Aditya Web Agency" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content="Aditya Web Agency — Web, Care, SEO & Social" />

      {/* Twitter / X Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Structured Data (JSON-LD) */}
      {allSchemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}

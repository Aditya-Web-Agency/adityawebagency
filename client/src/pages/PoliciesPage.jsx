import { Link } from "react-router-dom";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";

function PolicyShell({ title, path, children }) {
  return (
    <PageTransition>
      <SeoHead title={`${title} | Aditya Web Agency`} path={path} />
      <section className="pt-36 pb-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="border-b border-white/10 pb-6 mb-8">
            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {title}
            </h1>
            <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest mt-3">
              Last Updated: December 2026 · Aditya Web Agency
            </p>
          </div>
          <div className="space-y-6 text-zinc-300 leading-relaxed text-base">
            {children}
          </div>
          <div className="mt-12 pt-6 border-t border-white/10">
            <Link to="/" className="text-sm text-amber-400 hover:text-amber-300 font-semibold">
              ← Back to Home
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export function TermsPage() {
  return (
    <PolicyShell title="Terms & Conditions" path="/terms">
      <p>
        These Terms govern the website development, ongoing management, SEO, Google
        Business Profile, and custom dashboard services provided by Aditya Web Agency.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">1. Package & Maintenance Model</h2>
      <p>
        Website development packages start at ₹6,500 depending on scope, paired with a
        recurring monthly maintenance & management fee (standard ₹199/month) covering
        uptime checks, minor text/image updates, SSL/renewal tracking, and technical care.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">2. Client Responsibilities</h2>
      <p>
        Clients agree to supply accurate business details, logos, media assets, and timely
        approvals required to complete and maintain the project.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">3. Portfolio & Credits</h2>
      <p>
        Unless an explicit NDA is signed, Aditya Web Agency may showcase completed work
        in our public portfolio and promotional reels.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">4. Governing Law</h2>
      <p>
        These terms are governed by the laws of West Bengal, India, under the jurisdiction
        of courts in Paschim Medinipur.
      </p>
    </PolicyShell>
  );
}

export function PrivacyPage() {
  return (
    <PolicyShell title="Privacy Policy" path="/privacy">
      <p>
        Aditya Web Agency respects your privacy and protects personal and business
        credentials shared for project delivery.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">1. Data We Collect</h2>
      <p>
        Inquiry details (name, business name, phone, email, requirement) submitted through
        our contact form, and project account access emails/credentials voluntarily shared
        by active clients to operate their websites.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">2. Security of Client Credentials</h2>
      <p>
        Client access credentials stored inside our internal agency management system are
        encrypted at rest using AES-256-GCM encryption and accessible only by authenticated
        administrators.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">3. No Third-Party Selling</h2>
      <p>
        We never sell, rent, or trade client personal or business information to third parties.
      </p>
    </PolicyShell>
  );
}

export function RefundPage() {
  return (
    <PolicyShell title="Refund Policy" path="/refund">
      <p>
        Because we deliver custom-coded websites and ongoing technical services, refunds
        follow the project stage achieved.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">1. Project Deposits</h2>
      <p>
        Once strategy, wireframing, or development begins, initial project deposits are
        non-refundable as they cover allocated engineering time.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">2. Completed Builds</h2>
      <p>
        Once a website or system is deployed live or handed over, build fees are non-refundable.
      </p>
      <h2 className="text-xl font-bold text-white pt-2">3. Monthly Maintenance (₹199/mo)</h2>
      <p>
        Monthly maintenance and retainer payments cover active server monitoring and care for
        that billing cycle and are non-refundable once billed; clients may pause/cancel upcoming
        months with advance notice.
      </p>
    </PolicyShell>
  );
}

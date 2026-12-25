// Public SSR landing page. Server Component, fully pre-rendered with SEO-rich
// metadata and structured data. No client JS required for the initial render.
import Link from "next/link";
import {
  Calculator,
  BellRing,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export const metadata = {
  title: "Ledgerly — Track invoices. Chase payments. Automate reminders.",
  description:
    "The minimalist invoice & payment tracker built for Indian SMBs. Automated GST/TDS, smart reminders, dashboards, and reports in one clean interface.",
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    icon: Calculator,
    title: "Automatic GST & TDS",
    body: "Enter the base amount, we compute GST, total, TDS and net receivable using your client's default rates.",
  },
  {
    icon: BellRing,
    title: "Smart reminders",
    body: "Daily scheduler pings you 3 days before, on the due date, and 3 days after — so payments never slip through.",
  },
  {
    icon: BarChart3,
    title: "Real-time dashboard",
    body: "Outstanding balances, overdue invoices, monthly collections and client rollups at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & private",
    body: "Single-admin JWT auth. Your data never leaves your workspace.",
  },
];

const PRICING_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Ledgerly",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Internal invoice & payment tracking tool with automated GST/TDS and reminders.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

export default function LandingPage() {
  return (
    <main className="min-h-screen" data-testid="landing-page">
      {/* JSON-LD for SEO ---------------------------------- */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PRICING_SCHEMA) }}
      />

      {/* Nav ---------------------------------------------- */}
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3" data-testid="landing-home-link">
            <div className="w-8 h-8 bg-zinc-950 flex items-center justify-center">
              <span className="text-white text-sm font-bold">₹</span>
            </div>
            <span className="font-semibold tracking-tight">Ledgerly</span>
          </Link>
          <nav className="flex items-center gap-6">
            <a href="#features" className="text-sm text-zinc-700 hover:text-zinc-950 hidden sm:inline">
              Features
            </a>
            <Link
              href="/login"
              data-testid="landing-signin-button"
              className="bg-zinc-950 text-white px-5 py-2 text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/login?mode=register"
              data-testid="landing-signup-button"
              className="hidden sm:inline bg-white border border-zinc-200 px-5 py-2 text-sm font-medium hover:bg-zinc-50 transition-colors"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero --------------------------------------------- */}
      <section className="relative overflow-hidden border-b border-zinc-200">
        <div className="absolute inset-0 grid-bg opacity-70" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32">
          <div className="max-w-3xl">
            <div className="overline mb-6">Internal Tool · v1.0</div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl tracking-tight font-medium leading-[1.05]">
              Track invoices.
              <br />
              Chase payments.
              <br />
              <span className="text-zinc-500">Automate reminders.</span>
            </h1>
            <p className="text-lg text-zinc-700 mt-8 max-w-2xl leading-relaxed">
              The minimalist invoice &amp; payment tracker built for lean finance
              teams. GST + TDS calculated for you. Due dates never missed.
              Beautiful dashboards that just work.
            </p>
            <div className="flex flex-wrap gap-3 mt-10">
              <Link
                href="/login?mode=register"
                data-testid="hero-cta-primary"
                className="bg-zinc-950 text-white px-7 py-3.5 text-sm font-medium hover:bg-zinc-800 transition-colors flex items-center gap-2"
              >
                Create free account <ArrowRight size={16} />
              </Link>
              <Link
                href="/login"
                className="bg-white border border-zinc-200 px-7 py-3.5 text-sm font-medium hover:bg-zinc-50 transition-colors"
                data-testid="hero-cta-secondary"
              >
                I already have an account
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 mt-8 text-xs text-zinc-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600" /> Zero setup
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600" /> GST/TDS auto-calc
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600" /> Daily reminders
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats band --------------------------------------- */}
      <section className="bg-zinc-950 text-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
            <div className="p-10 border-r border-zinc-800">
              <div className="overline text-zinc-500">GST</div>
              <div className="text-4xl mono mt-3">Auto</div>
              <div className="text-sm text-zinc-400 mt-1">Computed per invoice</div>
            </div>
            <div className="p-10 border-r border-zinc-800">
              <div className="overline text-zinc-500">TDS</div>
              <div className="text-4xl mono mt-3">Auto</div>
              <div className="text-sm text-zinc-400 mt-1">Based on client defaults</div>
            </div>
            <div className="p-10">
              <div className="overline text-zinc-500">Reminders</div>
              <div className="text-4xl mono mt-3">Daily</div>
              <div className="text-sm text-zinc-400 mt-1">Scheduled at 09:00 UTC</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features ---------------------------------------- */}
      <section id="features" className="border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
          <div className="max-w-2xl mb-16">
            <div className="overline">Features</div>
            <h2 className="text-4xl sm:text-5xl tracking-tight font-medium mt-4">
              Everything a finance team needs,
              <br />
              nothing they don&rsquo;t.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-zinc-200 bg-white">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className={`p-10 ${
                    i < 2 ? "border-b" : ""
                  } ${i % 2 === 0 ? "md:border-r" : ""} border-zinc-200`}
                  data-testid={`feature-${i}`}
                >
                  <Icon size={22} strokeWidth={1.75} />
                  <h3 className="text-xl tracking-tight font-medium mt-6">{f.title}</h3>
                  <p className="text-zinc-600 mt-3 leading-relaxed">{f.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA --------------------------------------------- */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-24 text-center">
          <h2 className="text-4xl sm:text-5xl tracking-tight font-medium">
            Ready to stop chasing invoices?
          </h2>
          <p className="text-zinc-600 mt-4 max-w-xl mx-auto">
            Sign in with your admin account to access the full dashboard.
          </p>
          <Link
            href="/login?mode=register"
            data-testid="cta-signin"
            className="inline-flex items-center gap-2 bg-zinc-950 text-white px-7 py-3.5 text-sm font-medium hover:bg-zinc-800 transition-colors mt-8"
          >
            Create your free account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer ------------------------------------------ */}
      <footer className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10 flex flex-wrap items-center justify-between gap-4">
          <div className="overline">© Ledgerly · Internal Tool</div>
          <div className="flex gap-6 text-sm text-zinc-600">
            <a href="#features" className="hover:text-zinc-950">Features</a>
            <Link href="/login" className="hover:text-zinc-950">Sign in</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

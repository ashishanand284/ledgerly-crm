// robots.txt generated at request time (Next.js 14 App Router convention)
export default function robots() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "";
  return {
    rules: [
      { userAgent: "*", allow: ["/"], disallow: ["/login", "/dashboard", "/clients", "/invoices", "/payments", "/reports", "/notifications"] },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}

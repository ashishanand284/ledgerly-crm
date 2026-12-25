// Root layout for the entire Next.js app. This is a Server Component
// so it runs on the server and can output proper SEO metadata.
import "./globals.css";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/AuthContext";

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Ledgerly — Invoice & Payment Tracker",
    template: "%s · Ledgerly",
  },
  description:
    "Internal invoice and payment tracking tool with automated GST/TDS calculations, due-date reminders and real-time dashboards for growing businesses.",
  keywords: [
    "invoice tracker",
    "payment tracking",
    "GST TDS calculator",
    "accounts receivable",
    "invoice management software",
    "India GST invoice",
  ],
  authors: [{ name: "Ledgerly" }],
  openGraph: {
    title: "Ledgerly — Invoice & Payment Tracker",
    description:
      "Track invoices, automate GST/TDS calculations, and never miss a due date. Built for lean finance teams.",
    type: "website",
    siteName: "Ledgerly",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ledgerly — Invoice & Payment Tracker",
    description:
      "Track invoices, automate GST/TDS calculations, and never miss a due date.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}

import { Suspense } from "react";

// Metadata for the login page
export const metadata = { title: "Sign in" };

// The page reads the URL query, so static export needs a Suspense boundary.
export default function LoginLayout({ children }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

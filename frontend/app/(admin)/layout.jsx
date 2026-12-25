// Admin-section layout. Uses a route group so the URL stays clean (/dashboard etc).
// We mark pages inside as "noindex" — they're all gated content.
import Sidebar from "@/components/Sidebar";
import ProtectedRoute from "@/components/ProtectedRoute";

export const metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 overflow-y-auto" data-testid="main-content">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}

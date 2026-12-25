"use client";
// Admin sidebar: navigation + logout.
import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Users,
  FileText,
  FilePlus2,
  Wallet,
  BarChart3,
  Bell,
  LogOut,
} from "lucide-react";
import { useAuth } from "./AuthContext";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid, testid: "nav-dashboard" },
  { to: "/clients", label: "Clients", icon: Users, testid: "nav-clients" },
  { to: "/invoices/new", label: "Create Invoice", icon: FilePlus2, testid: "nav-create-invoice" },
  { to: "/invoices", label: "Invoices", icon: FileText, testid: "nav-invoices" },
  { to: "/payments", label: "Payments", icon: Wallet, testid: "nav-payments" },
  { to: "/reports", label: "Reports", icon: BarChart3, testid: "nav-reports" },
  { to: "/notifications", label: "Reminders", icon: Bell, testid: "nav-notifications" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <aside
      className="w-64 bg-white border-r border-zinc-200 flex flex-col min-h-screen"
      data-testid="sidebar"
    >
      <Link href="/" className="p-6 border-b border-zinc-200 block">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-950 flex items-center justify-center">
            <span className="text-white text-sm font-bold">₹</span>
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">Ledgerly</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Invoice Tracker
            </div>
          </div>
        </div>
      </Link>

      <nav className="flex-1 p-4 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === "/invoices"
              ? pathname === "/invoices"
              : pathname === item.to || pathname.startsWith(item.to + "/");
          return (
            <Link
              key={item.to}
              href={item.to}
              data-testid={item.testid}
              className={`flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-zinc-950 text-white"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              <Icon size={16} strokeWidth={1.75} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-zinc-200">
        <div className="flex items-center justify-between">
          <div className="text-xs">
            <div className="font-medium truncate max-w-[140px]">
              {user?.email || "—"}
            </div>
            <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
              {user?.role || "admin"}
            </div>
          </div>
          <button
            onClick={handleLogout}
            data-testid="logout-button"
            title="Log out"
            className="p-2 text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <LogOut size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
}

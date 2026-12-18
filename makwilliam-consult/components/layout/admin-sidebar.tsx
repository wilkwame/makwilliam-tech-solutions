"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, FileText, Settings, LogOut, Briefcase, Layers, Clock, Receipt, Calculator } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Appointments", href: "/admin/appointments", icon: CalendarDays },
  { label: "Quote Requests", href: "/admin/quotes", icon: FileText },
  { label: "Invoices", href: "/admin/invoices", icon: Receipt },
  { label: "Pricing Tool", href: "/admin/pricing", icon: Calculator }, // ADDED
  { label: "Services", href: "/admin/services", icon: Briefcase },
  { label: "Portfolio", href: "/admin/portfolio", icon: Layers },
  { label: "Availability", href: "/admin/availability", icon: Clock },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-64 bg-white border-r border-border hidden md:flex flex-col fixed inset-y-0 z-50 no-print">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-brand-lime flex items-center justify-center">
            <span className="text-xs font-bold text-brand-ink">M</span>
          </div>
          <span className="text-sm font-semibold tracking-tight">Makwilliam Admin</span>
        </Link>
      </div>
      
      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                isActive 
                  ? "bg-brand-lime text-brand-ink shadow-sm translate-x-1" 
                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground hover:translate-x-1"
              }`}
            >
              <item.icon size={18} className={isActive ? "text-brand-ink" : "text-muted-foreground"} /> 
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground truncate mb-3">{userEmail}</div>
        <button onClick={handleSignOut} className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-600 transition-colors">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
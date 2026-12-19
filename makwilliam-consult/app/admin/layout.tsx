import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { CurrentYear } from "@/components/layout/current-year";
import { Suspense } from "react";

export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-surface-muted">
      <AdminSidebar userEmail={session.user.email || ""} />
      
      <main className="flex-1 md:ml-64 flex flex-col p-6 md:p-8">
        <div className="max-w-5xl mx-auto flex-1 w-full">
          {children}
        </div>
        
        <footer className="mt-auto py-6 text-center text-xs text-muted-foreground border-t border-border/50">
          &copy;{" "}
          <Suspense fallback={<span>2025</span>}>
            <CurrentYear />
          </Suspense>{" "}
          Makwilliam Tech Solutions. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Edit, Receipt } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function AdminInvoicesPage() {
  const supabase = await createClient();
  const { data: invoices } = await supabase.from("invoices").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage billing and client invoices.</p>
        </div>
        
        <Link 
          href="/admin/invoices/new" 
          className={cn(
            buttonVariants({ variant: "primary", size: "lg" }),
            "w-full sm:w-auto h-11 px-6 rounded-full flex flex-row items-center justify-center gap-2"
          )}
        >
          <Plus size={18} /> Create Invoice
        </Link>
      </div>

      <div className="card-brand bg-white p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Invoice #</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices?.map((inv) => (
                <tr key={inv.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{inv.invoice_number}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{inv.client_name}</div>
                    <div className="text-xs text-muted-foreground">{inv.client_email}</div>
                  </td>
                  <td className="px-6 py-4 font-medium">${inv.total_amount}</td>
                  <td className="px-6 py-4">
                    <span className={`pill ${
                      inv.status === 'Paid' ? 'bg-green-100 border-green-200 text-green-800' : 
                      inv.status === 'Sent' ? 'bg-brand-lime-soft/50 border-brand-lime text-brand-ink' : 
                      'bg-surface-muted text-muted-foreground'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link 
                      href={`/admin/invoices/${inv.id}`}
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-9 px-4 rounded-full text-muted-foreground hover:text-foreground flex flex-row items-center justify-center gap-2 ml-auto w-fit")}
                    >
                      <Edit size={14} /> View
                    </Link>
                  </td>
                </tr>
              ))}
              {invoices?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <Receipt className="mx-auto h-8 w-8 mb-3 text-border" />
                    No invoices created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
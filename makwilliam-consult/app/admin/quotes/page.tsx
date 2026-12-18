import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { DynamicDate } from "@/components/ui/dynamic-date";

export default async function AdminQuotesPage() {
  const supabase = await createClient();

  // Fetch all quotes
  const { data: quotes } = await supabase
    .from("quote_requests")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Quote Requests</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage and review project inquiries from clients.</p>
        </div>
      </div>

      <div className="card-brand bg-white p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Reference</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Service</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {quotes?.map((quote) => (
                <tr key={quote.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{quote.reference}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{quote.full_name}</div>
                    <div className="text-xs text-muted-foreground">{quote.email}</div>
                  </td>
                  <td className="px-6 py-4 capitalize">{quote.service_required}</td>
                  <td className="px-6 py-4 text-muted-foreground">
                    <DynamicDate format="full" value={quote.created_at} />
                  </td>
                  <td className="px-6 py-4">
                    <span className={`pill ${
                      quote.status === 'New' ? 'bg-brand-lime-soft/50 border-brand-lime text-brand-ink' : 
                      quote.status === 'Completed' ? 'bg-green-100 border-green-200 text-green-800' : 
                      'bg-surface-muted text-muted-foreground'
                    }`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {/* We'll link this to a detail page in the next step */}
                    <Link href={`/admin/quotes/${quote.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:underline">
                      View <ArrowRight size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
              
              {quotes?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <FileText className="mx-auto h-8 w-8 mb-3 text-border" />
                    No quote requests found.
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
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Mail, Phone, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateQuoteStatus } from "@/actions/admin";

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: quote } = await supabase
    .from("quote_requests")
    .select("*")
    .eq("id", id)
    .single();

  if (!quote) notFound();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* HEADER WITH BACK BUTTON */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/quotes" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Quote Request</h1>
          <p className="text-sm text-muted-foreground font-mono">{quote.reference}</p>
        </div>
      </div>

      {/* MAIN GRID LAYOUT */}
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        
        {/* LEFT COLUMN: DETAILS */}
        <div className="space-y-6">
          <div className="card-brand bg-white">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Client Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 text-sm">
                <User size={16} className="text-muted-foreground" />
                <span className="font-medium">{quote.full_name}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail size={16} className="text-muted-foreground" />
                <a href={`mailto:${quote.email}`} className="text-brand-ink hover:underline">{quote.email}</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-muted-foreground" />
                <span>{quote.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Building2 size={16} className="text-muted-foreground" />
                <span>{quote.company || "No company"}</span>
              </div>
            </div>
          </div>

          <div className="card-brand bg-white">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Project Details</h2>
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Service</p>
                  <p className="font-medium text-sm capitalize">{quote.service_required}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Budget & Timeline</p>
                  <p className="font-medium text-sm">{quote.budget || "Not specified"} • {quote.timeline || "Flexible"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Project Description</p>
                <div className="bg-surface-muted p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap">
                  {quote.project_description}
                </div>
              </div>
              {quote.additional_requirements && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Additional Requirements</p>
                  <p className="text-sm">{quote.additional_requirements}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIONS */}
        <div className="space-y-6">
          <div className="card-brand bg-white sticky top-24">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Update Status</h2>
            
            <div className="mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Current Status</p>
              <span className="pill bg-surface-muted text-foreground">{quote.status}</span>
            </div>

            <div className="space-y-2">
              {["Under Review", "Awaiting Client Info", "Quotation Sent", "Accepted", "Rejected", "Completed"].map((status) => {
                const isActive = quote.status === status;

                if (isActive) {
                  return (
                    <div 
                      key={status} 
                      className="w-full flex items-center gap-2 h-11 px-4 rounded-full bg-brand-lime text-brand-ink font-medium text-sm border border-brand-lime shadow-sm cursor-default"
                    >
                      <div className="h-2 w-2 rounded-full bg-brand-ink" />
                      {status}
                    </div>
                  );
                }

                return (
                  <form key={status} action={updateQuoteStatus}>
                    <input type="hidden" name="id" value={quote.id} />
                    <input type="hidden" name="status" value={status} />
                    <Button 
                      type="submit" 
                      variant="outline"
                      className="w-full justify-start h-11 px-4 hover:border-brand-ink/30 hover:bg-surface-muted transition-all"
                    >
                      {status}
                    </Button>
                  </form>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
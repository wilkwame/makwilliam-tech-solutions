import { createClient } from "@/lib/supabase/server";
import { InvoiceForm } from "./invoice-form";

export default async function NewInvoicePage() {
  const supabase = await createClient();
  
  // Fetch services & pricing templates in parallel for speed
  const [
    { data: services },
    { data: pricingTemplates }
  ] = await Promise.all([
    supabase.from("services").select("id, name, discount_percentage, price_type, price_amount").eq("is_active", true).order("name"),
    supabase.from("pricing_templates").select("*").order("created_at", { ascending: false })
  ]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto no-print">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create Invoice</h1>
        <p className="text-sm text-muted-foreground">Generate a new bill for a client.</p>
      </div>
      <InvoiceForm services={services || []} pricingTemplates={pricingTemplates || []} />
    </div>
  );
}
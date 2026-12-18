import { createClient } from "@/lib/supabase/server";
import { InvoiceForm } from "../../new/invoice-form";
import { notFound } from "next/navigation";

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  
  // Fetch invoice, services, and templates in parallel
  const [
    { data: invoice },
    { data: services },
    { data: pricingTemplates }
  ] = await Promise.all([
    supabase.from("invoices").select("*").eq("id", id).single(),
    supabase.from("services").select("id, name, discount_percentage, price_type, price_amount").eq("is_active", true).order("name"),
    supabase.from("pricing_templates").select("*").order("created_at", { ascending: false })
  ]);

  if (!invoice) notFound();

  return (
    <div className="space-y-6 max-w-4xl mx-auto no-print">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Invoice</h1>
        <p className="text-sm text-muted-foreground">Update details for {invoice.invoice_number}</p>
      </div>
      <InvoiceForm 
        services={services || []} 
        pricingTemplates={pricingTemplates || []} 
        initialData={invoice} 
      />
    </div>
  );
}
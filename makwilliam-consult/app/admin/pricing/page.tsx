import { createClient } from "@/lib/supabase/server";
import { PricingCalculator } from "@/components/admin/pricing-calculator";
import { deletePricingTemplate } from "@/actions/pricing";
import { Trash2, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function AdminPricingPage() {
  const supabase = await createClient();
  const { data: templates } = await supabase
    .from("pricing_templates")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pricing Tool</h1>
        <p className="text-sm text-muted-foreground mt-1">Calculate upfront costs and recurring retainers based on your desired margins.</p>
      </div>

      <PricingCalculator />

      {/* Saved Templates */}
      <div className="card-brand bg-white p-0 overflow-hidden mt-12">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Calculator size={18} /> Saved Pricing Templates
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Template Name</th>
                <th className="px-6 py-4 font-medium text-brand-ink">Upfront Price</th>
                <th className="px-6 py-4 font-medium">Monthly Retainer</th>
                <th className="px-6 py-4 font-medium">Margin</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {templates?.map((t) => {
                // Recalculate recurring totals
                const annualMaintenance = t.suggested_price * (t.maintenance_percentage / 100);
                const monthlyMaintenance = annualMaintenance / 12;
                const monthlyHosting = t.hosting_fee * 1.2;
                const totalMonthlyRetainer = monthlyMaintenance + monthlyHosting;
                
                return (
                  <tr key={t.id} className="hover:bg-surface-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{t.name}</td>
                    <td className="px-6 py-4 font-bold text-brand-ink">${t.suggested_price.toFixed(2)}</td>
                    <td className="px-6 py-4 font-medium text-green-600">${totalMonthlyRetainer.toFixed(2)}/mo</td>
                    <td className="px-6 py-4 text-muted-foreground">{t.margin_percentage}%</td>
                    <td className="px-6 py-4 text-right">
                      <form action={deletePricingTemplate}>
                        <input type="hidden" name="id" value={t.id} />
                        <Button type="submit" variant="ghost" size="sm" className="text-red-500 hover:bg-red-50">
                          <Trash2 size={16} />
                        </Button>
                      </form>
                    </td>
                  </tr>
                );
              })}
              {templates?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    No templates saved yet. Use the calculator above to create one.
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
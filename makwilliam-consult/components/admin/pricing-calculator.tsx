"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, Save, Check, Server, Plus, Trash2, FileText } from "lucide-react";
import { savePricingTemplate } from "@/actions/pricing";

export function PricingCalculator() {
  const router = useRouter();
  
  // Currency & Custom Items
  const [currency, setCurrency] = useState("USD");
  const [customItems, setCustomItems] = useState<{ label: string; amount: number }[]>([]);
  
  // Upfront costs
  const [hours, setHours] = useState(40);
  const [hourlyRate, setHourlyRate] = useState(50);
  const [overhead, setOverhead] = useState(15);
  const [margin, setMargin] = useState(30);

  // Recurring costs
  const [hostingFee, setHostingFee] = useState(10);
  const [maintenancePercentage, setMaintenancePercentage] = useState(15);

  const [templateName, setTemplateName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const getCurrencySymbol = (curr: string) => {
    switch(curr) {
      case 'GHS': return '₵';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '$';
    }
  };
  const symbol = getCurrencySymbol(currency);

  const addCustomItem = () => setCustomItems([...customItems, { label: "", amount: 0 }]);
  const removeCustomItem = (index: number) => setCustomItems(customItems.filter((_, i) => i !== index));
  const updateCustomItem = (index: number, field: string, value: string | number) => {
    const newItems = [...customItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setCustomItems(newItems);
  };

  // --- MATH CALCULATIONS ---
  const customItemsTotal = customItems.reduce((acc, item) => acc + item.amount, 0);
  const laborCost = hours * hourlyRate;
  const directCost = laborCost + customItemsTotal;
  const overheadAmount = directCost * (overhead / 100);
  const totalUpfrontCost = directCost + overheadAmount;
  
  const suggestedUpfrontPrice = margin < 100 ? totalUpfrontCost / (1 - (margin / 100)) : 0;
  const upfrontProfit = suggestedUpfrontPrice - totalUpfrontCost;

  const annualMaintenanceFee = suggestedUpfrontPrice * (maintenancePercentage / 100);
  const monthlyMaintenanceFee = annualMaintenanceFee / 12;
  const monthlyHostingPrice = hostingFee * 1.2;
  const totalMonthlyRetainer = monthlyHostingPrice + monthlyMaintenanceFee;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName) return;
    
    setIsSaving(true);
    const formData = new FormData();
    formData.append("name", templateName);
    formData.append("base_cost", customItemsTotal.toString());
    formData.append("hours", hours.toString());
    formData.append("hourly_rate", hourlyRate.toString());
    formData.append("overhead_percentage", overhead.toString());
    formData.append("margin_percentage", margin.toString());
    formData.append("suggested_price", suggestedUpfrontPrice.toString());
    formData.append("domain_fee", "0"); 
    formData.append("hosting_fee", hostingFee.toString());
    formData.append("maintenance_percentage", maintenancePercentage.toString());
    formData.append("currency", currency);

    await savePricingTemplate(formData);
    setIsSaving(false);
    setIsSaved(true);
    setTemplateName("");
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Hand-off to Invoice (Breaks down into individual items)
  const handleGenerateInvoice = () => {
    const invoiceItems = [];

    // 1. Labor
    if (hours > 0) {
      invoiceItems.push({
        description: "Professional Services (Labor)",
        quantity: hours,
        price: hourlyRate,
        frequency: "One-Time"
      });
    }

    // 2. Materials / Custom Items
    customItems.forEach(item => {
      if (item.amount > 0) {
        invoiceItems.push({
          description: item.label || "Materials & Custom Costs",
          quantity: 1,
          price: item.amount,
          frequency: "One-Time"
        });
      }
    });

    // 3. Overhead & Profit Margin (The difference between final price and raw costs)
    const rawCost = laborCost + customItemsTotal;
    const markup = suggestedUpfrontPrice - rawCost;
    if (markup > 0) {
      invoiceItems.push({
        description: "Overhead & Profit Margin",
        quantity: 1,
        price: markup,
        frequency: "One-Time"
      });
    }

    // 4. Recurring Items
    if (monthlyHostingPrice > 0) {
      invoiceItems.push({
        description: "Hosting",
        quantity: 1,
        price: monthlyHostingPrice,
        frequency: "Monthly"
      });
    }
    if (monthlyMaintenanceFee > 0) {
      invoiceItems.push({
        description: "Maintenance & Support",
        quantity: 1,
        price: monthlyMaintenanceFee,
        frequency: "Monthly"
      });
    }

    const invoiceDraft = {
      currency,
      items: invoiceItems
    };
    
    sessionStorage.setItem("pricingDraft", JSON.stringify(invoiceDraft));
    router.push("/admin/invoices/new");
  };

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-8 items-start">
      
      {/* LEFT: Inputs */}
      <div className="space-y-6">
        
        {/* Project Build Cost */}
        <div className="card-brand bg-white space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
               <Calculator size={18} className="text-brand-ink" /> Project Build Cost
            </h2>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-8 rounded-md border border-input bg-background px-2 text-sm">
              <option value="USD">USD ($)</option>
              <option value="GHS">GHS (₵)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Estimated Hours</Label>
              <Input type="number" min="0" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Hourly Rate ({symbol})</Label>
              <Input type="number" min="0" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} />
            </div>
          </div>

          {/* Custom Items */}
          <div className="space-y-3 pt-2">
            <Label>Additional Costs (Materials, Domains, Plugins)</Label>
            {customItems.map((item, index) => (
              <div key={index} className="flex gap-2 items-center">
                <Input placeholder="Item (e.g., Domain)" value={item.label} onChange={(e) => updateCustomItem(index, "label", e.target.value)} className="flex-1" />
                <Input type="number" placeholder="0.00" value={item.amount} onChange={(e) => updateCustomItem(index, "amount", Number(e.target.value))} className="w-28" />
                <Button type="button" variant="ghost" onClick={() => removeCustomItem(index)} className="text-red-500 hover:bg-red-50"><Trash2 size={16}/></Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addCustomItem} className="text-xs">
              <Plus size={14} className="mr-1" /> Add Custom Item
            </Button>
          </div>

          <div className="pt-4 border-t border-border">
            <Label>Overhead Cost (%)</Label>
            <Input type="number" min="0" max="100" value={overhead} onChange={(e) => setOverhead(Number(e.target.value))} className="w-32 mt-2" />
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex justify-between items-center mb-2">
              <Label>Desired Profit Margin</Label>
              <span className="font-bold text-brand-ink bg-brand-lime-soft/50 px-3 py-1 rounded-full">{margin}%</span>
            </div>
            <input type="range" min="0" max="90" value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full h-2 bg-surface-muted rounded-lg appearance-none cursor-pointer accent-brand-lime" />
          </div>
        </div>

        {/* Recurring Costs */}
        <div className="card-brand bg-white space-y-6">
          <h2 className="text-lg font-semibold border-b border-border pb-3 flex items-center gap-2">
             <Server size={18} className="text-brand-ink" /> Recurring Retainers
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Raw Hosting Cost ({symbol}/mo)</Label>
              <Input type="number" min="0" value={hostingFee} onChange={(e) => setHostingFee(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Maintenance Fee (%)</Label>
              <Input type="number" min="0" max="50" value={maintenancePercentage} onChange={(e) => setMaintenancePercentage(Number(e.target.value))} />
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT: Results */}
      <div className="space-y-6 lg:sticky lg:top-24">
        
        {/* Upfront Result */}
        <div className="rounded-2xl border border-border bg-brand-ink p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -top-10 text-white/5"><Calculator size={150} /></div>
          
          <h3 className="text-brand-lime font-medium text-sm mb-2 uppercase tracking-wider">Upfront Invoice</h3>
          <div className="text-5xl font-bold mb-1 text-white">{symbol}{suggestedUpfrontPrice.toFixed(2)}</div>
          <p className="text-xs text-white/60 mb-6">One-time charge for the build.</p>

          <div className="space-y-3 text-sm border-t border-white/10 pt-4">
            <div className="flex justify-between text-white/70"><span>Labor Cost</span><span>{symbol}{laborCost.toFixed(2)}</span></div>
            {customItems.length > 0 && (
              <div className="flex justify-between text-white/70"><span>Materials / Custom</span><span>{symbol}{customItemsTotal.toFixed(2)}</span></div>
            )}
            <div className="flex justify-between text-white/70"><span>Overhead ({overhead}%)</span><span>{symbol}{overheadAmount.toFixed(2)}</span></div>
            <div className="flex justify-between text-brand-lime font-bold pt-3 border-t border-white/10"><span>Upfront Profit</span><span>+{symbol}{upfrontProfit.toFixed(2)}</span></div>
          </div>
        </div>

        {/* Monthly Retainer */}
        <div className="card-brand bg-white border-brand-lime shadow-lg shadow-brand-lime/10">
          <h3 className="text-muted-foreground font-medium text-sm mb-2 uppercase tracking-wider">Monthly Retainer</h3>
          <div className="text-4xl font-bold text-brand-ink mb-1">{symbol}{totalMonthlyRetainer.toFixed(2)}<span className="text-lg text-muted-foreground font-normal">/mo</span></div>
          <div className="space-y-3 text-sm border-t border-border pt-4 mt-4">
            <div className="flex justify-between text-muted-foreground"><span>Hosting (Marked up)</span><span>{symbol}{monthlyHostingPrice.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Maintenance</span><span>{symbol}{monthlyMaintenanceFee.toFixed(2)}</span></div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button type="button" onClick={handleGenerateInvoice} className="w-full h-12 rounded-full bg-brand-lime text-brand-ink hover:bg-brand-lime-soft shadow-md font-semibold">
            <FileText size={18} className="mr-2" /> Generate Invoice
          </Button>

          <form onSubmit={handleSave} className="card-brand bg-white space-y-3">
            <Input placeholder="Save as Template Name..." value={templateName} onChange={(e) => setTemplateName(e.target.value)} required />
            <Button type="submit" variant="outline" className="w-full" disabled={isSaving || !templateName}>
              {isSaving ? "Saving..." : isSaved ? <><Check size={16} className="mr-2"/> Saved</> : <><Save size={16} className="mr-2"/> Save Template</>}
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}
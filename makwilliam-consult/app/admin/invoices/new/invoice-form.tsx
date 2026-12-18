"use client";

import { useState, useEffect } from "react";
import { format, addDays } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Link from "next/link";
import { Plus, Trash2, CalendarIcon, Loader2, Sparkles, LayoutTemplate } from "lucide-react";
import { createInvoice, updateInvoice } from "@/actions/invoices";
import { cn } from "@/lib/utils";

// Define a type for line items to satisfy TypeScript
type LineItem = {
  description: string;
  quantity: number;
  price: number;
  frequency: string;
};

export function InvoiceForm({ 
  services, 
  pricingTemplates,
  initialData = null 
}: { 
  services: any[], 
  pricingTemplates: any[],
  initialData?: any 
}) {
  const router = useRouter();
  const isEditing = !!initialData;

  const [items, setItems] = useState<LineItem[]>(initialData?.items || [{ description: "", quantity: 1, price: 0, frequency: "One-Time" }]);
  const [taxRate, setTaxRate] = useState(initialData?.tax_rate || 0);
  const [discountRate, setDiscountRate] = useState(initialData?.discount_percentage || 0);
  const [currency, setCurrency] = useState(initialData?.currency || "USD");
  
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  
  const [issueDate, setIssueDate] = useState<Date>(initialData ? new Date(initialData.issue_date) : new Date());
  const [dueDate, setDueDate] = useState<Date>(initialData ? new Date(initialData.due_date) : addDays(new Date(), 7));
  
  const [isIssueOpen, setIsIssueOpen] = useState(false);
  const [isDueOpen, setIsDueOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isFromPricing, setIsFromPricing] = useState(false);

  useEffect(() => {
    if (isEditing) return;
    
    const draft = sessionStorage.getItem("pricingDraft");
    if (draft) {
      const data = JSON.parse(draft);
      setCurrency(data.currency);
      if (data.items && data.items.length > 0) {
        setItems(data.items);
      }
      setIsFromPricing(true);
      sessionStorage.removeItem("pricingDraft");
    }
  }, [isEditing]);

  const getCurrencySymbol = (curr: string) => {
    switch(curr) {
      case 'GHS': return '₵';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '$';
    }
  };

  const symbol = getCurrencySymbol(currency);

  const handleTemplateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedTemplateId(id);
    if (!id) return;

    const template = pricingTemplates.find(t => t.id === id);
    if (template) {
      setCurrency(template.currency || "USD");
      const newItems: LineItem[] = [];
      if (template.hours > 0) newItems.push({ description: "Professional Services (Labor)", quantity: template.hours, price: template.hourly_rate, frequency: "One-Time" });
      if (template.base_cost > 0) newItems.push({ description: "Materials & Custom Costs", quantity: 1, price: template.base_cost, frequency: "One-Time" });
      
      const rawCost = (template.hours * template.hourly_rate) + template.base_cost;
      const markup = template.suggested_price - rawCost;
      if (markup > 0) newItems.push({ description: "Overhead & Profit Margin", quantity: 1, price: markup, frequency: "One-Time" });
      if (template.hosting_fee > 0) newItems.push({ description: "Hosting", quantity: 1, price: template.hosting_fee * 1.2, frequency: "Monthly" });
      
      const monthlyMaintenance = template.suggested_price * (template.maintenance_percentage / 100) / 12;
      if (monthlyMaintenance > 0) newItems.push({ description: "Maintenance & Support", quantity: 1, price: monthlyMaintenance, frequency: "Monthly" });

      setItems(newItems);
      setIsFromPricing(true);
    }
  };

  const handleServiceSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedServiceId(id);
    if (!id) return;

    const service = services.find(s => s.id === id);
    if (service) {
      setDiscountRate(service.discount_percentage || 0);
      const serviceExists = items.some((item: LineItem) => item.description === service.name);
      if (!serviceExists) {
        const newItem: LineItem = { description: service.name, quantity: 1, price: service.price_type === 'Fixed' ? (service.price_amount || 0) : 0, frequency: "One-Time" };
        if (items.length === 1 && !items[0].description) setItems([newItem]);
        else setItems([newItem, ...items]);
      }
    }
  };

  const addItem = () => setItems([...items, { description: "", quantity: 1, price: 0, frequency: "One-Time" }]);
  const removeItem = (index: number) => setItems(items.filter((_: LineItem, i: number) => i !== index));
  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const validItems = items.filter((item: LineItem) => item.description.trim() !== "");
  const oneTimeItems = validItems.filter((i: LineItem) => i.frequency === "One-Time");
  const oneTimeSubtotal = oneTimeItems.reduce((acc: number, item: LineItem) => acc + (item.quantity * item.price), 0);
  const discountAmount = oneTimeSubtotal * (discountRate / 100);
  const taxableAmount = oneTimeSubtotal - discountAmount;
  const taxAmount = taxableAmount * (taxRate / 100);
  const totalDueToday = taxableAmount + taxAmount;
  const monthlyTotal = validItems.filter((i: LineItem) => i.frequency === "Monthly").reduce((acc: number, item: LineItem) => acc + (item.quantity * item.price), 0);
  const yearlyTotal = validItems.filter((i: LineItem) => i.frequency === "Yearly").reduce((acc: number, item: LineItem) => acc + (item.quantity * item.price), 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const clientName = formData.get("client_name") as string;
    const clientEmail = formData.get("client_email") as string;
    
    if (!clientName || !clientEmail) {
      setError("Please provide at least a Client Name and Email.");
      return;
    }
    if (validItems.length === 0) {
      setError("Please add at least one line item with a description.");
      return;
    }

    formData.append("items", JSON.stringify(validItems));
    formData.append("subtotal", oneTimeSubtotal.toString());
    formData.append("tax_rate", taxRate.toString());
    formData.append("discount_percentage", discountRate.toString());
    formData.append("total_amount", totalDueToday.toString());
    formData.append("currency", currency);
    formData.append("issue_date", format(issueDate, "yyyy-MM-dd"));
    formData.append("due_date", format(dueDate, "yyyy-MM-dd"));
    
    setIsSubmitting(true);
    let result;
    
    if (isEditing) {
      result = await updateInvoice(initialData.id, formData);
    } else {
      result = await createInvoice(formData);
    }
    
    setIsSubmitting(false);

    if (result?.error) {
      setError(result.error);
    } else {
      router.push("/admin/invoices");
      router.refresh();
    }
  };

  return (
    <div className="card-brand bg-white p-6 md:p-8 relative overflow-hidden">
      
      {!isEditing && (
        <div className="bg-surface-muted/40 p-5 rounded-2xl border border-border/60 mb-8 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <LayoutTemplate size={16} /> Quick Start
          </h3>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Load from Saved Pricing Template</Label>
              <select value={selectedTemplateId} onChange={handleTemplateSelect} className="flex h-11 w-full rounded-md border border-brand-ink/20 bg-white px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink">
                <option value="">Select a pricing template...</option>
                {pricingTemplates.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({getCurrencySymbol(t.currency)} {t.suggested_price.toFixed(2)})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Auto-Fill from Service</Label>
              <select value={selectedServiceId} onChange={handleServiceSelect} className="flex h-11 w-full rounded-md border border-brand-lime bg-brand-lime-soft/10 px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime">
                <option value="">Select a service...</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {isFromPricing && (
        <div className="bg-brand-lime-soft/30 border border-brand-lime text-brand-ink px-4 py-3 rounded-xl mb-6 flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-top-4">
          <Sparkles size={16} /> Line items populated successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">{error}</div>}

        <div className="space-y-4 border-b border-border pb-6">
          <h3 className="font-semibold text-lg">Sender Details</h3>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="space-y-2"><Label>Your Name / Company</Label><Input name="sender_name" defaultValue={initialData?.sender_name || "Makwilliam Tech Solutions"} /></div>
            <div className="space-y-2"><Label>Your Email</Label><Input name="sender_email" type="email" defaultValue={initialData?.sender_email || "hello@makwilliamtech.com"} /></div>
            <div className="space-y-2"><Label>Your Address</Label><Input name="sender_address" defaultValue={initialData?.sender_address || "Accra, Ghana"} /></div>
          </div>
        </div>

        <div className="space-y-4 border-b border-border pb-6">
          <h3 className="font-semibold text-lg">Client Details</h3>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="space-y-2"><Label>Client Name *</Label><Input name="client_name" defaultValue={initialData?.client_name || ""} placeholder="John Doe" /></div>
            <div className="space-y-2"><Label>Client Email *</Label><Input name="client_email" type="email" defaultValue={initialData?.client_email || ""} placeholder="john@example.com" /></div>
            <div className="space-y-2"><Label>Client Phone</Label><Input name="client_phone" defaultValue={initialData?.client_phone || ""} placeholder="+233..." /></div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label>Currency</Label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="USD">USD ($)</option><option value="GHS">GHS (₵)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div className="space-y-2 flex flex-col">
            <Label>Issue Date *</Label>
            <Popover open={isIssueOpen} onOpenChange={setIsIssueOpen}>
              <PopoverTrigger asChild><Button type="button" variant={"outline"} className="w-full justify-start text-left font-normal h-10 bg-surface-muted/50 border-border/60"><CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />{format(issueDate, "PPP")}</Button></PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-white border-border shadow-xl" align="start"><Calendar mode="single" selected={issueDate} onSelect={(d) => { if(d) { setIssueDate(d); setIsIssueOpen(false); } }} /></PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2 flex flex-col">
            <Label>Due Date *</Label>
            <Popover open={isDueOpen} onOpenChange={setIsDueOpen}>
              <PopoverTrigger asChild><Button type="button" variant={"outline"} className="w-full justify-start text-left font-normal h-10 bg-surface-muted/50 border-border/60"><CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />{format(dueDate, "PPP")}</Button></PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-white border-border shadow-xl" align="start"><Calendar mode="single" selected={dueDate} onSelect={(d) => { if(d) { setDueDate(d); setIsDueOpen(false); } }} /></PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <select name="status" defaultValue={initialData?.status || "Draft"} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 border-t border-border pt-6">
          <h3 className="font-semibold text-lg">Line Items</h3>
          {items.map((item: LineItem, index: number) => (
            <div key={index} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end bg-surface-muted/30 p-3 rounded-xl border border-border/50">
              <div className="flex-1 space-y-2 w-full">
                <Label>Description</Label>
                <Input value={item.description} onChange={(e) => updateItem(index, "description", e.target.value)} />
              </div>
              <div className="w-full sm:w-20 space-y-2">
                <Label>Qty</Label>
                <Input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, "quantity", Number(e.target.value))} />
              </div>
              <div className="w-full sm:w-28 space-y-2">
                <Label>Price ({symbol})</Label>
                <Input type="number" min="0" value={item.price} onChange={(e) => updateItem(index, "price", Number(e.target.value))} />
              </div>
              <div className="w-full sm:w-32 space-y-2">
                <Label>Frequency</Label>
                <select value={item.frequency} onChange={(e) => updateItem(index, "frequency", e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-white px-2 py-2 text-sm">
                  <option value="One-Time">One-Time</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
              <Button type="button" variant="ghost" onClick={() => removeItem(index)} className="mb-0.5 text-red-500 hover:bg-red-50 w-full sm:w-auto"><Trash2 size={18} /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addItem} className="mt-2 text-sm"><Plus size={16} className="mr-2" /> Add Item</Button>
        </div>

        <div className="border-t border-border pt-6 flex flex-col items-end space-y-4">
          <div className="flex items-center gap-4">
            <Label className="text-muted-foreground w-32 text-right">Discount (%) on One-Time</Label>
            <Input type="number" min="0" max="100" className="w-24 text-right" value={discountRate} onChange={(e) => setDiscountRate(Number(e.target.value))} />
          </div>
          <div className="flex items-center gap-4">
            <Label className="text-muted-foreground w-32 text-right">Tax Rate (%)</Label>
            <Input type="number" min="0" className="w-24 text-right" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
          </div>
          
          <div className="text-sm text-muted-foreground mt-4">One-Time Subtotal: <span className="font-medium text-foreground">{symbol}{oneTimeSubtotal.toFixed(2)}</span></div>
          {discountRate > 0 && <div className="text-sm text-red-500">Discount ({discountRate}%): <span className="font-medium">-{symbol}{discountAmount.toFixed(2)}</span></div>}
          <div className="text-sm text-muted-foreground">Tax: <span className="font-medium text-foreground">{symbol}{taxAmount.toFixed(2)}</span></div>
          
          <div className="text-xl font-bold text-foreground border-t border-border pt-4 mt-2">Due Today: {symbol}{totalDueToday.toFixed(2)}</div>
          
          {(monthlyTotal > 0 || yearlyTotal > 0) && (
            <div className="w-full sm:w-64 bg-brand-lime-soft/20 border border-brand-lime/50 rounded-xl p-4 mt-4">
              <p className="text-xs font-bold text-brand-ink uppercase tracking-wider mb-2">Recurring Charges</p>
              {monthlyTotal > 0 && <div className="flex justify-between text-sm text-brand-ink"><span>Monthly Total:</span><span className="font-bold">{symbol}{monthlyTotal.toFixed(2)}/mo</span></div>}
              {yearlyTotal > 0 && <div className="flex justify-between text-sm text-brand-ink mt-1"><span>Yearly Total:</span><span className="font-bold">{symbol}{yearlyTotal.toFixed(2)}/yr</span></div>}
            </div>
          )}
        </div>

        <div className="space-y-2 pt-4">
          <Label>Notes / Payment Terms</Label>
          <Textarea name="notes" defaultValue={initialData?.notes || ""} placeholder="Thank you for your business!" />
        </div>

        <div className="pt-4 border-t border-border flex justify-end gap-3">
          <Button asChild variant="outline" type="button" disabled={isSubmitting}><Link href="/admin/invoices">Cancel</Link></Button>
          <Button type="submit" variant="primary" size="lg" className="px-8 rounded-full" disabled={isSubmitting}>
            {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving...</> : isEditing ? "Save Changes" : "Generate Invoice"}
          </Button>
        </div>
      </form>
    </div>
  );
}
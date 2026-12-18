"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Mail, MessageCircle, Loader2, CheckCircle2, Hexagon, FileEdit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { sendInvoiceEmailWithPDF, deleteInvoice } from "@/actions/invoices";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";

export default function InvoiceDetailPage() {
  const params = useParams();
  const [invoice, setInvoice] = useState<any>(null);
  const [sendStatus, setSendStatus] = useState<"idle" | "generating" | "sending" | "sent">("idle");
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("invoices").select("*").eq("id", params.id).single();
      setInvoice(data);
    };
    fetchInvoice();
  }, [params.id]);

  const getCurrencySymbol = (curr: string) => {
    switch(curr) {
      case 'GHS': return '₵';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '$';
    }
  };

  const generatePDF = async (): Promise<string | null> => {
    if (!invoiceRef.current) return null;
    try {
      const canvas = await html2canvas(invoiceRef.current, { scale: 1.5, useCORS: true });
      const imgData = canvas.toDataURL("image/jpeg", 0.9);
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      return pdf.output("datauristring").split(",")[1];
    } catch (error) {
      console.error("PDF Generation failed:", error);
      return null;
    }
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    const canvas = await html2canvas(invoiceRef.current, { scale: 1.5, useCORS: true });
    const imgData = canvas.toDataURL("image/jpeg", 0.9);
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${invoice.invoice_number}.pdf`);
  };

  const handleEmail = async () => {
    setSendStatus("generating");
    await new Promise(resolve => setTimeout(resolve, 100));
    const pdfBase64 = await generatePDF();
    if (!pdfBase64) { alert("Failed to generate PDF."); setSendStatus("idle"); return; }
    setSendStatus("sending");
    const res = await sendInvoiceEmailWithPDF(invoice, pdfBase64);
    if (res.success) setSendStatus("sent");
    else { alert("Failed to send email: " + res.error); setSendStatus("idle"); }
  };

  const handleWhatsApp = async () => {
    await handleDownloadPDF();
    const text = `Hi ${invoice.client_name}, here is your invoice ${invoice.invoice_number}. Please find the PDF attached.`;
    window.open(`https://wa.me/${invoice.client_phone?.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (!invoice) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;

  const symbol = getCurrencySymbol(invoice.currency);
  const discountAmount = invoice.subtotal * (invoice.discount_percentage / 100);
  
  const monthlyTotal = invoice.items.filter((i: any) => i.frequency === "Monthly").reduce((acc: number, item: any) => acc + (item.quantity * item.price), 0);
  const yearlyTotal = invoice.items.filter((i: any) => i.frequency === "Yearly").reduce((acc: number, item: any) => acc + (item.quantity * item.price), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-4">
          <Link href="/admin/invoices" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Invoice Preview</h1>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {/* NEW EDIT BUTTON */}
          <Button asChild variant="outline" className="h-10 px-4 rounded-full bg-white text-muted-foreground hover:text-foreground">
            <Link href={`/admin/invoices/${invoice.id}/edit`}>
              <FileEdit size={16} className="mr-2" /> Edit
            </Link>
          </Button>

          <Button variant="outline" onClick={handleDownloadPDF} className="h-10 px-4 rounded-full bg-white">
            <Download size={16} className="mr-2" /> Download PDF
          </Button>
          
          <Button variant="outline" onClick={handleWhatsApp} className="h-10 px-4 rounded-full bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
            <MessageCircle size={16} className="mr-2" /> Send WhatsApp
          </Button>
          
          <Button variant="primary" onClick={handleEmail} disabled={sendStatus !== "idle"} className="h-10 px-4 rounded-full min-w-[160px]">
            {sendStatus === "generating" ? <><Loader2 size={16} className="animate-spin mr-2" /> Generating...</> : sendStatus === "sending" ? <><Loader2 size={16} className="animate-spin mr-2" /> Sending...</> : sendStatus === "sent" ? <><CheckCircle2 size={16} className="mr-2" /> Email Sent</> : <><Mail size={16} className="mr-2" /> Send via Email</>}
          </Button>
        </div>
      </div>

      {/* Invoice Document */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4, ease: "easeOut" }} 
        className="bg-white rounded-3xl shadow-xl print-area overflow-hidden border border-border relative" 
        ref={invoiceRef}
      >
        <div className="h-3 w-full bg-brand-lime" />
        
        <div className="p-8 md:p-12 relative">
          <div className="absolute top-20 right-10 opacity-[0.03] pointer-events-none no-print">
            <Hexagon size={250} strokeWidth={1} />
          </div>

          {/* Header with Dynamic Sender Details */}
          <div className="flex justify-between items-start border-b border-border pb-8 mb-8 relative z-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-xl bg-brand-lime flex items-center justify-center shadow-sm">
                  <span className="text-xl font-bold text-brand-ink">M</span>
                </div>
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {invoice.sender_name || "Makwilliam Tech Solutions"}
                </span>
              </div>
              <p className="text-sm font-medium text-muted-foreground">{invoice.sender_email || "hello@makwilliamtech.com"}</p>
              <p className="text-sm font-medium text-muted-foreground">{invoice.sender_address || "Accra, Ghana"}</p>
            </div>
            
            <div className="text-right">
              <div className="inline-block bg-brand-ink text-white px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3">
                Invoice
              </div>
              <p className="font-mono text-lg font-bold text-foreground">{invoice.invoice_number}</p>
            </div>
          </div>

          {/* Client & Dates */}
          <div className="flex justify-between items-start mb-12 relative z-10">
            <div className="bg-surface-muted/50 p-5 rounded-2xl border border-border/50 min-w-[250px]">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-2">Billed To</p>
              <p className="font-semibold text-lg text-foreground">{invoice.client_name}</p>
              <p className="text-sm text-muted-foreground">{invoice.client_email}</p>
              <p className="text-sm text-muted-foreground">{invoice.client_phone}</p>
            </div>
            
            <div className="text-right space-y-3 text-sm">
              <div><span className="text-muted-foreground mr-4">Issue Date:</span><span className="font-semibold text-foreground">{invoice.issue_date}</span></div>
              <div><span className="text-muted-foreground mr-4">Due Date:</span><span className="font-semibold text-foreground text-red-500">{invoice.due_date}</span></div>
              <div>
                <span className="text-muted-foreground mr-4">Status:</span>
                <span className={`font-bold px-2 py-0.5 rounded-md ${invoice.status === 'Paid' ? 'bg-green-100 text-green-700' : invoice.status === 'Draft' ? 'bg-gray-100 text-gray-700' : 'bg-brand-lime-soft text-brand-ink'}`}>
                  {invoice.status.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="rounded-xl overflow-hidden border border-border mb-12 relative z-10">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-brand-ink text-white">
                  <th className="py-4 px-6 font-semibold text-sm w-2/5">Description</th>
                  <th className="py-4 px-6 font-semibold text-sm text-center w-28">Billing Cycle</th>
                  <th className="py-4 px-6 font-semibold text-sm text-center w-16">Qty</th>
                  <th className="py-4 px-6 font-semibold text-sm text-right w-28">Price</th>
                  <th className="py-4 px-6 font-semibold text-sm text-right w-28">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoice.items.map((item: any, i: number) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-surface-muted/30"}>
                    <td className="py-4 px-6 text-sm font-medium text-foreground">{item.description}</td>
                    <td className="py-4 px-6 text-sm text-center">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                        item.frequency === "Monthly" ? "bg-brand-lime-soft text-brand-ink" :
                        item.frequency === "Yearly" ? "bg-blue-100 text-blue-800" :
                        "bg-surface-muted text-muted-foreground"
                      }`}>
                        {item.frequency || "One-Time"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-center text-muted-foreground">{item.quantity}</td>
                    <td className="py-4 px-6 text-sm text-right text-muted-foreground">{symbol}{item.price.toFixed(2)}</td>
                    <td className="py-4 px-6 text-sm text-right font-bold text-foreground">{symbol}{(item.quantity * item.price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Recurring Summary */}
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
            <div className="flex-1">
              {invoice.notes && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Notes / Payment Terms</p>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">{invoice.notes}</p>
                </div>
              )}
            </div>

            <div className="w-full md:w-80 space-y-4">
              <div className="bg-surface-muted p-6 rounded-2xl border border-border/60">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="font-medium text-foreground">{symbol}{invoice.subtotal.toFixed(2)}</span></div>
                  {invoice.discount_percentage > 0 && <div className="flex justify-between text-red-500 font-medium"><span>Discount ({invoice.discount_percentage}%)</span><span>-{symbol}{discountAmount.toFixed(2)}</span></div>}
                  <div className="flex justify-between text-muted-foreground"><span>Tax ({invoice.tax_rate}%)</span><span className="font-medium text-foreground">{symbol}{((invoice.subtotal - discountAmount) * (invoice.tax_rate / 100)).toFixed(2)}</span></div>
                  <div className="border-t border-border pt-3 mt-3 flex justify-between items-center">
                    <span className="font-bold text-lg text-brand-ink">Due Today</span>
                    <span className="font-bold text-2xl text-brand-ink">{symbol}{invoice.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {(monthlyTotal > 0 || yearlyTotal > 0) && (
                <div className="bg-brand-ink p-5 rounded-2xl shadow-lg">
                  <p className="text-brand-lime font-bold text-xs uppercase tracking-wider mb-3">Ongoing Charges</p>
                  <div className="space-y-2 text-sm text-white">
                    {monthlyTotal > 0 && <div className="flex justify-between"><span className="text-white/70">Billed Monthly:</span><span className="font-bold">{symbol}{monthlyTotal.toFixed(2)}/mo</span></div>}
                    {yearlyTotal > 0 && <div className="flex justify-between"><span className="text-white/70">Billed Yearly:</span><span className="font-bold">{symbol}{yearlyTotal.toFixed(2)}/yr</span></div>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-16 pt-8 border-t border-border text-center relative z-10">
            <p className="text-sm font-semibold text-foreground mb-1">Thank you for your business!</p>
            <p className="text-xs text-muted-foreground">Technology that moves your business forward.</p>
          </div>
        </div>
      </motion.div>
      
      {/* Delete Button */}
      <div className="flex justify-end mt-4 no-print">
        <form action={deleteInvoice}>
          <input type="hidden" name="id" value={invoice.id} />
          <Button type="submit" variant="ghost" className="text-red-500 hover:bg-red-50">Delete Invoice</Button>
        </form>
      </div>
    </div>
  );
}
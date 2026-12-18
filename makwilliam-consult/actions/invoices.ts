"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getResendClient } from "@/lib/email";

export async function createInvoice(formData: FormData) {
  const supabase = await createClient();
  
  try {
    const items = JSON.parse(formData.get("items") as string);
    const invoice_number = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const status = formData.get("status") || "Draft";

    const { error } = await supabase.from("invoices").insert({
      invoice_number,
      client_name: formData.get("client_name"),
      client_email: formData.get("client_email"),
      client_phone: formData.get("client_phone"),
      sender_name: formData.get("sender_name"),
      sender_email: formData.get("sender_email"),
      sender_address: formData.get("sender_address"),
      issue_date: formData.get("issue_date"),
      due_date: formData.get("due_date"),
      status: status,
      currency: formData.get("currency"),
      items: items,
      subtotal: Number(formData.get("subtotal")),
      tax_rate: Number(formData.get("tax_rate")),
      discount_percentage: Number(formData.get("discount_percentage")),
      total_amount: Number(formData.get("total_amount")),
      notes: formData.get("notes"),
    });

    if (error) {
      console.error("Invoice Insert Error:", error);
      return { error: error.message };
    }

    revalidatePath("/admin/invoices");
    return { success: true };
  } catch (err: any) {
    console.error("Unexpected error:", err);
    return { error: err.message || "Something went wrong." };
  }
}

export async function updateInvoice(id: string, formData: FormData) {
  const supabase = await createClient();
  
  try {
    const items = JSON.parse(formData.get("items") as string);
    const status = formData.get("status") || "Draft";

    const { error } = await supabase.from("invoices").update({
      client_name: formData.get("client_name"),
      client_email: formData.get("client_email"),
      client_phone: formData.get("client_phone"),
      sender_name: formData.get("sender_name"),
      sender_email: formData.get("sender_email"),
      sender_address: formData.get("sender_address"),
      issue_date: formData.get("issue_date"),
      due_date: formData.get("due_date"),
      status: status,
      currency: formData.get("currency"),
      items: items,
      subtotal: Number(formData.get("subtotal")),
      tax_rate: Number(formData.get("tax_rate")),
      discount_percentage: Number(formData.get("discount_percentage")),
      total_amount: Number(formData.get("total_amount")),
      notes: formData.get("notes"),
    }).eq("id", id);

    if (error) {
      console.error("Invoice Update Error:", error);
      return { error: error.message };
    }

    revalidatePath("/admin/invoices");
    revalidatePath(`/admin/invoices/${id}`);
    return { success: true };
  } catch (err: any) {
    console.error("Unexpected error:", err);
    return { error: err.message || "Something went wrong." };
  }
}

export async function deleteInvoice(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  
  const { error } = await supabase.from("invoices").delete().eq("id", id);
  
  if (error) throw new Error(error.message);
  
  revalidatePath("/admin/invoices");
  redirect("/admin/invoices");
}

export async function sendInvoiceEmailWithPDF(invoiceData: any, pdfBase64: string) {
  const currencySymbol = 
    invoiceData.currency === 'GHS' ? '₵' : 
    invoiceData.currency === 'EUR' ? '€' : 
    invoiceData.currency === 'GBP' ? '£' : '$';
  
  try {
    const resend = getResendClient();
    const response = await resend.emails.send({
      from: `${invoiceData.sender_name || 'Makwilliam Tech Solutions'} <onboarding@resend.dev>`,
      to: invoiceData.client_email,
      subject: `Invoice ${invoiceData.invoice_number} from ${invoiceData.sender_name || 'Makwilliam Tech Solutions'}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #171717;">
          <h2>Invoice ${invoiceData.invoice_number}</h2>
          <p>Hi ${invoiceData.client_name},</p>
          <p>Please find attached the PDF for your invoice. The total amount due is <strong>${currencySymbol}${invoiceData.total_amount.toFixed(2)}</strong>.</p>
          <p>Due Date: ${invoiceData.due_date}</p>
          <p style="margin-top: 30px; font-size: 12px; color: #777;">Thank you for your business.</p>
        </div>
      `,
      attachments: [{ filename: `${invoiceData.invoice_number}.pdf`, content: pdfBase64 }]
    });

    if (response.error) {
      console.error("Resend Error:", response.error);
      return { success: false, error: response.error.message };
    }
    return { success: true };
  } catch (error: any) {
    console.error("Failed to send invoice email:", error);
    return { success: false, error: error.message || "Failed to send email." };
  }
}
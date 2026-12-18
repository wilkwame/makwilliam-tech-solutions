"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { sendStatusUpdateEmail } from "@/lib/email"; // Import the new email function

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  return supabase;
}

export async function updateAppointmentStatus(formData: FormData) {
  const supabase = await verifyAdmin();
  const id = formData.get("id") as string;
  const status = formData.get("status") as string;

  // 1. Fetch appointment details BEFORE updating to get the customer's email and name
  const { data: appointment } = await supabase
    .from("appointments")
    .select("email, full_name, reference")
    .eq("id", id)
    .single();

  // 2. Update the status
  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error(error.message);

  // 3. Send the email notification
  if (appointment) {
    await sendStatusUpdateEmail(appointment.email, appointment.full_name, appointment.reference, status, 'appointment');
  }

  revalidatePath("/admin");
  revalidatePath("/admin/appointments");
  revalidatePath(`/admin/appointments/${id}`);
}

export async function updateQuoteStatus(formData: FormData) {
  const supabase = await verifyAdmin();
  const id = formData.get("id") as string;
  const status = formData.get("status") as string;

  // 1. Fetch quote details BEFORE updating
  const { data: quote } = await supabase
    .from("quote_requests")
    .select("email, full_name, reference")
    .eq("id", id)
    .single();

  // 2. Update the status
  const { error } = await supabase
    .from("quote_requests")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error(error.message);

  // 3. Send the email notification
  if (quote) {
    await sendStatusUpdateEmail(quote.email, quote.full_name, quote.reference, status, 'quote');
  }

  revalidatePath("/admin");
  revalidatePath("/admin/quotes");
  revalidatePath(`/admin/quotes/${id}`);
}
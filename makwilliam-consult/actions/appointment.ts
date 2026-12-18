"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendCustomerAcknowledgment, sendAdminNotification } from "@/lib/email";

const appointmentSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is required"),
  service: z.string().min(1, "Service is required"),
  type: z.string().min(1, "Type is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  additionalInfo: z.string().optional(),
});

export async function submitAppointment(formData: FormData) {
  const supabase = await createClient();

  const rawData = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    service: formData.get("service"),
    type: formData.get("type"),
    date: formData.get("date"),
    time: formData.get("time"),
    additionalInfo: formData.get("additionalInfo"),
  };

  const validatedData = appointmentSchema.safeParse(rawData);
  if (!validatedData.success) {
    return { success: false, error: "Invalid form data. Please check all required fields." };
  }

  // Double check that the slot is still available (Prevent race conditions)
  const { data: existing } = await supabase
    .from("appointments")
    .select("id")
    .eq("appointment_date", validatedData.data.date)
    .eq("appointment_time", validatedData.data.time)
    .neq("status", "Cancelled")
    .single();

  if (existing) {
    return { success: false, error: "This time slot was just booked by someone else. Please select another time." };
  }

  const reference = `MKC-${Math.floor(100000 + Math.random() * 900000)}`;

  const { error } = await supabase.from("appointments").insert({
    reference,
    full_name: validatedData.data.name,
    email: validatedData.data.email,
    phone: validatedData.data.phone,
    service: validatedData.data.service,
    appointment_type: validatedData.data.type,
    appointment_date: validatedData.data.date,
    appointment_time: validatedData.data.time,
    additional_info: validatedData.data.additionalInfo, // Make sure this column exists in DB
  });

  if (error) {
    console.error("Database error:", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Send emails in the background
  await Promise.all([
    sendCustomerAcknowledgment(validatedData.data.email, validatedData.data.name, reference, 'appointment'),
    sendAdminNotification(validatedData.data.name, validatedData.data.email, reference, 'appointment')
  ]);

  return { success: true, reference };
}
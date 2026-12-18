"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendCustomerAcknowledgment, sendAdminNotification } from "@/lib/email";

const quoteSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  company: z.string().optional(),
  service: z.string().min(1, "Please select a service"),
  description: z.string().min(10, "Please provide more project details"),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  requirements: z.string().optional(),
});

export async function submitQuoteRequest(formData: FormData) {
  const supabase = await createClient();

  const rawData = {
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company"),
    service: formData.get("service"),
    description: formData.get("description"),
    budget: formData.get("budget"),
    timeline: formData.get("timeline"),
    requirements: formData.get("requirements"),
  };

  const validatedData = quoteSchema.safeParse(rawData);
  if (!validatedData.success || !validatedData.data) {
    return { success: false, error: "Invalid form data. Please check your inputs." };
  }

  const data = validatedData.data; // Assign to a variable to satisfy TypeScript

  const reference = `QT-${Math.floor(100000 + Math.random() * 900000)}`;

  const { error } = await supabase.from("quote_requests").insert({
    reference,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    company: data.company,
    service_required: data.service,
    project_description: data.description,
    budget: data.budget,
    timeline: data.timeline,
    additional_requirements: data.requirements,
  });

  if (error) {
    console.error("Database error:", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Send emails in the background
  await Promise.all([
    sendCustomerAcknowledgment(data.email, data.fullName, reference, 'quote'),
    sendAdminNotification(data.fullName, data.email, reference, 'quote')
  ]);

  return { success: true, reference };
}
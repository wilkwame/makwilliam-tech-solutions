"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendCustomerAcknowledgment, sendAdminNotification } from "@/lib/email";

// Define exactly what data we expect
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

  // Extract data from the form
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

  // Validate the data
  const validatedData = quoteSchema.safeParse(rawData);
  if (!validatedData.success) {
    return { success: false, error: "Invalid form data. Please check your inputs." };
  }

  // Generate a reference number (e.g., QT-123456)
  const reference = `QT-${Math.floor(100000 + Math.random() * 900000)}`;

  // Insert into Supabase
  const { error } = await supabase.from("quote_requests").insert({
    reference,
    full_name: validatedData.data.fullName,
    email: validatedData.data.email,
    phone: validatedData.data.phone,
    company: validatedData.data.company,
    service_required: validatedData.data.service,
    project_description: validatedData.data.description,
    budget: validatedData.data.budget,
    timeline: validatedData.data.timeline,
    additional_requirements: validatedData.data.requirements,
  });

  if (error) {
    console.error("Database error:", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  return { success: true, reference };

  // ... inside submitQuoteRequest after the database insert ...

  // Send emails in the background
  await Promise.all([
    sendCustomerAcknowledgment(validatedData.data.email, validatedData.data.fullName, reference, 'quote'),
    sendAdminNotification(validatedData.data.fullName, validatedData.data.email, reference, 'quote')
  ]);

  return { success: true, reference };
}
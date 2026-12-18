"use server";

import { getResendClient } from "@/lib/email";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  subject: z.string().min(2, "Subject is required"),
  message: z.string().min(10, "Message is too short"),
});

export async function sendContactMessage(formData: FormData) {
  const rawData = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  };

  const validatedData = contactSchema.safeParse(rawData);
  if (!validatedData.success) {
    return { success: false, error: "Please check your inputs and try again." };
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return { success: false, error: "Admin email not configured." };

  try {
    const resend = getResendClient();
    await resend.emails.send({
      from: 'Makwilliam Tech Solutions <onboarding@resend.dev>',
      to: adminEmail,
      subject: `New Contact Message: ${validatedData.data.subject}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #171717;">
          <h2 style="color: #000;">New Contact Form Submission</h2>
          <div style="background-color: #f4f4f4; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Name:</strong> ${validatedData.data.name}</p>
            <p><strong>Email:</strong> ${validatedData.data.email}</p>
            <p><strong>Subject:</strong> ${validatedData.data.subject}</p>
          </div>
          <p><strong>Message:</strong></p>
          <p style="white-space: pre-wrap; line-height: 1.6;">${validatedData.data.message}</p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Contact form error:", error);
    return { success: false, error: "Failed to send message. Please try again later." };
  }
}
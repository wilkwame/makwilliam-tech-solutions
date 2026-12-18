"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, MessageCircle, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/actions/contact";

export default function ContactPage() {
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (formData: FormData) => {
    setIsPending(true);
    setError("");

    const result = await sendContactMessage(formData);
    setIsPending(false);

    if (result.success) {
      setIsSubmitted(true);
    } else {
      setError(result.error || "Something went wrong.");
    }
  };

  return (
    <div className="section-brand">
      <div className="container-brand">
        <div className="grid md:grid-cols-2 gap-16">
          
          {/* Contact Info */}
          <div>
            <p className="eyebrow mb-3">Get in touch</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
              Let&apos;s talk about your next project.
            </h1>
            <p className="text-lg text-muted-foreground mb-10">
              Have a question or ready to start? Fill out the form or reach out directly through our contact channels.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-surface-muted p-3 rounded-xl"><Mail className="text-foreground" size={20} /></div>
                <div>
                  <h4 className="font-semibold">Email</h4>
                  <p className="text-sm text-muted-foreground mt-1">hello@makwilliamtech.com</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-surface-muted p-3 rounded-xl"><Phone className="text-foreground" size={20} /></div>
                <div>
                  <h4 className="font-semibold">Phone</h4>
                  <p className="text-sm text-muted-foreground mt-1">+233 XX XXX XXXX</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-surface-muted p-3 rounded-xl"><MessageCircle className="text-foreground" size={20} /></div>
                <div>
                  <h4 className="font-semibold">WhatsApp</h4>
                  <p className="text-sm text-muted-foreground mt-1">Available for quick chats</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-surface-muted p-3 rounded-xl"><MapPin className="text-foreground" size={20} /></div>
                <div>
                  <h4 className="font-semibold">Location</h4>
                  <p className="text-sm text-muted-foreground mt-1">Accra, Ghana</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="card-brand-flat bg-white">
            {isSubmitted ? (
              <div className="text-center py-12 animate-in fade-in zoom-in duration-500">
                <div className="h-16 w-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={32} className="text-brand-ink" />
                </div>
                <h3 className="text-2xl font-semibold mb-2">Message Sent!</h3>
                <p className="text-muted-foreground mb-8">
                  Thank you for reaching out. We will get back to you within 24 hours.
                </p>
                <Button onClick={() => setIsSubmitted(false)} variant="outline" className="rounded-full">
                  Send Another Message
                </Button>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-semibold mb-6">Send us a message</h3>
                
                {error && (
                  <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
                    {error}
                  </div>
                )}

                <form action={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Full Name *</label>
                      <Input name="name" placeholder="Mawuko Kwame" required className="bg-surface-muted/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email *</label>
                      <Input name="email" type="email" placeholder="name@example.com" required className="bg-surface-muted/50" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Subject *</label>
                    <Input name="subject" placeholder="How can we help?" required className="bg-surface-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message *</label>
                    <Textarea name="message" placeholder="Tell us a little about your project..." className="min-h-[150px] bg-surface-muted/50" required />
                  </div>
                  
                  <Button type="submit" disabled={isPending} className="w-full h-12 rounded-full mt-2">
                    {isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                    ) : (
                      "Send Message"
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-4">
                    We typically respond within 48 hours.
                  </p>
                </form>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
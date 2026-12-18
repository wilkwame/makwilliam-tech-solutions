"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitQuoteRequest } from "@/actions/quote";

export default function RequestQuotePage() {
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState("");
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    description: "",
    budget: "",
    timeline: "",
    requirements: "",
  });

  const updateForm = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!formData.fullName || !formData.email || !formData.service || formData.description.length < 10) {
      setError("Please fill in all required fields correctly.");
      return;
    }

    setIsPending(true);
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));

    const result = await submitQuoteRequest(data);
    setIsPending(false);

    if (result.success) {
      setRefNumber(result.reference!);
      setIsSubmitted(true);
    } else {
      setError(result.error || "Failed to submit.");
    }
  };

  if (isSubmitted) {
    return (
      <div className="section-brand bg-surface-muted min-h-[80vh] flex items-center justify-center">
        <div className="container-brand max-w-md">
          <div className="card-brand bg-white p-8 md:p-10 text-center shadow-xl border-border/50">
            <div className="h-16 w-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Check size={32} className="text-brand-ink" />
            </div>
            <h1 className="text-2xl font-semibold mb-2">Quote Request Received</h1>
            <p className="text-muted-foreground text-sm mb-8">
              Our team is reviewing your project details.
            </p>
            <div className="bg-surface-muted p-5 rounded-xl w-full mb-8 border border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Reference Number</p>
              <p className="font-mono text-xl font-bold tracking-widest text-brand-ink">{refNumber}</p>
            </div>
            <Button asChild className="w-full h-12 rounded-full">
              <Link href="/">Return to Homepage</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section-brand bg-surface-muted min-h-screen">
      <div className="container-brand max-w-4xl">
        
        <div className="mb-10">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft size={16} className="mr-2" /> Back to Home
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-2">Request a Quote</h1>
          <p className="text-muted-foreground">Tell us about your project requirements. We will review it and provide a tailored quotation.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="p-4 text-sm text-red-600 bg-red-50 rounded-xl border border-red-200">{error}</div>}

          {/* Section 1: Client Details */}
          <div className="card-brand bg-white p-6 md:p-8">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <span className="bg-brand-ink text-white h-6 w-6 rounded-full flex items-center justify-center text-xs">1</span>
              Your Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input value={formData.fullName} onChange={(e) => updateForm("fullName", e.target.value)} placeholder="John Doe" className="h-11 bg-surface-muted/50" required />
              </div>
              <div className="space-y-2">
                <Label>Email Address *</Label>
                <Input type="email" value={formData.email} onChange={(e) => updateForm("email", e.target.value)} placeholder="john@example.com" className="h-11 bg-surface-muted/50" required />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input value={formData.phone} onChange={(e) => updateForm("phone", e.target.value)} placeholder="+233..." className="h-11 bg-surface-muted/50" />
              </div>
              <div className="space-y-2">
                <Label>Company Name (Optional)</Label>
                <Input value={formData.company} onChange={(e) => updateForm("company", e.target.value)} placeholder="Acme Corp" className="h-11 bg-surface-muted/50" />
              </div>
            </div>
          </div>

          {/* Section 2: Project Details */}
          <div className="card-brand bg-white p-6 md:p-8">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <span className="bg-brand-ink text-white h-6 w-6 rounded-full flex items-center justify-center text-xs">2</span>
              Project Details
            </h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Service Required *</Label>
                <select 
                  value={formData.service} 
                  onChange={(e) => updateForm("service", e.target.value)}
                  className="flex h-11 w-full rounded-md border border-input bg-surface-muted/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime"
                  required
                >
                  <option value="">Select a service...</option>
                  <option value="web">Web Development</option>
                  <option value="mobile">Mobile App Development</option>
                  <option value="erp">ERP Consulting</option>
                  <option value="ai">AI & Automation</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Project Description *</Label>
                <Textarea 
                  value={formData.description} 
                  onChange={(e) => updateForm("description", e.target.value)} 
                  placeholder="Describe your goals, current challenges, and what you want to achieve..." 
                  className="min-h-[120px] resize-none bg-surface-muted/50" 
                  required 
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Estimated Budget</Label>
                  <select value={formData.budget} onChange={(e) => updateForm("budget", e.target.value)} className="flex h-11 w-full rounded-md border border-input bg-surface-muted/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime">
                    <option value="">Select range...</option>
                    <option value="under-5k">Under $5,000</option>
                    <option value="5k-10k">$5,000 - $10,000</option>
                    <option value="10k-20k">$10,000 - $20,000</option>
                    <option value="over-20k">Over $20,000</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Expected Timeline</Label>
                  <select value={formData.timeline} onChange={(e) => updateForm("timeline", e.target.value)} className="flex h-11 w-full rounded-md border border-input bg-surface-muted/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime">
                    <option value="">Select timeline...</option>
                    <option value="asap">ASAP</option>
                    <option value="1-month">Within 1 month</option>
                    <option value="3-months">1-3 months</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Additional Requirements</Label>
                <Textarea 
                  value={formData.requirements} 
                  onChange={(e) => updateForm("requirements", e.target.value)} 
                  placeholder="Any specific integrations or features needed..." 
                  className="min-h-[80px] resize-none bg-surface-muted/50" 
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="lg" disabled={isPending} className="w-full sm:w-auto h-12 px-10 rounded-full bg-brand-ink hover:bg-brand-ink-soft text-base shadow-lg shadow-brand-ink/20">
              {isPending ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...</>
              ) : (
                "Submit Quote Request"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
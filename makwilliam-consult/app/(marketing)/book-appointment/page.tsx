"use client";

import { useState } from "react";
import { Check, ChevronRight, ChevronLeft, Calendar as CalendarIcon, Clock, Loader2, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { submitAppointment } from "@/actions/appointment";
import { getAvailableTimes } from "@/actions/availability";
import { services } from "@/lib/data";

const appointmentTypes = [
  { id: "discovery", title: "Free Discovery Consultation", duration: "30 min" },
  { id: "project", title: "Project Discussion", duration: "45 min" },
  { id: "training", title: "Virtual Training", duration: "60 min" },
];

export default function BookAppointmentPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState("");
  const [error, setError] = useState("");
  
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [isLoadingTimes, setIsLoadingTimes] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);

  const [formData, setFormData] = useState({
    service: "",
    type: "",
    time: "",
    name: "",
    email: "",
    phone: "",
    additionalInfo: "",
  });

  const updateForm = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleDateSelect = async (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    updateForm("time", ""); // Reset time on date change
    
    if (!selectedDate) return;
    
    setIsLoadingTimes(true);
    const formattedDate = format(selectedDate, "yyyy-MM-dd");
    const times = await getAvailableTimes(formattedDate);
    setAvailableTimes(times);
    setIsLoadingTimes(false);
  };

  const nextStep = () => {
    if (currentStep === 3 && (!formData.name || !formData.email || !formData.phone)) {
      setError("Please fill in all required fields (Name, Email, Phone).");
      return;
    }
    setError("");
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const prevStep = () => {
    setError("");
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setIsPending(true);
    setError("");

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("phone", formData.phone);
    data.append("service", formData.service);
    data.append("type", formData.type);
    data.append("date", format(date!, "yyyy-MM-dd"));
    data.append("time", formData.time);
    data.append("additionalInfo", formData.additionalInfo);

    const result = await submitAppointment(data);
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
            <h1 className="text-2xl font-semibold mb-2">Request Received</h1>
            <p className="text-muted-foreground text-sm mb-8">
              Your booking request is <strong className="text-foreground">Pending</strong> approval.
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
      <div className="container-brand max-w-5xl">
        
        {/* Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-2">Book a Consultation</h1>
          <p className="text-muted-foreground">Select your service, preferred slot, and details. All times are in Africa/Accra (GMT).</p>
        </div>

        <div className="grid md:grid-cols-[1fr_340px] gap-8 items-start">
          
          {/* Left Column: Wizard Form */}
          <div className="space-y-6">
            
            {/* Stepper Header */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center gap-2">
                  <div className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                    currentStep === step ? "bg-brand-lime text-brand-ink" : 
                    currentStep > step ? "bg-brand-ink text-white" : "bg-white border border-border text-muted-foreground"
                  )}>
                    <span className={cn(
                      "h-5 w-5 rounded-full flex items-center justify-center text-xs",
                      currentStep === step ? "bg-brand-ink text-white" : "bg-surface-muted text-muted-foreground"
                    )}>
                      {currentStep > step ? <Check size={12} /> : step}
                    </span>
                    {step === 1 ? "Service" : step === 2 ? "Date & Time" : "Details"}
                  </div>
                  {step < 3 && <ChevronRight size={16} className="text-muted-foreground/50" />}
                </div>
              ))}
            </div>

            {error && <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-200">{error}</div>}

            {/* STEP 1: SERVICE & TYPE */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="card-brand bg-white">
                  <h2 className="text-lg font-semibold mb-4">1. Select a Service</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {services.map((s) => (
                      <div
                        key={s.slug}
                        onClick={() => updateForm("service", s.title)}
                        className={cn(
                          "p-4 rounded-xl border cursor-pointer transition-all duration-200",
                          formData.service === s.title ? "border-brand-lime bg-brand-lime-soft/20 ring-1 ring-brand-lime" : "border-border hover:border-brand-ink/30"
                        )}
                      >
                        <h3 className="font-semibold text-sm">{s.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{s.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card-brand bg-white">
                  <h2 className="text-lg font-semibold mb-4">2. Select Appointment Type</h2>
                  <div className="flex flex-col gap-3">
                    {appointmentTypes.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => updateForm("type", t.title)}
                        className={cn(
                          "p-4 rounded-xl border flex justify-between items-center cursor-pointer transition-all duration-200",
                          formData.type === t.title ? "border-brand-lime bg-brand-lime-soft/20 ring-1 ring-brand-lime" : "border-border hover:border-brand-ink/30"
                        )}
                      >
                        <span className="font-medium text-sm">{t.title}</span>
                        <span className="text-xs text-muted-foreground bg-surface-muted px-2 py-1 rounded-md flex items-center gap-1">
                          <Clock size={12}/> {t.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: DATE & TIME */}
            {currentStep === 2 && (
              <div className="card-brand bg-white animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-lg font-semibold mb-6">Select Date & Time</h2>
                <div className="grid sm:grid-cols-2 gap-8">
                  
                  {/* Calendar */}
                  <div>
                    <Label className="mb-3 block">Date</Label>
                    <div className="border border-border/60 rounded-2xl p-2 bg-white shadow-sm">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={handleDateSelect}
                        disabled={(date) => date < new Date() || date.getDay() === 0 || date.getDay() === 6}
                        initialFocus
                      />
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div>
                    <Label className="mb-3 block">Available Times</Label>
                    {isLoadingTimes ? (
                      <div className="flex items-center justify-center h-48 text-muted-foreground">
                        <Loader2 className="animate-spin mr-2" /> Checking availability...
                      </div>
                    ) : availableTimes.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-2">
                        {availableTimes.map((time) => (
                          <div
                            key={time}
                            onClick={() => updateForm("time", time)}
                            className={cn(
                              "p-3 text-center rounded-xl border text-sm font-medium cursor-pointer transition-all duration-200",
                              formData.time === time ? "bg-brand-ink text-white border-brand-ink shadow-md" : "border-border hover:border-brand-ink/30 bg-white"
                            )}
                          >
                            {time}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-48 text-sm text-muted-foreground text-center border border-dashed border-border rounded-xl bg-surface-muted/50">
                        {date ? "No slots available for this date." : "Please select a date."}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: DETAILS */}
            {currentStep === 3 && (
              <div className="card-brand bg-white animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-lg font-semibold mb-6">Your Details</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name *</Label>
                    <Input value={formData.name} onChange={(e) => updateForm("name", e.target.value)} placeholder="Kwame Mensah" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input type="email" value={formData.email} onChange={(e) => updateForm("email", e.target.value)} placeholder="kwame@company.com" className="h-11" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Phone / WhatsApp *</Label>
                    <Input value={formData.phone} onChange={(e) => updateForm("phone", e.target.value)} placeholder="+233..." className="h-11" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Brief Notes (Optional)</Label>
                    <Textarea 
                      value={formData.additionalInfo} 
                      onChange={(e) => updateForm("additionalInfo", e.target.value)} 
                      placeholder="Share what you would like to cover during the session..." 
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-2">
              <Button 
                variant="outline" 
                onClick={prevStep} 
                disabled={currentStep === 1} 
                className={cn("h-11 px-6 rounded-full bg-white", currentStep === 1 && "invisible")}
              >
                <ChevronLeft size={16} className="mr-2" /> Back
              </Button>
              
              {currentStep < 3 ? (
                <Button 
                  onClick={nextStep} 
                  disabled={(currentStep === 1 && (!formData.service || !formData.type)) || (currentStep === 2 && !formData.time)}
                  className="h-11 px-8 rounded-full"
                >
                  Continue <ChevronRight size={16} className="ml-2" />
                </Button>
              ) : (
                <Button variant="primary" onClick={handleSubmit} disabled={isPending} className="h-11 px-8 rounded-full bg-brand-ink hover:bg-brand-ink-soft">
                  {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {isPending ? "Submitting..." : "Submit Request"}
                </Button>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Summary */}
          <div className="hidden md:block sticky top-24">
            <div className="card-brand bg-white/70 backdrop-blur-xl border-border/60 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Booking Summary</h3>
                <span className="pill bg-brand-lime-soft border-brand-lime text-brand-ink font-bold">Pending</span>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="mt-0.5 bg-surface-muted p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0">
                    <Sparkles size={14} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Service</p>
                    <p className="font-medium text-foreground">{formData.service || "Not selected"}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="mt-0.5 bg-surface-muted p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0">
                    <Clock size={14} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Consultation Type</p>
                    <p className="font-medium text-foreground">{formData.type || "Not selected"}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="mt-0.5 bg-surface-muted p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0">
                    <CalendarIcon size={14} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Date & Time</p>
                    <p className="font-medium text-foreground">
                      {date ? format(date, "EEE, MMM d, yyyy") : "No date selected"}
                      {formData.time && ` - ${formData.time}`}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-border/60">
                <p className="text-xs text-muted-foreground leading-relaxed bg-surface-muted/50 p-3 rounded-lg border border-border/50">
                  Requests are reviewed by Mawuko. Confirmation is sent via email once your preferred slot is approved.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
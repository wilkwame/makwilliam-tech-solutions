"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, Clock, Calendar, User, Mail, Phone, Loader2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateAppointmentStatus } from "@/actions/admin";

export default function AppointmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [appointment, setAppointment] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApproving, setIsApproving] = useState(false);
  const [error, setError] = useState("");

  // Fetch appointment data on the client side
  useEffect(() => {
    const fetchAppointment = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .eq("id", params.id)
        .single();
        
      if (error) {
        console.error(error);
      } else {
        setAppointment(data);
      }
      setIsLoading(false);
    };
    fetchAppointment();
  }, [params.id]);

  // Handle the Google Meet integration
  const handleApprove = async () => {
    setIsApproving(true);
    setError("");
    
    try {
      const response = await fetch('/api/appointments/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId: appointment.id }),
      });

      const data = await response.json();

      if (data.success) {
        // Refresh data locally to show the Meet link
        setAppointment((prev: any) => ({
          ...prev,
          status: 'Confirmed',
          meet_link: data.meetLink
        }));
        router.refresh();
      } else {
        setError(data.error || "Failed to create meeting.");
      }
    } catch (err) {
      setError("An unexpected error occurred while connecting to Google Calendar.");
    } finally {
      setIsApproving(false);
    }
  };

  if (isLoading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-brand-ink" size={32} /></div>;
  if (!appointment) return <div className="p-20 text-center text-red-500">Appointment not found.</div>;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/admin/appointments" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Appointment Details</h1>
          <p className="text-sm text-muted-foreground font-mono">{appointment.reference}</p>
        </div>
      </div>

      {error && <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">{error}</div>}

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        
        {/* Left Side: Details */}
        <div className="space-y-6">
          <div className="card-brand bg-white">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Client Information</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <User size={16} className="text-muted-foreground" />
                <span className="font-medium">{appointment.full_name}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail size={16} className="text-muted-foreground" />
                <a href={`mailto:${appointment.email}`} className="text-brand-ink hover:underline">{appointment.email}</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-muted-foreground" />
                <span>{appointment.phone || "Not provided"}</span>
              </div>
            </div>
          </div>

          <div className="card-brand bg-white">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Booking Details</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Service</p>
                <p className="font-medium text-sm">{appointment.service}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Type</p>
                <p className="font-medium text-sm">{appointment.appointment_type}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Date</p>
                <p className="font-medium text-sm flex items-center gap-2"><Calendar size={14} /> {appointment.appointment_date}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Time</p>
                <p className="font-medium text-sm flex items-center gap-2"><Clock size={14} /> {appointment.appointment_time}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Actions */}
        <div className="space-y-6">
          <div className="card-brand bg-white">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Status & Actions</h2>
            
            <div className="mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Current Status</p>
              <span className={`pill ${
                appointment.status === 'Pending' ? 'bg-yellow-100 border-yellow-200 text-yellow-800' : 
                appointment.status === 'Confirmed' ? 'bg-brand-lime-soft/50 border-brand-lime text-brand-ink' : 
                appointment.status === 'Cancelled' ? 'bg-red-100 border-red-200 text-red-800' :
                'bg-surface-muted text-muted-foreground'
              }`}>
                {appointment.status}
              </span>
            </div>

            {/* Show Meet Link if exists */}
            {appointment.meet_link && (
              <div className="mb-6 p-4 bg-brand-lime-soft/20 border border-brand-lime/50 rounded-xl">
                <p className="text-xs font-bold text-brand-ink uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Video size={14} /> Google Meet Link
                </p>
                <a href={appointment.meet_link} target="_blank" rel="noreferrer" className="text-sm text-brand-ink font-medium hover:underline break-all">
                  {appointment.meet_link}
                </a>
              </div>
            )}

            <div className="space-y-3">
              {/* Approve Action (Calls Google API) */}
              {appointment.status === 'Confirmed' ? (
                <div className="w-full flex items-center h-11 px-4 rounded-full bg-brand-lime text-brand-ink font-medium text-sm border border-brand-lime shadow-sm cursor-default">
                  <CheckCircle2 size={16} className="mr-2" /> Confirmed
                </div>
              ) : (
                <Button 
                  onClick={handleApprove} 
                  disabled={isApproving} 
                  variant="outline" 
                  className="w-full justify-start h-11 px-4 hover:border-brand-ink/30 bg-white hover:bg-surface-muted"
                >
                  {isApproving ? (
                    <><Loader2 size={16} className="mr-2 animate-spin" /> Creating Meet Link...</>
                  ) : (
                    <><CheckCircle2 size={16} className="mr-2 text-green-600" /> Approve & Generate Meet Link</>
                  )}
                </Button>
              )}

              {/* Complete Action (Uses Server Action) */}
              {appointment.status === 'Completed' ? (
                <div className="w-full flex items-center h-11 px-4 rounded-full bg-brand-lime text-brand-ink font-medium text-sm border border-brand-lime shadow-sm cursor-default">
                  <CheckCircle2 size={16} className="mr-2" /> Completed
                </div>
              ) : (
                <form action={updateAppointmentStatus}>
                  <input type="hidden" name="id" value={appointment.id} />
                  <input type="hidden" name="status" value="Completed" />
                  <Button type="submit" variant="outline" className="w-full justify-start h-11 px-4 bg-white hover:bg-surface-muted">
                    <CheckCircle2 size={16} className="mr-2 text-green-600" /> Mark as Completed
                  </Button>
                </form>
              )}

              {/* Cancel Action (Uses Server Action) */}
              {appointment.status === 'Cancelled' ? (
                <div className="w-full flex items-center h-11 px-4 rounded-full bg-red-100 text-red-800 font-medium text-sm border border-red-200 shadow-sm cursor-default">
                  <XCircle size={16} className="mr-2" /> Cancelled
                </div>
              ) : (
                <form action={updateAppointmentStatus}>
                  <input type="hidden" name="id" value={appointment.id} />
                  <input type="hidden" name="status" value="Cancelled" />
                  <Button type="submit" variant="outline" className="w-full justify-start h-11 px-4 bg-white text-red-600 hover:text-red-700 hover:bg-red-50">
                    <XCircle size={16} className="mr-2" /> Cancel Appointment
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

export default async function AdminAppointmentsPage() {
  const supabase = await createClient();

  // Fetch all appointments
  const { data: appointments } = await supabase
    .from("appointments")
    .select("*")
    .order("appointment_date", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage booking requests and client schedules.</p>
        </div>
      </div>

      <div className="card-brand bg-white p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Ref</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Service / Type</th>
                <th className="px-6 py-4 font-medium">Date & Time</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {appointments?.map((apt) => (
                <tr key={apt.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{apt.reference}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{apt.full_name}</div>
                    <div className="text-xs text-muted-foreground">{apt.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{apt.service}</div>
                    <div className="text-xs text-muted-foreground">{apt.appointment_type}</div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    <div className="font-medium text-foreground">{apt.appointment_date}</div>
                    <div className="text-xs">{apt.appointment_time}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`pill ${
                      apt.status === 'Pending' ? 'bg-yellow-100 border-yellow-200 text-yellow-800' : 
                      apt.status === 'Confirmed' ? 'bg-brand-lime-soft/50 border-brand-lime text-brand-ink' : 
                      apt.status === 'Cancelled' ? 'bg-red-100 border-red-200 text-red-800' :
                      'bg-surface-muted text-muted-foreground'
                    }`}>
                      {apt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {/* We'll link this to a detail page in the next step */}
                    <Link href={`/admin/appointments/${apt.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:underline">
                      Manage <ArrowRight size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
              
              {appointments?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <CalendarDays className="mx-auto h-8 w-8 mb-3 text-border" />
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
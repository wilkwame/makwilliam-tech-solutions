import { createClient } from "@/lib/supabase/server";
import { FileText, CalendarDays, Clock } from "lucide-react";
import Link from "next/link";
import { OverviewCharts } from "@/components/admin/overview-charts";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  // 1. Fetch all data in parallel (Removed new Date() from the query)
  const [
    { count: quotesCount },
    { count: appointmentsCount },
    { data: recentQuotes },
    { data: allAppointments }
  ] = await Promise.all([
    supabase.from("quote_requests").select("*", { count: "exact", head: true }),
    supabase.from("appointments").select("*", { count: "exact", head: true }),
    supabase.from("quote_requests").select("*").order("created_at", { ascending: false }).limit(5),
    // Fetch ALL appointments to calculate BOTH charts safely
    supabase.from("appointments").select("status, appointment_date")
  ]);

  // 2. Process data for Weekly Bar Chart & Status Donut Chart
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const chartData = days.map(day => ({ name: day, bookings: 0 }));
  
  const statusCounts: Record<string, number> = { Pending: 0, Confirmed: 0, Completed: 0, Cancelled: 0, Rejected: 0 };

  // Calculate the date 7 days ago safely in JS
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  allAppointments?.forEach(apt => {
    const appointmentDate = new Date(apt.appointment_date);

    // Weekly Chart Logic (Only count appointments from the last 7 days)
    if (appointmentDate >= sevenDaysAgo) {
      const dayName = days[appointmentDate.getDay()];
      const dayData = chartData.find(d => d.name === dayName);
      if (dayData) dayData.bookings += 1;
    }

    // Donut Chart Logic (Count all statuses)
    if (statusCounts.hasOwnProperty(apt.status)) {
      statusCounts[apt.status] += 1;
    } else {
      statusCounts[apt.status] = 1; // Catch any custom statuses
    }
  });

  // Reorder weekly data to start from Monday
  const reorderedChartData = [...chartData.slice(1), chartData[0]];

  // Format status data for Recharts, filtering out 0s to keep the chart clean
  const statusData = [
    { name: 'Confirmed', value: statusCounts.Confirmed, color: '#C7F33C' }, // Lime
    { name: 'Pending', value: statusCounts.Pending, color: '#EAB308' },     // Yellow
    { name: 'Completed', value: statusCounts.Completed, color: '#171717' }, // Black
    { name: 'Cancelled', value: statusCounts.Cancelled + statusCounts.Rejected, color: '#EF4444' }, // Red
  ].filter(stat => stat.value > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Here is what is happening with Makwilliam Tech Solutions today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card-brand bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-brand-lime/20 flex items-center justify-center">
              <FileText className="text-brand-ink" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Quotes</p>
              <h3 className="text-2xl font-bold">{quotesCount || 0}</h3>
            </div>
          </div>
        </div>

        <div className="card-brand bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-surface-muted flex items-center justify-center">
              <CalendarDays className="text-foreground" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Appointments</p>
              <h3 className="text-2xl font-bold">{appointmentsCount || 0}</h3>
            </div>
          </div>
        </div>

        <div className="card-brand bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-surface-muted flex items-center justify-center">
              <Clock className="text-foreground" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Pending Action</p>
              <h3 className="text-2xl font-bold">{statusCounts.Pending}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Charts Component */}
      <OverviewCharts weeklyData={reorderedChartData} statusData={statusData} />

      {/* Recent Quotes Table */}
      <div className="card-brand bg-white p-0 overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Quote Requests</h2>
          <Link href="/admin/quotes" className="text-sm text-brand-ink font-medium hover:underline">View all</Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Reference</th>
                <th className="px-6 py-3 font-medium">Client</th>
                <th className="px-6 py-3 font-medium">Service</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentQuotes?.map((quote) => (
                <tr key={quote.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{quote.reference}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{quote.full_name}</div>
                    <div className="text-xs text-muted-foreground">{quote.email}</div>
                  </td>
                  <td className="px-6 py-4 capitalize">{quote.service_required}</td>
                  <td className="px-6 py-4">
                    <span className="pill bg-brand-lime-soft/50 border-brand-lime text-brand-ink">
                      {quote.status}
                    </span>
                  </td>
                </tr>
              ))}
              
              {recentQuotes?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    No quote requests yet.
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
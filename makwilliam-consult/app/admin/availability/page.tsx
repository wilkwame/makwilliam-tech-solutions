import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateAvailability } from "@/actions/availability";

const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function AdminAvailabilityPage() {
  const supabase = await createClient();
  const { data: availability } = await supabase.from("availability").select("*");
  
  // Create a dictionary for easy access
  const schedule = availability?.reduce((acc, curr) => {
    acc[curr.day_of_week] = curr;
    return acc;
  }, {} as Record<number, any>) || {};

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Availability & Working Hours</h1>
        <p className="text-sm text-muted-foreground mt-1">Set your weekly schedule. The booking page will automatically generate slots based on this.</p>
      </div>

      <div className="card-brand bg-white">
        <form action={updateAvailability} className="space-y-6">
          <div className="space-y-4">
            {daysOfWeek.map((day, index) => {
              const dayData = schedule[index] || { start_time: "09:00", end_time: "17:00", is_active: false };
              // Format times for HTML time input (HH:mm)
              const startTime = dayData.start_time.substring(0, 5);
              const endTime = dayData.end_time.substring(0, 5);

              return (
                <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-border/50 bg-surface-muted/50">
                  <div className="w-32 flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      name={`is_active_${index}`} 
                      defaultChecked={dayData.is_active} 
                      className="h-4 w-4 rounded border-gray-300 text-brand-ink focus:ring-brand-ink" 
                    />
                    <span className="font-medium text-sm">{day}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-1 w-full">
                    <Input type="time" name={`start_time_${index}`} defaultValue={startTime} className="w-full sm:w-32 bg-white" />
                    <span className="text-muted-foreground text-sm">to</span>
                    <Input type="time" name={`end_time_${index}`} defaultValue={endTime} className="w-full sm:w-32 bg-white" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <Button type="submit" variant="primary" size="lg" className="px-8 rounded-full">Save Schedule</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
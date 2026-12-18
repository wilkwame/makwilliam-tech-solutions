"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateAvailability(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Loop through all 7 days to update settings
  for (let day = 0; day <= 6; day++) {
    const isActive = formData.get(`is_active_${day}`) === "on";
    const startTime = formData.get(`start_time_${day}`) as string;
    const endTime = formData.get(`end_time_${day}`) as string;

    const { error } = await supabase.from("availability").upsert({
      day_of_week: day,
      start_time: startTime,
      end_time: endTime,
      is_active: isActive,
    }, { onConflict: 'day_of_week' });

    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin/availability");
  revalidatePath("/book-appointment");
}

export async function getAvailableTimes(dateString: string) {
  const supabase = await createClient();
  
  // 1. Get the day of the week for the selected date
  const date = new Date(dateString);
  // Adjust so it uses local timezone mapping correctly
  const dayOfWeek = date.getUTCDay(); 

  // 2. Fetch availability for that day
  const { data: availability } = await supabase
    .from("availability")
    .select("*")
    .eq("day_of_week", dayOfWeek)
    .eq("is_active", true)
    .single();

  if (!availability) return [];

  // 3. Fetch existing bookings for that date to prevent double booking
  const { data: bookings } = await supabase
    .from("appointments")
    .select("appointment_time")
    .eq("appointment_date", dateString)
    .neq("status", "Cancelled");

  const bookedTimes = bookings?.map(b => b.appointment_time) || [];

  // 4. Generate 30-minute slots
  const slots: string[] = [];
  const [startH, startM] = availability.start_time.split(':');
  const [endH, endM] = availability.end_time.split(':');
  
  let current = new Date();
  current.setHours(parseInt(startH), parseInt(startM), 0, 0);
  
  const end = new Date();
  end.setHours(parseInt(endH), parseInt(endM), 0, 0);

  while (current < end) {
    // Format to hh:mm AM/PM
    const timeString = current.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    // Only add if not already booked
    if (!bookedTimes.includes(timeString)) {
      slots.push(timeString);
    }
    current = new Date(current.getTime() + 30 * 60000);
  }

  return slots;
}
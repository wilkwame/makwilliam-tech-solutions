import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import { createClient } from '@/lib/supabase/server';
import { sendAppointmentConfirmedEmail } from '@/lib/email';

export async function POST(request: Request) {
  // 1. Get the appointment ID from the frontend request
  const { appointmentId } = await request.json();
  const supabase = await createClient();

  // 2. Initialize OAuth2 client INSIDE the request
  // We use .trim() to remove any hidden spaces that might break authentication
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim() || 'https://developers.google.com/oauthplayground';
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();

  // 3. Safety check: Verify credentials exist before calling Google
  if (!clientId || !clientSecret || !refreshToken) {
    console.error("Missing Google OAuth credentials in .env.local");
    return NextResponse.json(
      { error: "Server configuration error: Google credentials are missing." }, 
      { status: 500 }
    );
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  
  // 4. Set the credentials. This is where the previous error was happening.
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  
  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  try {
    // 5. Fetch Appointment Data
    const { data: appointment, error: fetchError } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointmentId)
      .single();

    if (fetchError || !appointment) {
      return NextResponse.json({ error: 'Appointment not found in database' }, { status: 404 });
    }

    // 6. Format Date and Time for Google Calendar
    const dateStr = appointment.appointment_date; // e.g., "2026-12-31"
    const timeStr = appointment.appointment_time; // e.g., "10:00:00" or "10:00 AM"
    
    // Clean up the time string if it has AM/PM
    let cleanTime = timeStr;
    if (timeStr.includes('AM') || timeStr.includes('PM')) {
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':');
      if (hours === '12') hours = '00';
      if (modifier === 'PM') hours = (parseInt(hours, 10) + 12).toString();
      cleanTime = `${hours.padStart(2, '0')}:${minutes}:00`;
    }

    const startDateTime = new Date(`${dateStr}T${cleanTime}`);
    const endDateTime = new Date(startDateTime.getTime() + 30 * 60 * 1000); // 30 mins later

    // 7. Create the Google Calendar Event with a Meet Link
    const event = {
      summary: `Makwilliam Consult: ${appointment.service}`,
      description: `Client: ${appointment.full_name}\nPhone: ${appointment.phone}\nNotes: ${appointment.reason || 'None'}`,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'Africa/Accra',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'Africa/Accra',
      },
      attendees: [{ email: appointment.email }],
      conferenceData: {
        createRequest: {
          requestId: `meet-${appointment.id}-${Date.now()}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
      conferenceDataVersion: 1,
    });

    const meetLink = response.data.hangoutLink;
    const eventId = response.data.id;

    if (!meetLink) throw new Error('Failed to generate Meet link from Google');

    // 8. Save the Meet Link back to Supabase
    await supabase
      .from('appointments')
      .update({
        status: 'Confirmed',
        meet_link: meetLink,
        calendar_event_id: eventId,
      })
      .eq('id', appointmentId);

    // 9. Send the confirmation email with the .ics file
    await sendAppointmentConfirmedEmail(appointment, meetLink);

    return NextResponse.json({ success: true, meetLink });

  } catch (error: any) {
    console.error('Google Calendar API Error:', error.message);
    // Return the exact Google error message to the frontend for easier debugging
    return NextResponse.json(
      { error: error.message || 'Failed to create calendar event' }, 
      { status: 500 }
    );
  }
}
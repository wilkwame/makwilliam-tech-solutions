export async function generateICS(appointment: any, meetLink: string): Promise<string> {
  const startTime = new Date(`${appointment.appointment_date} ${appointment.appointment_time}`);
  const endTime = new Date(startTime.getTime() + 30 * 60 * 1000);

  const toICSDate = (date: Date): string => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      'T' +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      'Z'
    );
  };

  const dtStart = toICSDate(startTime);
  const dtEnd = toICSDate(endTime);
  const dtStamp = toICSDate(new Date());

  const escape = (text: string) =>
    (text || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Makwilliam Tech Solutions//Consultation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${appointment.id || Date.now()}@makwilliamtech.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escape(`Makwilliam Tech Solutions: ${appointment.service}`)}`,
    `DESCRIPTION:${escape(`Join your consultation here: ${meetLink}`)}`,
    `LOCATION:${escape(meetLink)}`,
    'STATUS:CONFIRMED',
    `ORGANIZER;CN=Makwilliam Tech Solutions:mailto:hello@makwilliamtech.com`,
    `ATTENDEE;CN=${escape(appointment.full_name)};RSVP=TRUE:mailto:${appointment.email}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return ics;
}
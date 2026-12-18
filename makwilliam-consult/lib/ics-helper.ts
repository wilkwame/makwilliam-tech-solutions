import { createEvent } from 'ics';

export async function generateICS(appointment: any, meetLink: string): Promise<string> {
  const startTime = new Date(`${appointment.appointment_date} ${appointment.appointment_time}`);
  const endTime = new Date(startTime.getTime() + 30 * 60 * 1000);

  const start: [number, number, number, number, number] = [
    startTime.getFullYear(),
    startTime.getMonth() + 1,
    startTime.getDate(),
    startTime.getHours(),
    startTime.getMinutes(),
  ];

  const end: [number, number, number, number, number] = [
    endTime.getFullYear(),
    endTime.getMonth() + 1,
    endTime.getDate(),
    endTime.getHours(),
    endTime.getMinutes(),
  ];

  const event = {
    start,
    end,
    title: `Makwilliam Tech Solutions: ${appointment.service}`,
    description: `Join your consultation here: ${meetLink}`,
    location: meetLink,
    status: 'CONFIRMED' as const,
    organizer: { name: 'Makwilliam Tech Solutions', email: 'hello@makwilliamtech.com' },
    attendees: [
      { name: appointment.full_name, email: appointment.email, rsvp: true },
    ],
  };

  return new Promise<string>((resolve, reject) => {
    createEvent(event, (error: Error | undefined, value: string) => {
      if (error) reject(error);
      else resolve(value);
    });
  });
}
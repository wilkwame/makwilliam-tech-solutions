import { createEvent } from 'ics';

export async function generateICS(appointment: any, meetLink: string) {
  const startTime = new Date(`${appointment.appointment_date} ${appointment.appointment_time}`);
  const endTime = new Date(startTime.getTime() + 30 * 60 * 1000);

  const event = {
    start: [startTime.getFullYear(), startTime.getMonth() + 1, startTime.getDate(), startTime.getHours(), startTime.getMinutes()],
    end: [endTime.getFullYear(), endTime.getMonth() + 1, endTime.getDate(), endTime.getHours(), endTime.getMinutes()],
    title: `Makwilliam Consult: ${appointment.service}`,
    description: `Join your consultation here: ${meetLink}`,
    location: meetLink,
    status: 'CONFIRMED',
    organizer: { name: 'Makwilliam Consult', email: 'hello@makwilliamtech.com' },
    attendees: [
      { name: appointment.full_name, email: appointment.email, rsvp: true },
    ],
  };

  return new Promise<string>((resolve, reject) => {
    createEvent(event, (error, value) => {
      if (error) reject(error);
      resolve(value);
    });
  });
}
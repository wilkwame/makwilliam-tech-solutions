import { Resend } from 'resend';

const FROM_EMAIL = 'Makwilliam Tech Solutions <onboarding@resend.dev>';

// Lazy initialization: only create the client when actually sending an email
let resendClient: Resend | null = null;

function getResendClient(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not set in environment variables');
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

// Helper to wrap emails in your brand design
const emailWrapper = (content: string) => `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8f9fa; padding: 40px 20px; color: #171717;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #eaeaea; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.04);">
      <div style="background-color: #000000; padding: 24px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.5px;">Makwilliam Tech Solutions</h1>
      </div>
      <div style="padding: 40px 32px;">
        ${content}
      </div>
      <div style="background-color: #f4f4f4; padding: 24px; text-align: center; font-size: 12px; color: #777777; border-top: 1px solid #eaeaea;">
        &copy; ${new Date().getFullYear()} Makwilliam Tech Solutions. All rights reserved.<br/>
        Technology that moves your business forward.
      </div>
    </div>
  </div>
`;

export async function sendCustomerAcknowledgment(email: string, name: string, reference: string, type: 'appointment' | 'quote') {
  const isQuote = type === 'quote';
  const title = isQuote ? "Quote Request Received" : "Appointment Request Received";
  const actionText = isQuote 
    ? "Our team is reviewing your project details and will get back to you with a tailored quotation shortly." 
    : "Your booking request is currently <strong>Pending</strong> approval. You will receive another email once the administrator confirms it.";

  try {
    const resend = getResendClient();
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `${title} - ${reference}`,
      html: emailWrapper(`
        <h2 style="font-size: 20px; font-weight: 600; margin-top: 0; margin-bottom: 16px;">Hi ${name},</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #4b5563;">${actionText}</p>
        <div style="background-color: #f4f4f4; border-radius: 12px; padding: 20px; margin: 24px 0; text-align: center; border: 1px solid #eaeaea;">
          <p style="margin: 0; font-size: 12px; color: #777777; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Reference Number</p>
          <p style="margin: 8px 0 0 0; font-size: 24px; font-weight: 700; font-family: monospace;">${reference}</p>
        </div>
        <p style="font-size: 16px; line-height: 1.6; color: #4b5563;">If you have any urgent questions, simply reply to this email.</p>
      `)
    });
  } catch (error) {
    console.error("Failed to send customer email:", error);
  }
}

export async function sendAdminNotification(name: string, email: string, reference: string, type: 'appointment' | 'quote') {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const isQuote = type === 'quote';
  const title = isQuote ? "New Quote Request" : "New Appointment Booking";

  try {
    const resend = getResendClient();
    await resend.emails.send({
      from: FROM_EMAIL,
      to: adminEmail,
      subject: `${title} - ${reference}`,
      html: emailWrapper(`
        <h2 style="font-size: 20px; font-weight: 600; margin-top: 0; margin-bottom: 16px;">New ${isQuote ? 'Quote Request' : 'Appointment'}</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #4b5563;"><strong>${name}</strong> has submitted a new request.</p>
        <div style="background-color: #f4f4f4; border-radius: 12px; padding: 20px; margin: 24px 0; border: 1px solid #eaeaea;">
          <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Ref:</strong> ${reference}</p>
          <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Name:</strong> ${name}</p>
          <p style="margin: 0; font-size: 14px;"><strong>Email:</strong> ${email}</p>
        </div>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/${isQuote ? 'quotes' : 'appointments'}" style="display: inline-block; background-color: #c7f33c; color: #000000; text-decoration: none; padding: 12px 24px; border-radius: 9999px; font-weight: 600; font-size: 14px; margin-top: 8px;">
          View in Dashboard
        </a>
      `)
    });
  } catch (error) {
    console.error("Failed to send admin email:", error);
  }
}

export async function sendStatusUpdateEmail(email: string, name: string, reference: string, status: string, type: 'appointment' | 'quote') {
  const isQuote = type === 'quote';
  const title = isQuote ? "Quote Status Updated" : "Appointment Status Updated";
  const formattedStatus = status.replace(/_/g, ' ');

  try {
    const resend = getResendClient();
    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `${title} - ${reference}`,
      html: emailWrapper(`
        <h2 style="font-size: 20px; font-weight: 600; margin-top: 0; margin-bottom: 16px;">Hi ${name},</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #4b5563;">The status of your ${isQuote ? 'quote request' : 'appointment'} has been updated.</p>
        <div style="background-color: #f4f4f4; border-radius: 12px; padding: 20px; margin: 24px 0; text-align: center; border: 1px solid #eaeaea;">
          <p style="margin: 0; font-size: 12px; color: #777777; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Current Status</p>
          <p style="margin: 8px 0 0 0; font-size: 20px; font-weight: 700; color: #000000;">${formattedStatus}</p>
          <p style="margin: 12px 0 0 0; font-size: 14px; color: #777777;">Ref: ${reference}</p>
        </div>
        <p style="font-size: 16px; line-height: 1.6; color: #4b5563;">If you have any questions or need to provide additional information, simply reply to this email.</p>
      `)
    });

    if (response.error) {
      console.error("🚨 RESEND API ERROR:", response.error);
    } else {
      console.log("✅ Status update email sent:", response.data);
    }
  } catch (error) {
    console.error("Failed to send status update email:", error);
  }
}

export async function sendAppointmentConfirmedEmail(appointment: any, meetLink: string) {
  const formatDate = (dateStr: string) => dateStr.replace(/-/g, '');
  const formatTime = (timeStr: string) => {
    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') hours = '00';
    if (modifier === 'PM') hours = (parseInt(hours, 10) + 12).toString();
    return `${hours.padStart(2, '0')}${minutes}00`;
  };

  const dateStr = formatDate(appointment.appointment_date);
  const startTime = formatTime(appointment.appointment_time);
  const endTime = "235959";

  const icsString = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Makwilliam Tech Solutions//EN
BEGIN:VEVENT
UID:${appointment.id}@makwilliamtech.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${dateStr}T${startTime}
DTEND:${dateStr}T${endTime}
SUMMARY:Makwilliam Tech Solutions: ${appointment.service} Consultation
DESCRIPTION:Join your Google Meet session here: ${meetLink}
LOCATION:${meetLink}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

  try {
    const resend = getResendClient();
    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: appointment.email,
      subject: `Confirmed: Your ${appointment.service} Consultation with Makwilliam`,
      html: emailWrapper(`
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; background-color: #c7f33c; border-radius: 50%; width: 64px; height: 64px; line-height: 64px; text-align: center; font-size: 32px; color: #000000; font-weight: bold;">
            ✓
          </div>
        </div>
        <h2 style="font-size: 24px; font-weight: 700; text-align: center; margin-top: 0; margin-bottom: 8px; color: #000000;">You're All Set!</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #4b5563; text-align: center; margin-bottom: 32px;">
          Hi ${appointment.full_name}, your consultation with Makwilliam is officially confirmed. We are looking forward to discussing your project.
        </p>
        <div style="background-color: #f9f9f9; border-radius: 16px; padding: 24px; margin: 24px 0; border: 1px solid #eaeaea;">
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 16px;">
            <tr>
              <td width="50%" valign="top">
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #777777; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Date</p>
                <p style="margin: 0; font-size: 15px; font-weight: 600; color: #000000;">${appointment.appointment_date}</p>
              </td>
              <td width="50%" valign="top">
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #777777; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Time</p>
                <p style="margin: 0; font-size: 15px; font-weight: 600; color: #000000;">${appointment.appointment_time} (GMT)</p>
              </td>
            </tr>
          </table>
          <div style="height: 1px; background-color: #eaeaea; margin-bottom: 16px;"></div>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="50%" valign="top">
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #777777; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Service</p>
                <p style="margin: 0; font-size: 15px; font-weight: 600; color: #000000;">${appointment.service}</p>
              </td>
              <td width="50%" valign="top">
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #777777; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Consultant</p>
                <p style="margin: 0; font-size: 15px; font-weight: 600; color: #000000;">Mawuko</p>
              </td>
            </tr>
          </table>
        </div>
        <div style="text-align: center; margin: 40px 0;">
          <a href="${meetLink}" style="display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 9999px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
            Join Google Meet
          </a>
          <p style="margin: 16px 0 0 0; font-size: 12px; color: #777777;">
            Or copy this link: <a href="${meetLink}" style="color: #000000; text-decoration: underline;">${meetLink}</a>
          </p>
        </div>
        <div style="height: 1px; background-color: #eaeaea; margin: 32px 0;"></div>
        <p style="font-size: 14px; line-height: 1.6; color: #777777; text-align: center;">
          📎 A calendar invitation (.ics file) is attached to this email.<br/> 
          Click it to seamlessly add this meeting to your Google, Apple, or Outlook calendar.
        </p>
      `),
      attachments: [
        {
          filename: 'makwilliam-consultation.ics',
          content: Buffer.from(icsString).toString('base64'),
          contentType: 'text/calendar',
        },
      ],
    });
    
    if (response.error) console.error("Resend Error:", response.error);
  } catch (error) {
    console.error("Failed to send confirmation email:", error);
  }
}
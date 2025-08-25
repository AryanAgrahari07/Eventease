import nodemailer from 'nodemailer';

// Initialize SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.OTP_EMAIL?.trim(),
    pass: process.env.OTP_PASSWORD?.replace(/['"]*/g, '').trim()
  },
  tls: {
    rejectUnauthorized: false,
    minVersion: 'TLSv1.2',
  },
});

// Email sender address
const FROM_EMAIL = process.env.OTP_EMAIL || 'noreply@eventease.com';

/**
 * Send an event confirmation email to an attendee
 */
export async function sendEventConfirmationEmail({
  to,
  eventTitle,
  eventDate,
  eventLocation,
  attendeeName,
}: {
  to: string;
  eventTitle: string;
  eventDate: Date;
  eventLocation: string;
  attendeeName: string;
}) {
  try {
    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Confirmation: You're attending ${eventTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #4F46E5;">Your RSVP is Confirmed!</h1>
          <p>Hi ${attendeeName},</p>
          <p>Thank you for RSVPing to <strong>${eventTitle}</strong>. We're looking forward to seeing you there!</p>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #333;">Event Details</h2>
            <p><strong>Date & Time:</strong> ${formattedDate}</p>
            <p><strong>Location:</strong> ${eventLocation}</p>
          </div>
          
          <p>If you need to change your RSVP status, please visit the event page on EventEase.</p>
          <p>See you soon!</p>
          <p>The EventEase Team</p>
        </div>
      `,
    });


    return true;
  } catch (error) {
    console.error('Failed to send event confirmation email:', error);
    return false;
  }
}

/**
 * Send an event reminder email to attendees
 */
export async function sendEventReminderEmail({
  to,
  eventTitle,
  eventDate,
  eventLocation,
  attendeeName,
  eventId,
  eventSlug,
}: {
  to: string;
  eventTitle: string;
  eventDate: Date;
  eventLocation: string;
  attendeeName: string;
  eventId: string;
  eventSlug: string;
}) {
  try {
    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const eventUrl = `${process.env.BETTER_AUTH_URL}/event/${eventSlug}`;

    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Reminder: ${eventTitle} is tomorrow!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #4F46E5;">Event Reminder</h1>
          <p>Hi ${attendeeName},</p>
          <p>This is a friendly reminder that <strong>${eventTitle}</strong> is happening soon!</p>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #333;">Event Details</h2>
            <p><strong>Date & Time:</strong> ${formattedDate}</p>
            <p><strong>Location:</strong> ${eventLocation}</p>
          </div>
          
          <p style="margin: 25px 0;">
            <a href="${eventUrl}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Event Details</a>
          </p>
          
          <p>We're looking forward to seeing you there!</p>
          <p>The EventEase Team</p>
        </div>
      `,
    });


    return true;
  } catch (error) {
    console.error('Failed to send event reminder email:', error);
    return false;
  }
}

/**
 * Send an event update notification email
 */
export async function sendEventUpdateEmail({
  to,
  eventTitle,
  eventDate,
  eventLocation,
  attendeeName,
  eventSlug,
  changes,
}: {
  to: string;
  eventTitle: string;
  eventDate: Date;
  eventLocation: string;
  attendeeName: string;
  eventSlug: string;
  changes: string[];
}) {
  try {
    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const eventUrl = `${process.env.BETTER_AUTH_URL}/event/${eventSlug}`;

    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Important Update: ${eventTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #4F46E5;">Event Update</h1>
          <p>Hi ${attendeeName},</p>
          <p>There have been some updates to <strong>${eventTitle}</strong> that you're attending:</p>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #333;">What Changed</h2>
            <ul>
              ${changes.map(change => `<li>${change}</li>`).join('')}
            </ul>
          </div>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #333;">Updated Event Details</h2>
            <p><strong>Date & Time:</strong> ${formattedDate}</p>
            <p><strong>Location:</strong> ${eventLocation}</p>
          </div>
          
          <p style="margin: 25px 0;">
            <a href="${eventUrl}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Event Details</a>
          </p>
          
          <p>If you need to update your RSVP status due to these changes, please visit the event page.</p>
          <p>The EventEase Team</p>
        </div>
      `,
    });


    return true;
  } catch (error) {
    console.error('Failed to send event update email:', error);
    return false;
  }
}

/**
 * Send a cancellation email for an event
 */
export async function sendEventCancellationEmail({
  to,
  eventTitle,
  attendeeName,
  cancellationReason,
}: {
  to: string;
  eventTitle: string;
  attendeeName: string;
  cancellationReason?: string;
}) {
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Event Cancelled: ${eventTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #4F46E5;">Event Cancelled</h1>
          <p>Hi ${attendeeName},</p>
          <p>We regret to inform you that <strong>${eventTitle}</strong> has been cancelled.</p>
          
          ${cancellationReason ? `
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #333;">Reason for Cancellation</h2>
            <p>${cancellationReason}</p>
          </div>
          ` : ''}
          
          <p>We apologize for any inconvenience this may cause.</p>
          <p>The EventEase Team</p>
        </div>
      `,
    });


    return true;
  } catch (error) {
    console.error('Failed to send event cancellation email:', error);
    return false;
  }
}

/**
 * Send a capacity alert email to event organizers
 */
export async function sendCapacityAlertEmail({
  to,
  eventTitle,
  eventId,
  capacity,
  organizerName,
}: {
  to: string;
  eventTitle: string;
  eventId: string;
  capacity: number;
  organizerName: string;
}) {
  try {
    const dashboardUrl = `${process.env.BETTER_AUTH_URL}/dashboard/events/${eventId}/attendees`;

    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Capacity Alert: ${eventTitle} is now full`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #4F46E5;">Event Capacity Reached</h1>
          <p>Hi ${organizerName},</p>
          <p>Your event <strong>${eventTitle}</strong> has reached its full capacity of ${capacity} attendees.</p>
          
          <p style="margin: 25px 0;">
            <a href="${dashboardUrl}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Attendee List</a>
          </p>
          
          <p>You may want to consider:</p>
          <ul>
            <li>Increasing the capacity if the venue allows</li>
            <li>Setting up a waitlist for interested attendees</li>
            <li>Planning a follow-up event for those who couldn't attend</li>
          </ul>
          
          <p>The EventEase Team</p>
        </div>
      `,
    });


    return true;
  } catch (error) {
    console.error('Failed to send capacity alert email:', error);
    return false;
  }
}

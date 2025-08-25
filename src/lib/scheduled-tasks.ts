import cron from 'node-cron';
import { prisma } from '@/lib/db';
import { sendEventReminderEmail } from '@/lib/email';

/**
 * Start scheduled tasks for the application
 * This should be called once when the server starts
 */
export function startScheduledTasks() {
  // Only run in production to avoid duplicate tasks in development
  if (process.env.NODE_ENV !== 'production') {
    return;
  }
  
  // Run daily at 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    await sendEventReminders();
  });
}

/**
 * Send reminders for events happening tomorrow
 */
async function sendEventReminders() {
  try {
    // Calculate tomorrow's date range
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
    
    // Get events happening tomorrow
    const upcomingEvents = await prisma.event.findMany({
      where: {
        startDateTime: {
          gte: tomorrow,
          lt: dayAfterTomorrow
        }
      },
      include: {
        rsvps: {
          where: {
            status: "CONFIRMED"
          },
          select: {
            attendeeData: true,
            userId: true
          }
        }
      }
    });
    

    
    // Process each event
    for (const event of upcomingEvents) {

      
      // Send reminders to each confirmed attendee
      for (const rsvp of event.rsvps) {
        try {
          const attendeeData = rsvp.attendeeData as any;
          
          if (!attendeeData.email) {
            continue;
          }
          
          await sendEventReminderEmail({
            to: attendeeData.email,
            eventTitle: event.title,
            eventDate: new Date(event.startDateTime),
            eventLocation: event.location,
            attendeeName: attendeeData.name,
            eventId: event.id,
            eventSlug: event.slug
          });
          

          
          // Add a small delay to avoid hitting rate limits
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          console.error(`Failed to send reminder for attendee:`, error);
        }
      }
      
      // Create in-app notifications for users with accounts
      const userNotifications = event.rsvps
        .filter(rsvp => rsvp.userId)
        .map(rsvp => ({
          type: "EVENT_REMINDER",
          title: "Event Reminder",
          message: `Your event "${event.title}" is happening tomorrow.`,
          userId: rsvp.userId!,
          eventId: event.id
        }));
      
      if (userNotifications.length > 0) {
        await prisma.notification.createMany({
          data: userNotifications
        });

      }
    }
    

  } catch (error) {
    console.error('Error in sendEventReminders task:', error);
  }
}

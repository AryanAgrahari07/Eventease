import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { withPermissionCheck } from "@/lib/api-middleware";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  // Extract the event ID from context.params - await it if it's a promise
  const params = 'then' in context.params ? await context.params : context.params;
  const eventId = params.id;
  
  return withPermissionCheck(
    request,
    {
      resource: "analytics",
      action: "view",
      checkOwnership: true,
      getResourceOwnerId: async (req) => {
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          select: { creatorId: true }
        });
        return event?.creatorId || null;
      }
    },
    async (req, session) => {
      try {
        // Use the stored eventId instead of accessing params.id directly
        
        // Check if event exists
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          select: { 
            id: true, 
            title: true,
            startDateTime: true,
            createdAt: true
          }
        });
        
        if (!event) {
          return NextResponse.json(
            { error: "Event not found" },
            { status: 404 }
          );
        }
        
        // Get analytics data
        const analytics = await prisma.eventAnalytics.findUnique({
          where: { eventId }
        });
        
        if (!analytics) {
          // Create analytics record if it doesn't exist
          const newAnalytics = await prisma.eventAnalytics.create({
            data: {
              eventId,
              totalViews: 0,
              uniqueViews: 0,
              conversionRate: 0
            }
          });
          
          return NextResponse.json({
            event,
            analytics: newAnalytics,
            rsvpStats: {
              total: 0,
              confirmed: 0,
              pending: 0,
              declined: 0,
              waitlisted: 0
            },
            timeStats: []
          });
        }
        
        // Get RSVP statistics
        const rsvpCounts = await prisma.rSVP.groupBy({
          by: ['status'],
          where: { eventId },
          _count: true
        });
        
        // Format RSVP stats
        const rsvpStats = {
          total: 0,
          confirmed: 0,
          pending: 0,
          declined: 0,
          waitlisted: 0
        };
        
        rsvpCounts.forEach(count => {
          const status = count.status.toLowerCase();
          rsvpStats[status as keyof typeof rsvpStats] = count._count;
          rsvpStats.total += count._count;
        });
        
        // Get time-based statistics (registrations over time)
        const rawTimeStats = await prisma.$queryRaw`
          SELECT 
            DATE_TRUNC('day', "submittedAt") as date,
            COUNT(*) as count
          FROM 
            "rsvps"
          WHERE 
            "eventId" = ${eventId}
          GROUP BY 
            DATE_TRUNC('day', "submittedAt")
          ORDER BY 
            date ASC
        `;
        
        // Convert BigInt values to regular numbers
        const timeStats = (rawTimeStats as any[]).map(stat => ({
          date: stat.date,
          count: Number(stat.count)
        }));
        
        // Calculate conversion rate
        const conversionRate = rsvpStats.total > 0 
          ? rsvpStats.confirmed / rsvpStats.total 
          : 0;
        
        // Update analytics with latest conversion rate
        await prisma.eventAnalytics.update({
          where: { eventId },
          data: { conversionRate }
        });
        
        // Convert any BigInt values in analytics to regular numbers
        const serializedAnalytics = {
          id: analytics.id,
          eventId: analytics.eventId,
          totalViews: Number(analytics.totalViews),
          uniqueViews: Number(analytics.uniqueViews),
          conversionRate: Number(conversionRate),
          peakViewTime: analytics.peakViewTime,
          createdAt: analytics.createdAt,
          updatedAt: analytics.updatedAt
        };
        
        return NextResponse.json({
          event,
          analytics: serializedAnalytics,
          rsvpStats,
          timeStats
        });
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
        
        // Provide more specific error messages based on error type
        if (error instanceof Error) {
          if (error.message.includes("BigInt")) {
            return NextResponse.json(
              { 
                error: "Failed to process analytics data", 
                details: "Error processing numeric values",
                message: error.message
              },
              { status: 500 }
            );
          }
          
          if (error.message.includes("not found") || error.message.includes("does not exist")) {
            return NextResponse.json(
              { 
                error: "Resource not found", 
                details: "The requested analytics data could not be found",
                message: error.message
              },
              { status: 404 }
            );
          }
        }
        
        // Default error response
        return NextResponse.json(
          { 
            error: "Failed to fetch analytics",
            details: "An unexpected error occurred while processing your request"
          },
          { status: 500 }
        );
      }
    }
  );
}
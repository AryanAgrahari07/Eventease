import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { withPermissionCheck } from "@/lib/api-middleware";

export async function GET(request: NextRequest) {
  return withPermissionCheck(
    request,
    {
      resource: "events",
      action: "read",
      allowUnauthenticated: false
    },
    async (req, session) => {
      try {
        const userId = session.user.id;
        
        // Get current date for upcoming events calculation
        const now = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(now.getDate() + 30);
        
        // Get total events created by the user
        const totalEvents = await prisma.event.count({
          where: { creatorId: userId }
        });
        
        // Get upcoming events in the next 30 days
        const upcomingEvents = await prisma.event.count({
          where: {
            creatorId: userId,
            startDateTime: {
              gte: now,
              lte: thirtyDaysFromNow
            }
          }
        });
        
        // Get total RSVPs across all user's events
        const totalRsvps = await prisma.rSVP.count({
          where: {
            event: {
              creatorId: userId
            }
          }
        });
        
        // Get confirmed RSVPs for conversion rate calculation
        const confirmedRsvps = await prisma.rSVP.count({
          where: {
            event: {
              creatorId: userId
            },
            status: "CONFIRMED"
          }
        });
        
        // Get total views across all user's events
        const eventAnalytics = await prisma.eventAnalytics.findMany({
          where: {
            event: {
              creatorId: userId
            }
          },
          select: {
            totalViews: true,
            uniqueViews: true
          }
        });
        
        const totalViews = eventAnalytics.reduce((sum, analytics) => sum + analytics.totalViews, 0);
        const uniqueViews = eventAnalytics.reduce((sum, analytics) => sum + analytics.uniqueViews, 0);
        
        // Calculate conversion rate (confirmed RSVPs / total views)
        const conversionRate = totalViews > 0 ? (confirmedRsvps / totalViews) * 100 : 0;
        
        // Get recent events
        const recentEvents = await prisma.event.findMany({
          where: { creatorId: userId },
          orderBy: { createdAt: "desc" },
          take: 5,
          include: {
            _count: { select: { rsvps: true } }
          }
        });
        
        // Get upcoming RSVPs for events the user is attending
        const upcomingRsvps = await prisma.rSVP.findMany({
          where: {
            userId,
            status: "CONFIRMED",
            event: {
              startDateTime: {
                gte: now
              }
            }
          },
          orderBy: {
            event: { startDateTime: "asc" }
          },
          take: 5,
          include: {
            event: {
              select: {
                id: true,
                title: true,
                startDateTime: true,
                location: true
              }
            }
          }
        });
        
        return NextResponse.json({
          stats: {
            totalEvents,
            totalRsvps,
            conversionRate: conversionRate.toFixed(1),
            upcomingEvents
          },
          recentEvents,
          upcomingRsvps
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
        return NextResponse.json(
          { error: "Failed to fetch dashboard statistics" },
          { status: 500 }
        );
      }
    }
  );
}
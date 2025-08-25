import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;
    
    // Find the event by slug
    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      }
    });
    
    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }
    
    // Increment view count for analytics
    await prisma.event.update({
      where: { id: event.id },
      data: { views: { increment: 1 } }
    });
    
    // Update analytics
    const analytics = await prisma.eventAnalytics.findUnique({
      where: { eventId: event.id }
    });
    
    if (analytics) {
      await prisma.eventAnalytics.update({
        where: { eventId: event.id },
        data: { totalViews: { increment: 1 } }
      });
    } else {
      // Create analytics record if it doesn't exist
      await prisma.eventAnalytics.create({
        data: {
          eventId: event.id,
          totalViews: 1,
          uniqueViews: 1,
          conversionRate: 0
        }
      });
    }
    
    return NextResponse.json(event);
  } catch (error) {
    console.error("Failed to fetch event:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 }
    );
  }
}
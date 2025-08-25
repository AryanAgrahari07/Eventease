import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { withPermissionCheck } from "@/lib/api-middleware";

export async function GET(
  request: NextRequest,
  context: { params: { id: string } }
) {
  // Extract the event ID from context.params
  const eventId = context.params.id;
  
  return withPermissionCheck(
    request,
    {
      resource: "events",
      action: "read",
      allowUnauthenticated: true, // Allow unauthenticated access for public events
      checkOwnership: false, // We'll check ownership in the handler for non-public events
    },
    async (req, session) => {
      try {
        // Use the stored eventId instead of accessing params.id directly
        
        // For non-admin/staff users, only show public events unless they're the owner
        const isAdminOrStaff = session?.user && ["ADMIN", "STAFF"].includes((session.user as any).role);
        const userId = session?.user?.id;
        
        // Fetch the event with related data
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          include: {
            creator: { select: { id: true, name: true, avatar: true } },
            _count: { select: { rsvps: true } },
            analytics: true
          },
        });
        
        // If event doesn't exist, return 404
        if (!event) {
          return NextResponse.json(
            { error: "Event not found" },
            { status: 404 }
          );
        }
        
        // Check if user has access to this event
        // Public events are accessible to everyone
        // Private events are only accessible to admins, staff, or the event owner
        if (!event.isPublic && !isAdminOrStaff && event.creatorId !== userId) {
          return NextResponse.json(
            { error: "You don't have permission to view this event" },
            { status: 403 }
          );
        }
        
        // Increment view count
        await prisma.eventAnalytics.update({
          where: { eventId: event.id },
          data: { totalViews: { increment: 1 } }
        });
        
        // Return the event
        return NextResponse.json(event);
      } catch (error) {
        console.error("Failed to fetch event:", error);
        return NextResponse.json(
          { error: "Failed to fetch event" },
          { status: 500 }
        );
      }
    }
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } }
) {
  // Extract the event ID from context.params
  const eventId = context.params.id;
  
  return withPermissionCheck(
    request,
    {
      resource: "events",
      action: "delete",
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
          where: { id: eventId }
        });
        
        if (!event) {
          return NextResponse.json(
            { error: "Event not found" },
            { status: 404 }
          );
        }
        
        // Delete the event
        await prisma.event.delete({
          where: { id: eventId }
        });
        
        return NextResponse.json({ success: true });
      } catch (error) {
        console.error("Failed to delete event:", error);
        return NextResponse.json(
          { error: "Failed to delete event" },
          { status: 500 }
        );
      }
    }
  );
}
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { rsvpSchema } from "@/lib/validations";
import { withPermissionCheck } from "@/lib/api-middleware";
import { z } from "zod";

// POST - Submit an RSVP for an event
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get the event ID from the URL parameters
    const eventId = params.id;
    
    // Get the current session (optional, user can be logged in or not)
    const session = await auth.api.getSession({ headers: request.headers });
    const userId = session?.user?.id;
    
    // Get the request body
    const body = await request.json();
    
    // Validate the input
    try {
      const validatedData = rsvpSchema.parse(body);
      
      // Check if the event exists
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: {
          id: true,
          title: true,
          capacity: true,
          _count: { select: { rsvps: true } }
        }
      });
      
      if (!event) {
        return NextResponse.json(
          { error: "Event not found" },
          { status: 404 }
        );
      }
      
      // Check if the event has reached capacity
      if (event.capacity && event._count.rsvps >= event.capacity) {
        return NextResponse.json(
          { error: "Event has reached capacity" },
          { status: 400 }
        );
      }
      
      // Check if the user has already RSVP'd to this event
      if (userId) {
        const existingRsvp = await prisma.rSVP.findUnique({
          where: {
            eventId_userId: {
              eventId,
              userId
            }
          }
        });
        
        if (existingRsvp) {
          return NextResponse.json(
            { error: "You have already RSVP'd to this event" },
            { status: 400 }
          );
        }
      }
      
      // Create the RSVP
      const rsvp = await prisma.rSVP.create({
        data: {
          eventId,
          userId,
          status: "CONFIRMED", // Default status for new RSVPs
          attendeeData: validatedData.attendeeData,
          notes: validatedData.notes
        }
      });
      
      // Get the event creator to send notification
      const eventWithCreator = await prisma.event.findUnique({
        where: { id: eventId },
        select: { creatorId: true }
      });
      
      if (eventWithCreator?.creatorId) {
        // Create a notification for the event creator
        await prisma.notification.create({
          data: {
            type: "NEW_RSVP",
            title: "New RSVP",
            message: `${validatedData.attendeeData.name} has RSVP'd to your event "${event.title}"`,
            userId: eventWithCreator.creatorId, // Send notification to the event creator
            eventId: event.id
          }
        });
      }
      
      return NextResponse.json(rsvp, { status: 201 });
    } catch (validationError: any) {
      if (validationError instanceof z.ZodError) {
        return NextResponse.json(
          { error: "Validation failed", details: validationError.errors },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error) {
    console.error("Failed to create RSVP:", error);
    return NextResponse.json(
      { error: "Failed to create RSVP" },
      { status: 500 }
    );
  }
}

// GET - Get RSVPs for an event
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withPermissionCheck(
    request,
    {
      resource: "attendees",
      action: "view",
      checkOwnership: true,
      getResourceOwnerId: async (req) => {
        const event = await prisma.event.findUnique({
          where: { id: params.id },
          select: { creatorId: true }
        });
        return event?.creatorId || null;
      }
    },
    async (req, session) => {
      try {
        const eventId = params.id;
        
        // Check if event exists
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          select: { id: true }
        });
        
        if (!event) {
          return NextResponse.json(
            { error: "Event not found" },
            { status: 404 }
          );
        }
        
        // Get RSVPs for the event
        const rsvps = await prisma.rSVP.findMany({
          where: { eventId },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          },
          orderBy: { submittedAt: 'desc' }
        });
        
        return NextResponse.json({ rsvps });
      } catch (error) {
        console.error("Failed to fetch RSVPs:", error);
        return NextResponse.json(
          { error: "Failed to fetch RSVPs" },
          { status: 500 }
        );
      }
    }
  );
}
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { withPermissionCheck } from "@/lib/api-middleware";

// Get all RSVPs for an event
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
          select: { id: true, title: true }
        });
        
        if (!event) {
          return NextResponse.json(
            { error: "Event not found" },
            { status: 404 }
          );
        }
        
        // Get search query from URL
        const { searchParams } = new URL(req.url);
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || undefined;
        
        // Fetch RSVPs with filtering
        const rsvps = await prisma.rSVP.findMany({
          where: {
            eventId,
            ...(status ? { status: status as any } : {}),
            OR: search ? [
              { attendeeData: { path: ['name'], string_contains: search } },
              { attendeeData: { path: ['email'], string_contains: search } }
            ] : undefined
          },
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
        
        return NextResponse.json({ rsvps, event });
      } catch (error) {
        console.error("Failed to fetch RSVPs:", error);
        return NextResponse.json(
          { error: "Failed to fetch attendees" },
          { status: 500 }
        );
      }
    }
  );
}

// Update an RSVP status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withPermissionCheck(
    request,
    {
      resource: "attendees",
      action: "view", // Using view permission since we're managing attendees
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
        const body = await req.json();
        const { rsvpId, status } = body;
        
        if (!rsvpId || !status) {
          return NextResponse.json(
            { error: "RSVP ID and status are required" },
            { status: 400 }
          );
        }
        
        // Check if the RSVP exists and belongs to the event
        const existingRsvp = await prisma.rSVP.findFirst({
          where: {
            id: rsvpId,
            eventId
          }
        });
        
        if (!existingRsvp) {
          return NextResponse.json(
            { error: "RSVP not found for this event" },
            { status: 404 }
          );
        }
        
        // Update the RSVP status
        const updatedRsvp = await prisma.rSVP.update({
          where: { id: rsvpId },
          data: { status: status as any },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          }
        });
        
        return NextResponse.json(updatedRsvp);
      } catch (error) {
        console.error("Failed to update RSVP:", error);
        return NextResponse.json(
          { error: "Failed to update attendee status" },
          { status: 500 }
        );
      }
    }
  );
}
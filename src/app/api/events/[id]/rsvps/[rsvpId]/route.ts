import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { hasPermission } from "@/lib/permissions";

interface RouteParams {
  params: {
    id: string;
    rsvpId: string;
  };
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id, rsvpId } = params;
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const event = await prisma.event.findUnique({
      where: { id },
      select: { 
        creatorId: true,
        title: true
      }
    });
    
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    
    if (!hasPermission(
      session.user.role as any,
      "events",
      "update",
      event.creatorId,
      session.user.id
    )) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    
    const rsvp = await prisma.rSVP.findUnique({
      where: { id: rsvpId },
      select: { 
        status: true,
        userId: true,
        attendeeData: true
      }
    });
    
    if (!rsvp) {
      return NextResponse.json({ error: "RSVP not found" }, { status: 404 });
    }
    
    const body = await request.json();
    const { status } = body;
    
    if (!["CONFIRMED", "PENDING", "DECLINED", "WAITLISTED"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }
    
    // Update RSVP status
    const updatedRsvp = await prisma.rSVP.update({
      where: { id: rsvpId },
      data: { status }
    });
    
    // Create notification for the attendee if they have an account
    if (rsvp.userId) {
      await prisma.notification.create({
        data: {
          type: "EVENT_UPDATED",
          title: "RSVP Status Updated",
          message: `Your RSVP status for "${event.title}" has been updated to ${status}.`,
          userId: rsvp.userId,
          eventId: id
        }
      });
    }
    
    return NextResponse.json(updatedRsvp);
  } catch (error) {
    console.error("Failed to update RSVP:", error);
    return NextResponse.json(
      { error: "Failed to update RSVP" },
      { status: 500 }
    );
  }
}

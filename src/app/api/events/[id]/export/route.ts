import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { withPermissionCheck } from "@/lib/api-middleware";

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
        const { searchParams } = new URL(req.url);
        const format = searchParams.get("format") || "csv";
        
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
        
        // Fetch RSVPs
        const rsvps = await prisma.rSVP.findMany({
          where: { eventId },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: { submittedAt: 'desc' }
        });
        
        // Format data for export
        if (format === "csv") {
          // Generate CSV content
          const headers = [
            "Name", 
            "Email", 
            "Phone", 
            "Status", 
            "Registration Date", 
            "Dietary Restrictions"
          ];
          
          const rows = rsvps.map(rsvp => {
            const attendeeData = rsvp.attendeeData as any;
            return [
              attendeeData.name,
              attendeeData.email,
              attendeeData.phone || "",
              rsvp.status,
              new Date(rsvp.submittedAt).toISOString().split('T')[0],
              attendeeData.dietaryRestrictions || ""
            ];
          });
          
          const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
          ].join("\r\n");
          
          // Set headers for CSV download
          const headers_obj = new Headers();
          headers_obj.set("Content-Type", "text/csv");
          headers_obj.set("Content-Disposition", `attachment; filename="${event.title} - Attendees.csv"`);
          
          return new NextResponse(csvContent, {
            status: 200,
            headers: headers_obj
          });
        }
        
        // Default to JSON if format is not CSV
        return NextResponse.json({ rsvps, event });
      } catch (error) {
        console.error("Failed to export attendees:", error);
        return NextResponse.json(
          { error: "Failed to export attendees" },
          { status: 500 }
        );
      }
    }
  );
}
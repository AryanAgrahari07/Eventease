import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { eventSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";
import { withPermissionCheck } from "@/lib/api-middleware";

export async function GET(request: NextRequest) {
  return withPermissionCheck(
    request,
    {
      resource: "events",
      action: "read",
      allowUnauthenticated: true // Allow unauthenticated access for public events
    },
    async (req, session) => {
      try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const search = searchParams.get("search") || "";
        
        // For non-admin/staff users, only show public events
        const isAdminOrStaff = session?.user && ["ADMIN", "STAFF"].includes((session.user as any).role);
        
        const events = await prisma.event.findMany({
          where: {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } }
            ],
            // Only filter by isPublic for non-admin/staff users
            ...(isAdminOrStaff ? {} : { isPublic: true })
          },
          include: {
            creator: { select: { name: true, avatar: true } },
            _count: { select: { rsvps: true } }
          },
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: "desc" }
        });
        
        const total = await prisma.event.count({
          where: {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } }
            ],
            // Only filter by isPublic for non-admin/staff users
            ...(isAdminOrStaff ? {} : { isPublic: true })
          }
        });
        
        return NextResponse.json({
          events,
          pagination: {
            page,
            limit,
            total
          }
        });
      } catch (error) {
        console.error("Failed to fetch events:", error);
        return NextResponse.json(
          { error: "Failed to fetch events" },
          { status: 500 }
        );
      }
    }
  );
}

export async function POST(request: NextRequest) {
  return withPermissionCheck(
    request,
    {
      resource: "events",
      action: "create",
      // No need for allowUnauthenticated as this requires authentication
    },
    async (req, session) => {
      try {
        const body = await req.json();
        
        try {
          const validatedData = eventSchema.parse(body);
          
          const slug = generateSlug(validatedData.title);
          
          const event = await prisma.event.create({
            data: {
              ...validatedData,
              creatorId: session.user.id,
              slug
            },
            include: {
              creator: { select: { name: true, avatar: true } }
            }
          });
          
          // Create an analytics record for the event
          await prisma.eventAnalytics.create({
            data: {
              eventId: event.id,
              totalViews: 0,
              uniqueViews: 0,
              conversionRate: 0
            }
          });
          
          return NextResponse.json(event, { status: 201 });
        } catch (validationError: any) {
          return NextResponse.json(
            { error: "Validation failed", details: validationError.errors },
            { status: 400 }
          );
        }
      } catch (error) {
        console.error("Failed to create event:", error);
        return NextResponse.json(
          { error: "Failed to create event" },
          { status: 500 }
        );
      }
    }
  );
}
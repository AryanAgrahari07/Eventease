import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasPermission } from "@/lib/permissions";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    

    
    // Check if user has permission to manage users
    // First, try to get the role from the user object
    let userRole = (session.user as any).role;
    
    // If no role in user object, try to get it from session metadata
    if (!userRole && session.session?.id) {
      try {
        const sessionData = await prisma.session.findUnique({
          where: { id: session.session.id }
        });
        
        if (sessionData?.metadata) {
          try {
            const metadata = JSON.parse(sessionData.metadata);
            if (metadata.role) {

              userRole = metadata.role;
            }
          } catch (parseError) {
            console.error("Users API - Failed to parse session metadata:", parseError);
          }
        }
      } catch (sessionError) {
        console.error("Users API - Failed to fetch session:", sessionError);
      }
    }
    
    // If still no role, try to get it directly from the database
    if (!userRole && session.user?.id) {
      try {
        const dbUser = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { role: true }
        });
        
        if (dbUser?.role) {

          userRole = dbUser.role;
          
          // Update session metadata with the role if we have a session ID
          if (session.session?.id) {
            try {
              await prisma.session.update({
                where: { id: session.session.id },
                data: { metadata: JSON.stringify({ role: dbUser.role }) }
              });

            } catch (updateError) {
              console.error("Users API - Failed to update session metadata:", updateError);
            }
          }
        }
      } catch (dbError) {
        console.error("Users API - Failed to fetch user from DB:", dbError);
      }
    }
    
    // Default to PUBLIC if we still don't have a role
    userRole = userRole || 'PUBLIC';
    if (!hasPermission(userRole, "users", "manage")) {
      return NextResponse.json({ error: "Forbidden - You don't have permission to manage users" }, { status: 403 });
    }

    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role");
    
    const where = {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } }
      ],
      ...(role ? { role } : {})
    };
    
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        _count: {
          select: {
            events: true,
            rsvps: true
          }
        }
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" }
    });
    
    const total = await prisma.user.count({ where });
    
    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canManageRoles } from "@/lib/permissions";
import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Validate the request body
const updateRoleSchema = z.object({
  userId: z.string().min(1),
  newRole: z.enum(["ADMIN", "STAFF", "EVENT_OWNER", "PUBLIC"])
});

export async function PUT(request: NextRequest) {
  try {
    // Get the current session
    const session = await auth.api.getSession({ headers: request.headers });
    
    // Check if user is authenticated
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
    

    
    // Check if user has permission to manage roles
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
            console.error("Role API - Failed to parse session metadata:", parseError);
          }
        }
      } catch (sessionError) {
        console.error("Role API - Failed to fetch session:", sessionError);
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
              console.error("Role API - Failed to update session metadata:", updateError);
            }
          }
        }
      } catch (dbError) {
        console.error("Role API - Failed to fetch user from DB:", dbError);
      }
    }
    
    // Default to PUBLIC if we still don't have a role
    userRole = userRole || 'PUBLIC';
    if (!canManageRoles(userRole as UserRole)) {
      return NextResponse.json(
        { success: false, error: "Forbidden - Only admins can change user roles" },
        { status: 403 }
      );
    }

    
    // Parse and validate request body
    const body = await request.json();
    const { userId, newRole } = updateRoleSchema.parse(body);
    
    // Prevent users from changing their own role
    if (userId === session.user.id) {
      return NextResponse.json(
        { success: false, error: "Cannot change your own role" },
        { status: 400 }
      );
    }
    
    // Update the user's role
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });
    
    return NextResponse.json({
      success: true,
      user: updatedUser
    });
  } catch (error) {
    console.error("Role update error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: "Failed to update user role" },
      { status: 500 }
    );
  }
}

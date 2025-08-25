import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasPermission, permissions } from "@/lib/permissions";
import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

type MiddlewareOptions = {
  resource: string;
  action: string;
  checkOwnership?: boolean;
  getResourceOwnerId?: (req: NextRequest) => Promise<string | null>;
  allowUnauthenticated?: boolean; // Allow unauthenticated access (default: false)
};

/**
 * Middleware to check if the user has permission to access a resource
 */
export async function withPermissionCheck(
  req: NextRequest,
  options: MiddlewareOptions,
  handler: (req: NextRequest, session: any) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    // Get the current session
    const session = await auth.api.getSession({ headers: req.headers });
    
    // Session logging removed for production
    
    // Check if role exists in user object or in session metadata
    let userRole: UserRole = "PUBLIC"; // Default role
    
    if (session?.user) {
      // First check if role is in the user object
      if ((session.user as any).role) {
        userRole = (session.user as any).role;
      } 
      // Then check if role is in session metadata
      else if ((session.session as any)?.metadata) {
        try {
          const metadata = typeof (session.session as any).metadata === 'string' 
            ? JSON.parse((session.session as any).metadata)
            : (session.session as any).metadata;
          
          if (metadata?.role) {
            userRole = metadata.role;
            // Update the user object with the role from metadata
            (session.user as any).role = metadata.role;
          }
        } catch (e) {
          console.error("API MIDDLEWARE - Failed to parse session metadata:", e);
        }
      }
    }
    
    // If the user is authenticated but has no role or role is PUBLIC (which might be default),
    // try to get it from the database to ensure we have the correct role
    if (session?.user && (userRole === "PUBLIC" || !userRole)) {
      
      try {
        const dbUser = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { role: true }
        });
        
        if (dbUser) {
          // Update the role in the current session object
          (session.user as any).role = dbUser.role;
          // Update userRole for the current request
          userRole = dbUser.role;
          
          // Update the session in the database to include the role
          try {
            await prisma.session.update({
              where: { id: session.session.id },
              data: { 
                // Store the role in the session metadata
                metadata: JSON.stringify({ 
                  role: dbUser.role 
                })
              }
            });
          } catch (sessionUpdateError) {
            console.error("API MIDDLEWARE - Failed to update session:", sessionUpdateError);
          }
          
          // Continue with the updated role
        }
      } catch (dbError) {
        console.error("API MIDDLEWARE - Failed to fetch user from DB:", dbError);
      }
    }
    // For non-public actions, require authentication
    if ((!session || !session.user) && !options.allowUnauthenticated) {
      // Check if this action allows PUBLIC access
      const resourcePermissions = permissions[options.resource as keyof typeof permissions];
      if (!resourcePermissions) {
        return NextResponse.json(
          { success: false, error: "Resource not found in permissions" },
          { status: 403 }
        );
      }
      
      const allowedRoles = resourcePermissions[options.action as keyof typeof resourcePermissions] as string[] || [];
      
      if (!allowedRoles.includes("PUBLIC")) {
        return NextResponse.json(
          { success: false, error: "Unauthorized - Login required" },
          { status: 401 }
        );
      }
    }
    let resourceOwnerId: string | null = null;
    
    // If ownership check is required, get the resource owner ID
    if (options.checkOwnership && options.getResourceOwnerId) {
      resourceOwnerId = await options.getResourceOwnerId(req);
    }
    
    // For unauthenticated users, we don't need to check ownership
    const userId = session?.user?.id;
    
    // Check if user has permission
    const hasAccess = hasPermission(
      userRole,
      options.resource as any,
      options.action,
      resourceOwnerId || undefined,
      userId
    );
    
    if (!hasAccess) {
      return NextResponse.json(
        { success: false, error: "Forbidden - You don't have permission to access this resource" },
        { status: 403 }
      );
    }
    
    // If user has permission, proceed with the handler
    // Pass session (which might be null for unauthenticated users)
    return await handler(req, session);
  } catch (error) {
    console.error("Permission check error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

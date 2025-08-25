import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Get the current session
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session) {
      return NextResponse.json({ user: null });
    }
    
    // Make sure the role is properly set in the user object
    if (session.user && !(session.user as any).role) {
      // First check if role is stored in session metadata
      try {
        const sessionData = await prisma.session.findUnique({
          where: { id: session.session.id }
        });
        
        if (sessionData?.metadata) {
          try {
            const metadata = JSON.parse(sessionData.metadata);
            if (metadata.role) {
              (session.user as any).role = metadata.role;
            }
          } catch (parseError) {
            console.error("GET SESSION API - Failed to parse session metadata:", parseError);
          }
        }
      } catch (sessionError) {
        console.error("GET SESSION API - Failed to fetch session:", sessionError);
      }
      
      // If still no role, try to get it from the database
      if (!(session.user as any).role) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { id: true, name: true, email: true, role: true }
          });
          
          if (dbUser) {
            (session.user as any).role = dbUser.role;
            
            // Update session metadata with the role
            try {
              await prisma.session.update({
                where: { id: session.session.id },
                data: { metadata: JSON.stringify({ role: dbUser.role }) }
              });
            } catch (updateError) {
              console.error("GET SESSION API - Failed to update session metadata:", updateError);
            }
          }
        } catch (dbError) {
          console.error("GET SESSION API - Failed to fetch user from DB:", dbError);
        }
      }
    }
    
    // Return user data
    return NextResponse.json({ 
      user: session.user 
    });
  } catch (error) {
    console.error("Failed to get session:", error);
    return NextResponse.json(
      { error: "Failed to get session" },
      { status: 500 }
    );
  }
}

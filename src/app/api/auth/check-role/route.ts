import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Get the current session
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session || !session.user) {
      return NextResponse.json({ 
        authenticated: false,
        message: "Not authenticated"
      });
    }
    
    // Get user from database to ensure we have the correct role
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, name: true, role: true }
    });
    
    if (!dbUser) {
      return NextResponse.json({
        authenticated: true,
        sessionUser: session.user,
        dbUser: null,
        message: "User found in session but not in database"
      });
    }
    
    // Compare session role with database role
    const sessionRole = (session.user as any).role;
    const dbRole = dbUser.role;
    
    return NextResponse.json({
      authenticated: true,
      sessionUser: {
        id: session.user.id,
        email: session.user.email,
        role: sessionRole
      },
      dbUser: {
        id: dbUser.id,
        email: dbUser.email,
        role: dbRole
      },
      roleMatch: sessionRole === dbRole,
      message: "Role check complete"
    });
  } catch (error) {
    console.error("Failed to check role:", error);
    return NextResponse.json(
      { error: "Failed to check role" },
      { status: 500 }
    );
  }
}

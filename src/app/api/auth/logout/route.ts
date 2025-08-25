import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session) {
      return NextResponse.json({ success: true });
    }
    
    // Sign out the user
    await auth.api.signOut({ headers: request.headers });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to log out:", error);
    return NextResponse.json(
      { error: "Failed to log out" },
      { status: 500 }
    );
  }
}
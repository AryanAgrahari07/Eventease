import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { authClient } from "@/lib/auth-client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  rememberMe: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const { email, password, rememberMe } = loginSchema.parse(body);
    
    try {
      // Use the Better Auth API to sign in with email and password
      const result = await auth.api.signInEmail({
        body: {
          email,
          password,
          rememberMe
        }
      });
      
      // The API handles email verification check internally
      
      // Make sure the role is included in the user object
      if (result.user && !(result.user as any).role) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: result.user.id },
            select: { id: true, role: true }
          });
          
          if (dbUser) {
            (result.user as any).role = dbUser.role;
            
            // Store the role in the session metadata
            try {
              // Get the session ID from the result
              const sessionId = result.session?.id;
              if (sessionId) {
                await prisma.session.update({
                  where: { id: sessionId },
                  data: { metadata: JSON.stringify({ role: dbUser.role }) }
                });
              }
            } catch (sessionError) {
              console.error("LOGIN API - Failed to update session:", sessionError);
            }
          }
        } catch (dbError) {
          console.error("LOGIN API - Failed to fetch user from DB:", dbError);
        }
      }
      
      // Return the response with the session cookie already set
      return NextResponse.json({ 
        success: true,
        user: result.user
      });
      
    } catch (authError: any) {
      console.error("Authentication error:", authError);
      
      // Handle specific error cases
      if (authError.message === 'Email not verified') {
        return NextResponse.json(
          { error: "Email not verified" },
          { status: 403 }
        );
      }
      
      return NextResponse.json(
        { error: authError.message || "Authentication failed" },
        { status: 401 }
      );
    }
    
  } catch (error) {
    console.error("Login error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
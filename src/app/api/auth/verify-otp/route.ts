import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyOTP, auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import crypto from "crypto";

// Schema for OTP verification
const verifyOTPSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  otp: z.string().length(6, { message: "OTP must be 6 digits" }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = verifyOTPSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { success: false, error: "Invalid input", details: validatedData.error.errors },
        { status: 400 }
      );
    }
    
    const { email, otp } = validatedData.data;
    
    // Verify the OTP
    const isValid = await verifyOTP(email, otp);
    
    if (isValid) {
      
      try {
        // Find the user to create a session
        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() }
        });
        
        if (!user) {
          console.error(`[ERROR] User not found for email: ${email}`);
          return NextResponse.json(
            { success: false, error: "User not found" },
            { status: 404 }
          );
        }
        
        // Generate a unique session ID
        const sessionId = crypto.randomUUID();
        
        try {
          // Get IP and user agent from request
          const ipAddress = request.headers.get('x-forwarded-for') || 
                           request.headers.get('x-real-ip') || 
                           '127.0.0.1';
          const userAgent = request.headers.get('user-agent') || '';
          const expiresAt = new Date(Date.now() + 60 * 60 * 24 * 7 * 1000); // 7 days
          
          // Create a session directly with raw SQL
          await prisma.$executeRaw`
            INSERT INTO "sessions" (id, "userId", "expiresAt", "createdAt", "updatedAt", "ipAddress", "userAgent")
            VALUES (${sessionId}, ${user.id}, ${expiresAt}, ${new Date()}, ${new Date()}, ${String(ipAddress).split(',')[0].trim()}, ${userAgent})
          `;
          
          // Create a session token object
          const sessionToken = {
            id: sessionId,
            userId: user.id,
            expiresAt: expiresAt
          };
          

          
          // Return session data along with success message
          return NextResponse.json(
            { 
              success: true, 
              message: "Email verified successfully",
              session: {
                id: sessionToken.id,
                expiresAt: sessionToken.expiresAt
              }
            },
            { 
              status: 200,
              headers: {
                'Set-Cookie': `session=${sessionToken.id}; Path=/; HttpOnly; SameSite=Lax; Expires=${new Date(sessionToken.expiresAt).toUTCString()}`
              }
            }
          );
        } catch (sessionCreateError) {
          console.error(`[ERROR] Failed to create session:`, sessionCreateError);
          
          // Try to use a direct database insert as fallback
          try {
            const fallbackSessionId = crypto.randomUUID();
            const expiresAt = new Date(Date.now() + 60 * 60 * 24 * 7 * 1000); // 7 days
            
            // Get IP and user agent from request
            const ipAddress = request.headers.get('x-forwarded-for') || 
                             request.headers.get('x-real-ip') || 
                             '127.0.0.1';
            const userAgent = request.headers.get('user-agent') || '';
            
            // Use raw SQL to insert the session
            await prisma.$executeRaw`
              INSERT INTO "sessions" (id, "userId", "expiresAt", "createdAt", "updatedAt", "ipAddress", "userAgent")
              VALUES (${fallbackSessionId}, ${user.id}, ${expiresAt}, ${new Date()}, ${new Date()}, ${String(ipAddress).split(',')[0].trim()}, ${userAgent})
            `;
            

            
            return NextResponse.json(
              { 
                success: true, 
                message: "Email verified successfully",
                session: {
                  id: fallbackSessionId,
                  expiresAt: expiresAt
                }
              },
              { 
                status: 200,
                headers: {
                  'Set-Cookie': `session=${fallbackSessionId}; Path=/; HttpOnly; SameSite=Lax; Expires=${expiresAt.toUTCString()}`
                }
              }
            );
          } catch (fallbackSessionError) {
            console.error(`[ERROR] Failed to create session with fallback method:`, fallbackSessionError);
            throw fallbackSessionError;
          }
        }
      } catch (sessionError) {
        console.error("[ERROR] Session creation failed:", sessionError);
        return NextResponse.json(
          { success: true, message: "Email verified successfully but failed to create session" },
          { status: 200 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("OTP verification error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}

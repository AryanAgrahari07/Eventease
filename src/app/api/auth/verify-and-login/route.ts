import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyOTP, auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import crypto from "crypto";

// Schema for verification and login
const verifyAndLoginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  otp: z.string().length(6, { message: "OTP must be 6 digits" }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = verifyAndLoginSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { success: false, error: "Invalid input", details: validatedData.error.errors },
        { status: 400 }
      );
    }
    
    const { email, otp } = validatedData.data;
    
    // Step 1: Verify the OTP
    const isValid = await verifyOTP(email, otp);
    
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }
    
    // Step 2: Find the pending registration using raw SQL
    const pendingRegistrationResult = await prisma.$queryRaw`
      SELECT * FROM "pending_registrations" WHERE email = ${email.toLowerCase()}
    `;
    
    if (!Array.isArray(pendingRegistrationResult) || pendingRegistrationResult.length === 0) {
      console.error(`[ERROR] Pending registration not found for email: ${email}`);
      return NextResponse.json(
        { success: false, error: "Registration data not found" },
        { status: 404 }
      );
    }
    
    const pendingRegistration = pendingRegistrationResult[0];
    
    // Step 3: Create the user using Better Auth's API
    try {
      
      // Extract the original password from our stored format
      const passwordParts = pendingRegistration.password.split(':');
      const originalPassword = passwordParts.length === 3 ? passwordParts[2] : pendingRegistration.password;
      
      // Create the user directly with Better Auth
      const userResult = await auth.api.signUpEmail({
        body: {
          email: pendingRegistration.email,
          name: pendingRegistration.name,
          password: originalPassword
        }
      });
      
      if (!userResult) {
        throw new Error("Failed to create user with Better Auth");
      }
      
      // Verify the user's email
      await prisma.user.update({
        where: { email: pendingRegistration.email.toLowerCase() },
        data: { emailVerified: true }
      });
      
      // Get the user details
      const user = await prisma.user.findUnique({
        where: { email: pendingRegistration.email.toLowerCase() }
      });
      
      if (!user) {
        throw new Error("User created but not found");
      }
      
      // Delete the pending registration
      await prisma.$executeRaw`
        DELETE FROM "pending_registrations" WHERE email = ${pendingRegistration.email}
      `;
      
      // Step 4: Sign in the user to create a session
      try {
        
        // Since Better Auth doesn't expose a direct signInWithUserId method,
        // we'll use the signInEmail method instead
        const signInResult = await auth.api.signInEmail({
          body: {
            email: user.email,
            password: originalPassword,
            rememberMe: true
          }
        });
        
        if (!signInResult || !signInResult.session) {
          throw new Error("Failed to sign in user");
        }
        
        const session = signInResult.session;
        
        // Return session data with cookie
        return NextResponse.json(
          { 
            success: true, 
            message: "Email verified and account created successfully",
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
            },
            session: {
              id: session.id,
              expiresAt: session.expiresAt
            }
          },
          { 
            status: 200,
            // The cookie is already set by Better Auth
          }
        );
      } catch (signInError) {
        console.error("[ERROR] Failed to sign in user:", signInError);
        
        // If sign-in fails, still return success for user creation
        return NextResponse.json(
          { 
            success: true, 
            message: "Email verified and account created successfully, but failed to sign in automatically",
            user: {
              id: user.id,
              email: user.email,
              name: user.name
            }
          },
          { status: 200 }
        );
      }
    } catch (userCreationError) {
      console.error("[ERROR] Failed to create user:", userCreationError);
      return NextResponse.json(
        { success: false, error: "Failed to create user account" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Verification and login error:", error);
    return NextResponse.json(
      { success: false, error: "Verification failed" },
      { status: 500 }
    );
  }
}
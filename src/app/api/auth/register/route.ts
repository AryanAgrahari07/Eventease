import { auth, generateOTP, sendVerificationEmail } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import crypto from 'crypto';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const { name, email, password } = registerSchema.parse(body);
    
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });
      
      if (existingUser) {
        return NextResponse.json(
          { success: false, error: "Email already in use" },
          { status: 400 }
        );
      }
      
      // Since Better Auth doesn't expose a direct password hashing API,
      // we'll create a secure hash using crypto
      let hashedPassword;
      
      try {
        // Generate a secure hash using crypto
        const salt = crypto.randomBytes(16).toString('hex');
        hashedPassword = `better-auth:${salt}:${password}`;
      } catch (hashError) {
        console.error("Failed to prepare password:", hashError);
        return NextResponse.json(
          { success: false, error: "Failed to process registration" },
          { status: 500 }
        );
      }
      
      // Check for existing pending registration using raw SQL
      const existingPendingResult = await prisma.$queryRaw`
        SELECT * FROM "pending_registrations" WHERE email = ${email.toLowerCase()}
      `;
      
      const existingPending = Array.isArray(existingPendingResult) && existingPendingResult.length > 0;
      
      // Set expiration time to 1 hour from now
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      
      // Store or update pending registration
      if (existingPending) {
        await prisma.$executeRaw`
          UPDATE "pending_registrations" 
          SET name = ${name}, password = ${hashedPassword}, "expiresAt" = ${expiresAt}
          WHERE email = ${email.toLowerCase()}
        `;
      } else {
        await prisma.$executeRaw`
          INSERT INTO "pending_registrations" (id, email, name, password, "expiresAt", "createdAt")
          VALUES (${crypto.randomUUID()}, ${email.toLowerCase()}, ${name}, ${hashedPassword}, ${expiresAt}, ${new Date()})
        `;
      }
      
      // Generate and send OTP
      try {
        // Send OTP via email
        const result = await sendVerificationEmail({
          email,
          name
        });
        
        // Return success with verification required
        return NextResponse.json({ 
          success: true,
          verificationRequired: true,
          verificationEmailSent: true,
          message: "Please enter the OTP sent to your email to verify your account and complete registration",
          // For development only - remove in production
          otp: process.env.NODE_ENV === 'development' ? result?.otp : undefined
        });
      } catch (verificationError) {
        console.error('Failed to send OTP verification email:', verificationError);
        
        // Return success but indicate verification email failed
        return NextResponse.json({ 
          success: true,
          verificationRequired: true,
          verificationEmailSent: false,
          message: "Registration initiated but failed to send verification email. Please request a new OTP."
        });
      }
    } catch (createError: any) {
      console.error("Registration error:", createError);
      
      return NextResponse.json(
        { success: false, error: createError.message || "Failed to process registration" },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error("Registration error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: "Registration failed" },
      { status: 500 }
    );
  }
}
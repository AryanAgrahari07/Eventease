import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateOTP, sendOTPVerificationEmail, storeOTP } from "@/lib/auth";
import { prisma } from "@/lib/db";

// Schema for OTP resend
const resendOTPSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = resendOTPSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { success: false, error: "Invalid email address" },
        { status: 400 }
      );
    }
    
    const { email } = validatedData.data;
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      // For security reasons, don't reveal if the user exists or not
      return NextResponse.json(
        { success: true, message: "If the email exists, an OTP has been sent" },
        { status: 200 }
      );
    }
    
    // Check if the user is already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { success: false, error: "Email is already verified" },
        { status: 400 }
      );
    }
    
        // Generate a new OTP, store it, and send it
    const otp = generateOTP();
    
    // Explicitly store the OTP in database
    await storeOTP(email, otp);

    try {
      // Pass the generated OTP to the email function
      await sendOTPVerificationEmail({
        email,
        name: user.name || '',
        otp
      });
      
      return NextResponse.json(
        { 
          success: true, 
          message: "OTP sent successfully",
          // For development only
          otp: process.env.NODE_ENV === 'development' ? otp : undefined 
        },
        { status: 200 }
      );
    } catch (emailError) {
      console.error("Failed to send OTP email:", emailError);
      return NextResponse.json(
        { success: false, error: "Failed to send OTP" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("OTP resend error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to resend OTP" },
      { status: 500 }
    );
  }
}

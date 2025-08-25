import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import nodemailer from "nodemailer";
import { toNextJsHandler } from "better-auth/next-js";
import { PrismaClient } from '@prisma/client';
import { prisma } from "@/lib/db";
import crypto from 'crypto';

// Better Auth uses different parameter structures than what TypeScript expects
// We'll use any here to avoid TypeScript errors with the library's API
type UserType = any;
type RequestType = any;

// Ensure we have the database connection
if (!prisma || !(prisma instanceof PrismaClient)) {
  console.error('Prisma client is not properly initialized');
  throw new Error('Database connection failed');
}

// Initialize SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.OTP_EMAIL?.trim(),
    pass: process.env.OTP_PASSWORD?.replace(/['"]*/g, '').trim()
  },
  tls: {
    rejectUnauthorized: false,
    minVersion: 'TLSv1.2',
  },
});

// Verify SMTP connection on startup
transporter.verify()
  .catch(error => {
    console.error('❌ SMTP Connection Error:', {
      code: error.code,
      message: error.message
    });
    console.warn('⚠️ WARNING: SMTP configuration is invalid. Email verification will not work.');
  });

// Log SMTP configuration status for debugging
if (!process.env.SMTP_HOST || !process.env.OTP_EMAIL || !process.env.OTP_PASSWORD) {
  console.warn('⚠️ WARNING: SMTP configuration is incomplete. Email verification will not work.');
}

// Add debug logging for all auth events
const debugAuth = (message: string, ...args: any[]) => {
  // Debug logging removed for production
};

// Generate a random 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Store OTP for a user in the database
export async function storeOTP(email: string, otp: string): Promise<void> {
  const lowerEmail = email.toLowerCase();
  
  try {
    // Set expiration time to 10 minutes from now
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    
    // Use raw SQL query to handle the OTP storage
    // First check if an OTP record already exists for this email
    const existingOTPs = await prisma.$queryRaw`
      SELECT * FROM "verification_otps" WHERE email = ${lowerEmail}
    `;
    
    if (Array.isArray(existingOTPs) && existingOTPs.length > 0) {
      // Update the existing OTP record
      await prisma.$executeRaw`
        UPDATE "verification_otps" 
        SET otp = ${otp}, "expiresAt" = ${expiresAt}, verified = false 
        WHERE email = ${lowerEmail}
      `;
    } else {
      // Create a new OTP record
      await prisma.$executeRaw`
        INSERT INTO "verification_otps" (id, email, otp, "expiresAt", verified, "createdAt")
        VALUES (${crypto.randomUUID()}, ${lowerEmail}, ${otp}, ${expiresAt}, false, ${new Date()})
      `;
    }
  } catch (error) {
    console.error('Error storing OTP in database:', error);
    throw error;
  }
}

// Verify OTP for a user from the database
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  const lowerEmail = email.toLowerCase();
  
  try {
    // Find the OTP record in the database using raw SQL
    const otpRecords = await prisma.$queryRaw`
      SELECT * FROM "verification_otps" WHERE email = ${lowerEmail}
    `;
    
    const otpRecord = Array.isArray(otpRecords) && otpRecords.length > 0 ? otpRecords[0] : null;
    
    // Check if OTP exists
    if (!otpRecord) {
      return false;
    }
    
    // Check if OTP has expired
    if (new Date(otpRecord.expiresAt) < new Date()) {
      // Delete expired OTP
      await prisma.$executeRaw`
        DELETE FROM "verification_otps" WHERE email = ${lowerEmail}
      `;
      
      return false;
    }
    
    // Check if OTP matches - ensure we're comparing strings
    const storedOtp = String(otpRecord.otp).trim();
    const inputOtp = String(otp).trim();
    
    if (storedOtp !== inputOtp) {
      return false;
    }
    
    // Mark the OTP as verified and update it
    await prisma.$executeRaw`
      UPDATE "verification_otps" SET verified = true WHERE email = ${lowerEmail}
    `;
    return true;
  } catch (error) {
    console.error('Error verifying OTP from database:', error);
    return false;
  }
}

// Helper function to send OTP verification email
export async function sendOTPVerificationEmail({
  email,
  name,
  otp
}: {
  email: string;
  name?: string;
  otp: string;
}) {
  try {
    // Generate OTP if not provided
    const verificationOTP = otp || generateOTP();
    
    // Store the OTP
    if (!otp) {
      await storeOTP(email, verificationOTP);
    }
    
    // Send email via SMTP
    const result = await transporter.sendMail({
      from: process.env.OTP_EMAIL,
      to: email,
      subject: "Verify your EventEase account",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Verify your email address</h1>
          <p>Hello ${name || ''}!</p>
          <p>Thank you for signing up for EventEase! Please use the verification code below to complete your registration:</p>
          <div style="background-color: #f3f4f6; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${verificationOTP}
          </div>
          <p>This verification code will expire in 10 minutes.</p>
          <p>If you did not sign up for EventEase, please ignore this email.</p>
        </div>
      `
    });
    
    return { success: true, messageId: result.messageId, otp: verificationOTP };
  } catch (error) {
    console.error('Failed to send OTP verification email:', error);
    throw error;
  }
};

// Simplified function for sending verification emails
export async function sendVerificationEmail({
  email,
  name
}: {
  email: string;
  name?: string;
}) {
  // Generate a new OTP
  const otp = generateOTP();
  
  // Store the OTP
  await storeOTP(email, otp);
  
  // Send the verification email
  return await sendOTPVerificationEmail({
    email,
    name,
    otp
  });
};

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || "default-secret-for-development",
  url: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  debug: true, // Enable debug mode to see more logs
  database: prismaAdapter(prisma, {
    provider: "postgresql",
    generateId: () => {
      // Ensure crypto is available
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
      }
      // Fallback for environments without crypto.randomUUID
      return Math.random().toString(36).substring(2, 15) + 
             Math.random().toString(36).substring(2, 15);
    }
  }),
  roles: {
    default: "PUBLIC", // Default role for new users
    available: ["ADMIN", "STAFF", "EVENT_OWNER", "PUBLIC"]
  },
  onUserCreate: async (user: any) => {
    // Make sure the user has a role set
    if (!user.role) {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: "PUBLIC" as any }
      });
    }
    return user;
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    disableSignUp: false, // Set to true if you want to disable sign up
    sendResetPassword: async (data: any, request: RequestType) => {
      const { user, url } = data;
      try {
        await transporter.sendMail({
          from: process.env.OTP_EMAIL,
          to: user.email,
          subject: "Reset your EventEase password",
          html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">Reset your password</h1>
            <p>You requested to reset your password for EventEase. Click the link below to set a new password:</p>
            <p><a href="${url}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a></p>
            <p>Or copy and paste this link into your browser:</p>
            <p>${url}</p>
            <p>This link will expire in 1 hour.</p>
            <p>If you did not request a password reset, please ignore this email.</p>
          </div>
        `
      });
      } catch (error) {
        console.error('Failed to send password reset email:', error);
      }
    },
    onPasswordReset: async (data: any, request: RequestType) => {
      // You could send a notification email here if desired
    },
    resetPasswordTokenExpiresIn: 3600, // 1 hour
  },
  emailVerification: {
    sendVerificationEmail: async (data: any, request: RequestType) => {
      // Safety checks to prevent undefined errors
      if (!data) {
        console.error('❌ Verification data is undefined');
        return;
      }
      
      // Extract data with fallbacks
      let { user } = data;
      
      // Determine the recipient email from various possible sources
      const recipientEmail = data.user?.email || data.email || data.body?.email;
      
      // Create a minimal user object if one isn't provided
      if (!user && recipientEmail) {
        user = { email: recipientEmail };
      }
      
      if (!recipientEmail) {
        console.error('❌ Cannot determine recipient email address', data);
        return;
      }
      
      try {
        // Generate a new OTP
        const otp = generateOTP();
        
        // Store the OTP
        await storeOTP(recipientEmail, otp);
        
        // Send the OTP via email
        await sendOTPVerificationEmail({
          email: recipientEmail,
          name: user?.name,
          otp
        });
      } catch (error) {
        console.error('❌ Failed to send OTP verification email:', error);
        
        // Check if this is an SMTP configuration issue
        if (error instanceof Error && error.message?.includes('SMTP')) {
          console.error('🔑 This appears to be an SMTP configuration issue. Check your SMTP settings.');
        }
      }
    }
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24 // 1 day
  }
});

// Export the auth instance for use throughout the application
export const { GET, POST } = toNextJsHandler(auth.handler);
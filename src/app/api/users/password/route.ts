import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, { message: "Current password is required" }),
  newPassword: z.string().min(8, { message: "Password must be at least 8 characters" }),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    const body = await request.json();
    
    // Validate input
    try {
      const validatedData = passwordSchema.parse(body);
      
      // Get user with password
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          password: true
        }
      });
      
      if (!user || !user.password) {
        return NextResponse.json(
          { error: "User not found or has no password set" },
          { status: 404 }
        );
      }
      
      // Verify current password
      const isPasswordValid = await bcrypt.compare(validatedData.currentPassword, user.password);
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        );
      }
      
      // Hash new password
      const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);
      
      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword
        }
      });
      
      return NextResponse.json({ success: true });
    } catch (validationError: any) {
      return NextResponse.json(
        { error: "Validation failed", details: validationError.errors },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Failed to update password:", error);
    return NextResponse.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}

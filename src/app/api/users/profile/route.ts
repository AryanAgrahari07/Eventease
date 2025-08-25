import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  emailNotifications: z.boolean().optional()
});

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    
    // Get user profile data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        emailVerified: true
      }
    });
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    
    // Since we don't have a separate UserPreference model,
    // we'll use a default value for emailNotifications
    // In a real app, you might want to add this model to the schema
    const preferences = { emailNotifications: true };
    
    return NextResponse.json({
      ...user,
      ...preferences
    });
  } catch (error) {
    console.error("Failed to fetch user profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch user profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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
      const validatedData = profileSchema.parse(body);
      
      // Check if email is being changed and if it's already in use
      if (validatedData.email !== session.user.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email: validatedData.email }
        });
        
        if (existingUser && existingUser.id !== userId) {
          return NextResponse.json(
            { error: "Email is already in use" },
            { status: 400 }
          );
        }
      }
      
      // Update user profile
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          name: validatedData.name,
          email: validatedData.email,
          // If email is changed, mark it as unverified
          emailVerified: validatedData.email !== session.user.email ? false : undefined
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          emailVerified: true
        }
      });
      
      // In a real app, we would update user preferences here
      // Since we don't have a UserPreference model, we'll just log the preference
      if (validatedData.emailNotifications !== undefined) {
        // In a real app, you would store this preference in the database
      }
      
      // If email changed, send verification email
      if (validatedData.email !== session.user.email) {
        // This would typically trigger an email verification flow
      }
      
      return NextResponse.json({
        ...updatedUser,
        emailNotifications: validatedData.emailNotifications !== undefined 
          ? validatedData.emailNotifications 
          : true // Default to true if not provided
      });
    } catch (validationError: any) {
      return NextResponse.json(
        { error: "Validation failed", details: validationError.errors },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Failed to update user profile:", error);
    return NextResponse.json(
      { error: "Failed to update user profile" },
      { status: 500 }
    );
  }
}

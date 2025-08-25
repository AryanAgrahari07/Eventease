import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  // Only allow in development mode
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Debug routes only available in development" }, { status: 403 });
  }

  try {
    // Test database connection with a simple query
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    
    return NextResponse.json({
      status: "success",
      message: "Prisma connection successful",
      result
    });
  } catch (error: any) {
    console.error("Prisma connection error:", error);
    
    return NextResponse.json({
      status: "error",
      message: "Prisma connection failed",
      error: {
        name: error.name,
        message: error.message,
        code: error.code
      }
    }, { status: 500 });
  }
}

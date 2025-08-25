import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Only allow in development mode
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Debug routes only available in development" }, { status: 403 });
  }

  const envVars = {
    DATABASE_URL: process.env.DATABASE_URL ? "Set" : "Not set",
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ? "Set" : "Not set",
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ? "Set" : "Not set",
    RESEND_API_KEY: process.env.RESEND_API_KEY ? "Set" : "Not set",
    NODE_ENV: process.env.NODE_ENV,
  };

  return NextResponse.json(envVars);
}

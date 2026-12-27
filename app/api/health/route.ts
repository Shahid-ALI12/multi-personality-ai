import { NextResponse } from "next/server";
import { getProviderStatus } from "@/lib/ai-providers";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "multi-personality-ai",
    version: "0.1.0",
    providers: getProviderStatus(), // booleans only - never returns keys
    timestamp: new Date().toISOString(),
  });
}

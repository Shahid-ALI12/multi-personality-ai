import { NextResponse } from "next/server";
import { PERSONALITIES, PLATFORM_DISCLOSURE } from "@/lib/personalities";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    personalities: PERSONALITIES.map((p) => ({
      id: p.id,
      displayName: p.displayName,
      tagline: p.tagline,
      description: p.description,
      category: p.category,
      icon: p.icon,
      accentColor: p.accentColor,
      communicationTraits: p.communicationTraits,
      knowledgeDomains: p.knowledgeDomains,
      preferredLanguages: p.preferredLanguages,
      transparencyDisclosure: p.transparencyDisclosure,
    })),
    disclaimer: PLATFORM_DISCLOSURE,
  });
}

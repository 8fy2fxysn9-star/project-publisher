import { NextResponse } from "next/server";
import { z } from "zod";
import { generateCampaignOnServer } from "@/lib/server/ai-campaign";
import { requireAuthIfClerkConfigured } from "@/lib/server/auth";

const requestSchema = z.object({
  products: z
    .array(
      z.object({
        name: z.string(),
        sku: z.string(),
        category: z.string(),
        unit: z.string(),
        currentQuantity: z.number(),
        sellingPrice: z.number(),
      }),
    )
    .min(1),
  offerText: z.string().optional().default(""),
  tone: z.enum(["friendly", "direct", "festive"]),
  language: z.enum(["English", "Hindi", "Hinglish"]),
  storeName: z.string().min(1),
});

export async function POST(request: Request) {
  const authResponse = await requireAuthIfClerkConfigured();

  if (authResponse) {
    return authResponse;
  }

  const json = await request.json();
  const parsed = requestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid campaign request.",
      },
      { status: 400 },
    );
  }

  const result = await generateCampaignOnServer(parsed.data);

  return NextResponse.json({
    ok: true,
    ...result,
  });
}

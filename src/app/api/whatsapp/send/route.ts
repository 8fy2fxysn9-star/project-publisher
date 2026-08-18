import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthIfClerkConfigured } from "@/lib/server/auth";
import { sendWhatsAppCampaign } from "@/lib/server/whatsapp";

const requestSchema = z.object({
  campaignId: z.string().min(1),
  message: z.string().trim().min(1),
  attachmentCount: z.number().min(0).optional().default(0),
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
        error: parsed.error.issues[0]?.message ?? "Invalid WhatsApp request.",
      },
      { status: 400 },
    );
  }

  const result = await sendWhatsAppCampaign(parsed.data);

  return NextResponse.json({
    ok: true,
    ...result,
  });
}

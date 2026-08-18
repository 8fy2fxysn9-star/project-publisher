import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    backend: "next-api-routes",
    persistence: "prototype-local-storage",
    auth: {
      provider: "clerk",
      configured: Boolean(
        process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
          process.env.CLERK_SECRET_KEY,
      ),
    },
    ai: {
      provider: "openai",
      configured: Boolean(process.env.OPENAI_API_KEY),
      model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
    },
    whatsapp: {
      provider: "whatsapp-cloud-api",
      configured: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN &&
          process.env.WHATSAPP_PHONE_NUMBER_ID &&
          process.env.WHATSAPP_TEST_RECIPIENT,
      ),
      realSendEnabled: process.env.WHATSAPP_REAL_SEND_ENABLED === "true",
    },
  });
}

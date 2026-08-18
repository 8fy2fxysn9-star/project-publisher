export type WhatsAppSendInput = {
  message: string;
  campaignId: string;
  attachmentCount?: number;
};

export type WhatsAppSendOutput = {
  mode: "simulated" | "real";
  providerMessageId?: string;
  note: string;
};

export async function sendWhatsAppCampaign(
  input: WhatsAppSendInput,
): Promise<WhatsAppSendOutput> {
  const realSendEnabled = process.env.WHATSAPP_REAL_SEND_ENABLED === "true";
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const testRecipient = process.env.WHATSAPP_TEST_RECIPIENT;

  if (!realSendEnabled || !token || !phoneNumberId || !testRecipient) {
    return {
      mode: "simulated",
      note: `Simulated send only${input.attachmentCount ? ` with ${input.attachmentCount} photo attachment${input.attachmentCount === 1 ? "" : "s"}` : ""}. Configure WhatsApp env vars and WHATSAPP_REAL_SEND_ENABLED=true for a real text test send.`,
    };
  }

  const response = await fetch(
    `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: testRecipient,
        type: "text",
        text: {
          preview_url: false,
          body: input.message,
        },
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    return {
      mode: "simulated",
      note: `WhatsApp real send failed, so prototype stayed simulated. Provider response: ${errorText.slice(0, 240)}`,
    };
  }

  const data = (await response.json()) as {
    messages?: Array<{ id?: string }>;
  };

  return {
    mode: "real",
    providerMessageId: data.messages?.[0]?.id,
    note: "Real WhatsApp test message accepted by Cloud API. Marketing production sends still need approved templates and consent.",
  };
}

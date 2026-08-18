# V1 Backend And Integrations

## Current Backend

The prototype backend runs inside the same Next.js application as the frontend.

Local URL:

```text
http://127.0.0.1:3000
```

Backend routes:

| Route | Purpose | Current Behavior |
| --- | --- | --- |
| `/api/health` | Reports backend, auth, AI, and WhatsApp configuration status. | Always available. |
| `/api/campaigns/generate` | Generates WhatsApp-style advertising copy. | Uses OpenAI when configured; otherwise deterministic fallback. |
| `/api/whatsapp/send` | Sends or simulates a campaign message. | Simulated by default; real test send only when WhatsApp env vars are configured. |

## Persistence

V1 still uses browser local storage for prototype inventory, sales, stock movements, and campaign history.

This is intentional for the fast prototype. Production should replace this with PostgreSQL and server-side repositories.

## Clerk Auth

Clerk is installed and wired as an optional integration.

When these environment variables exist, the app enables Clerk provider support and backend API resources require a signed-in Clerk user:

```text
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

Without those values, the prototype runs in demo-owner mode.

## OpenAI Campaign Generation

The campaign generator calls the backend route first:

```text
POST /api/campaigns/generate
```

If `OPENAI_API_KEY` exists, the backend calls OpenAI. If the API key is missing or the request fails, the backend returns a deterministic fallback message so the prototype still works.

```text
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5-mini
```

## WhatsApp Business Integration

The WhatsApp boundary is intentionally safe.

By default:

- No real WhatsApp message is sent.
- No customer phone number is collected in the UI.
- Campaign photo attachments are local preview-only files.
- The campaign is recorded as simulated.

For a controlled test send, configure:

```text
WHATSAPP_REAL_SEND_ENABLED=true
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_TEST_RECIPIENT=
```

Important production rule:

- Free-form AI advertising drafts are not the same as approved WhatsApp marketing templates.
- V1 photo attachments are not uploaded to WhatsApp or object storage.
- Production marketing sends require customer consent, approved templates where required, opt-out handling, provider webhooks, and audit logs.

## Environment File

Use `.env.example` as the setup template.

Never commit real API keys, Clerk secrets, WhatsApp access tokens, or customer phone numbers.

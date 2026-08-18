# V1 Product Architecture

## Architecture Goals

V1 should be simple enough to build in roughly 10 hours while still keeping the product logic trustworthy.

The main goals are:

- Keep inventory, sales, and campaign rules outside UI components.
- Make calculations deterministic and easy to test.
- Support realistic seed data.
- Allow optional browser persistence without requiring a production database.
- Leave a clear path to authentication, PostgreSQL, and real WhatsApp integration later.
- Clearly separate prototype behavior from production behavior.

## V1 System Diagram

```mermaid
flowchart TB
  U[Store owner] --> UI[Next.js App Router UI]
  UI --> AS[Application services]
  AS --> D[Domain rules and calculations]
  AS --> R[Prototype repository]
  R --> S[Seed data]
  R --> L[Optional local storage]
  AS --> CG[Campaign generator]
  CG --> FB[Deterministic fallback]
  CG --> AI[Optional server-side AI endpoint]
  AS --> W[Simulated WhatsApp boundary]
```

## Technology Choices And Reasons

| Technology | Use | Reason |
| --- | --- | --- |
| Next.js App Router | Application framework | Supports modern routing, server endpoints, and Vercel deployment. |
| React | UI components | Fits interactive dashboard, forms, and previews. |
| TypeScript | Type safety | Helps protect product, sale, and campaign data shapes. |
| Tailwind CSS | Styling | Fast prototype styling with responsive utilities. |
| Zod | Validation | Shared validation for product, sale, and campaign inputs. |
| Lucide icons | UI icons | Lightweight, consistent icon set. |
| Recharts | Simple charts | Enough for sales trend and dashboard visuals. |
| Small component system | Forms, buttons, cards, dialogs | Keeps UI consistent without overbuilding. |
| Seeded prototype repository | Data access | Fast development and reliable demo data. |
| Optional OpenAI endpoint | Campaign generation | Allows real AI text generation when configured. |
| Vercel | Deployment | Natural deployment target for Next.js. |

The current repository already includes Next.js 16.3.1, React 19.2.8, TypeScript 5, Tailwind CSS 4, and ESLint 9. Zod, Lucide icons, and Recharts are proposed V1 additions.

## Application Layers

```mermaid
flowchart LR
  P[Presentation layer] --> A[Application service layer]
  A --> D[Domain layer]
  A --> R[Repository layer]
```

### 1. Presentation Layer

Responsible for:

- Pages and layouts.
- Forms, lists, cards, charts, dialogs, and navigation.
- Calling application services.
- Showing validation messages and loading states.
- Labelling simulated behavior clearly.

The presentation layer must not directly calculate financial summaries or mutate stock.

### 2. Application Service Layer

Responsible for:

- Use cases such as add product, edit product, receive stock, complete sale, and create campaign.
- Calling validation.
- Coordinating repository updates.
- Ensuring inventory changes create stock movements.
- Returning view-ready data to the UI.

### 3. Domain Layer

Responsible for:

- Product stock status.
- Revenue, estimated cost, and estimated gross profit calculations.
- Inventory value calculations.
- Sale completion rules.
- Overselling prevention.
- Campaign state rules.

### 4. Repository Layer

Responsible for:

- Loading seed data.
- Reading and writing prototype state.
- Optional browser local storage persistence.
- Resetting demo data.
- Later replacement with API calls or database-backed repositories.

## Suggested Source-Folder Structure

```text
src/
  app/
    page.tsx
    inventory/
      page.tsx
    sales/
      page.tsx
    campaigns/
      page.tsx
    api/
      generate-campaign/
        route.ts
  components/
    app-shell/
    dashboard/
    inventory/
    sales/
    campaigns/
    ui/
  lib/
    application/
      inventory-service.ts
      sales-service.ts
      campaign-service.ts
      dashboard-service.ts
    domain/
      product.ts
      sale.ts
      stock-movement.ts
      campaign.ts
      calculations.ts
    repositories/
      prototype-store.ts
      local-storage-store.ts
    seed/
      demo-store.ts
      demo-products.ts
    validation/
      product-schema.ts
      sale-schema.ts
      campaign-schema.ts
```

## Proposed Routes

| Route | Purpose |
| --- | --- |
| `/` | Dashboard with daily summary, recent sales, trend, and quick actions. |
| `/inventory` | Product list, search, filters, add/edit product, receive stock. |
| `/sales` | Record sale and view recent sale history. |
| `/campaigns` | Generate, edit, approve, simulate send, and view campaign history. |
| `/api/generate-campaign` | Optional server-side AI endpoint for promotional text. |

## State-Management Strategy

V1 can use a simple client-side store or React state backed by a prototype repository. The repository should expose clear operations rather than raw mutation.

Recommended operations:

- `listProducts`
- `createProduct`
- `updateProduct`
- `receiveStock`
- `completeSale`
- `listSales`
- `getDashboardSummary`
- `generateCampaignDraft`
- `approveCampaign`
- `simulateSendCampaign`
- `resetDemoData`

If browser persistence is used, the repository should load seeded data first and then hydrate from local storage when available.

## Campaign-Generation Mechanism

The campaign service should accept:

- Selected products.
- Optional offer or discount.
- Tone.
- Language.
- Store context.

It should return:

- Draft message text.
- Product references.
- Generation source, such as fallback or AI.
- Clear status requiring owner review.

## Deterministic Fallback Campaign Generator

The fallback generator should create useful text without any external API.

Example inputs:

| Input | Example |
| --- | --- |
| Products | Asian Paints Tractor Emulsion, PVC Pipe 1 inch |
| Offer | 5 percent off this week |
| Tone | Friendly |
| Language | Hinglish |

Example behavior:

- Mention the store offer.
- Mention selected product names.
- Keep the message short.
- Avoid claiming scarcity unless stock data supports it.
- End with a simple visit or contact prompt.
- Mark the message as generated by prototype fallback.

## Optional Server-Side AI Generator

If an API key is configured, `/api/generate-campaign` can call a server-side AI model. The endpoint should:

- Never expose API keys to the browser.
- Validate request input.
- Refuse real phone numbers.
- Return editable text only.
- Never send messages.
- Fall back to deterministic generation on failure.

## WhatsApp Integration Boundary

V1 has no real WhatsApp Business integration.

The WhatsApp boundary is:

```mermaid
flowchart LR
  A[Generated draft] --> B[Owner edits]
  B --> C[Owner approves]
  C --> D[Simulated send]
  D --> E[Campaign history marked simulated]
```

V1 must not:

- Connect a WhatsApp Business account.
- Store real customer phone numbers.
- Send real messages.
- Claim delivery, read, or reply statistics.

## Security Rules

- Do not collect real customer phone numbers in V1.
- Do not expose API keys in client-side code.
- Treat campaign text as owner-reviewed content, not auto-sent content.
- Keep prototype data clearly separate from production claims.
- In production, store provider tokens server-side with encryption.
- In production, add audit logs for stock changes, sale completion, and message sends.

## Prototype Architecture Vs Production Architecture

| Area | V1 Prototype | Production Evolution |
| --- | --- | --- |
| Auth | Simulated owner | Real authentication and staff roles. |
| Storage | Seed data and optional local storage | PostgreSQL with migrations and backups. |
| Tenancy | One demo store | Store-based multi-tenancy. |
| Jobs | None | Background queue for messaging and sync. |
| WhatsApp | Simulated send | WhatsApp Cloud API integration. |
| Tokens | None or server env only | Encrypted provider tokens. |
| Customers | No real customer database | Opt-in and opt-out records. |
| Observability | Basic errors | Monitoring, audit logs, and alerts. |

## Production Evolution Diagram

```mermaid
flowchart TB
  U[Authenticated users] --> APP[Next.js application]
  APP --> API[Server application services]
  API --> DB[(PostgreSQL)]
  API --> Q[Background job queue]
  API --> TOK[Encrypted provider tokens]
  Q --> WA[WhatsApp Cloud API]
  WA --> WH[Webhooks]
  WH --> API
  API --> AUD[Audit logs]
  API --> MON[Monitoring]
```

Production architecture should add authentication, PostgreSQL, store-based multi-tenancy, background jobs, WhatsApp Cloud API, encrypted provider tokens, opt-in and opt-out records, webhooks, audit logs, and monitoring.

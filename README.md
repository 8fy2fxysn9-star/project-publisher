# Project Publisher

Project Publisher is the working title for a planned AI-assisted, mobile-friendly inventory, sales, and WhatsApp marketing dashboard for hardware stores in India.

The current repository contains the Next.js foundation. The V1 product implementation is the next step; the features described below are the intended V1 scope, not a claim that the application already implements them.

## Product Notice

The repository is currently named **Project Publisher** because the original idea was an AI project generator with GitHub and LinkedIn publishing. The product has now been repositioned.

The V1 product is:

> An AI-assisted, mobile-friendly inventory, sales, and WhatsApp marketing dashboard for hardware stores in India.

## Problem And Target User

Many small hardware-store owners in India track sales, stock, and customer promotions through notebooks, spreadsheets, memory, billing tools, and WhatsApp. This creates daily uncertainty:

| Question | Why It Matters |
| --- | --- |
| What did I sell today? | The owner needs a fast daily view without complex reporting. |
| How much revenue and estimated gross profit did I make? | The owner needs simple business visibility, not accounting-grade finance. |
| Which products are low or out of stock? | Hardware stores carry many small items that are easy to miss. |
| What stock should I reorder? | Reordering decisions should be quick and visible. |
| Which products can I promote? | Slow-moving or available products can be pushed through WhatsApp. |
| How can I quickly create a WhatsApp message? | The owner needs editable promotional text, not a fully automated sender. |

The primary user is an Indian hardware-store owner or manager who often works from a mobile phone, wants fast data entry, and must remain in control of any customer communication.

## V1 Objective

Build a 10-hour prototype that demonstrates the core store workflow:

```mermaid
flowchart LR
  A[Inventory] --> B[Record sale]
  B --> C[Reduce stock]
  C --> D[Update dashboard and estimated profit]
  D --> E[Identify product to promote]
  E --> F[Generate WhatsApp campaign]
  F --> G[Owner reviews and edits]
  G --> H[Simulated send]
```

## Core Features

### Dashboard

- Today's revenue in INR.
- Today's number of sales.
- Estimated gross profit.
- Inventory purchase-value estimate.
- Low-stock and out-of-stock counts.
- Recent sales.
- Simple sales trend.
- Low-stock attention list.
- Quick actions for inventory, sales, and campaigns.

### Inventory

- Realistic seeded hardware-store products.
- Product search by name or SKU.
- Filters by category and stock status.
- Add and edit product flows.
- Product details.
- Record newly received stock.
- Current quantity and minimum stock level.
- In-stock, low-stock, and out-of-stock states.

### Sales

- Create a sale with one or more products.
- Search and add products.
- Select quantities.
- Calculate line totals and sale total.
- Prevent selling more than available stock.
- Automatically reduce stock after completion.
- Calculate estimated cost and estimated gross profit.
- Show recent sales history.
- Create stock-movement history.

### WhatsApp Marketing Prototype

- Select one or more products.
- Enter an optional offer or discount.
- Choose tone and language.
- Generate promotional text.
- Show an editable WhatsApp-style preview.
- Require explicit owner approval.
- Confirm a simulated send.
- Show campaign history.

The V1 must never claim that a real WhatsApp message was delivered.

## Honest Prototype Boundaries

The following are simulated, local, or prototype-only in V1:

| Area | V1 Boundary |
| --- | --- |
| Authentication | Simulated demo owner only. |
| Database | Seeded prototype data with optional browser persistence such as local storage. |
| AI generation | Deterministic fallback text when no API key is configured. |
| WhatsApp connection | No real WhatsApp Business account connection. |
| Message delivery | Simulated send only. |
| Delivery analytics | Delivery, read, and reply statistics are simulated or omitted. |
| Customer data | The prototype must not collect real customer phone numbers. |

## Product Rules

- The prototype has one demo store, one owner, and one inventory location.
- Currency is INR.
- Product SKU must be unique.
- Prices and quantities cannot be negative.
- A completed sale cannot reduce inventory below zero.
- Every inventory change creates a stock-movement record.
- Historical sale items capture product name, SKU, unit, purchase price, and selling price at the time of sale.
- Inventory value equals current quantity multiplied by purchase price.
- Revenue equals quantity sold multiplied by captured selling price.
- Estimated cost equals quantity sold multiplied by captured purchase price.
- Estimated gross profit equals revenue minus estimated cost.
- Estimated gross profit is not accounting profit and must be labelled honestly.
- Out of stock means quantity equals zero.
- Low stock means quantity is above zero but less than or equal to the minimum level.
- In stock means quantity is greater than the minimum level.
- WhatsApp content always requires owner review.
- The prototype must not collect real customer phone numbers.

## Proposed Stack

The repository currently uses:

| Area | Current Package |
| --- | --- |
| Framework | Next.js 16.3.1 with App Router |
| UI runtime | React 19.2.8 and React DOM 19.2.8 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Linting | ESLint 9 with `eslint-config-next` 16.3.1 |
| Package manager | pnpm 11.7.0 |

Planned V1 additions:

- Zod for validation.
- Lucide icons.
- Recharts for lightweight charts.
- A small controlled component system, optionally using shadcn/ui patterns.
- Seeded prototype repository with optional browser persistence.
- Optional server-side OpenAI endpoint for campaign generation.
- Vercel deployment.

## Suggested Source Structure

```text
src/
  app/
    page.tsx
    inventory/
    sales/
    campaigns/
    api/
      generate-campaign/
  components/
    app-shell/
    dashboard/
    inventory/
    sales/
    campaigns/
    ui/
  lib/
    application/
    domain/
    repositories/
    seed/
    validation/
```

The UI should call application services. It should not directly calculate financial summaries or mutate stock.

## Documentation

- [V1 Scope](docs/V1_SCOPE.md)
- [V1 Product Requirements](docs/V1_PRODUCT_REQUIREMENTS.md)
- [V1 Product Architecture](docs/V1_PRODUCT_ARCHITECTURE.md)
- [V1 Database Design](docs/V1_DATABASE_DESIGN.md)
- [V1 User Flows](docs/V1_USER_FLOWS.md)
- [V1 Roadmap](docs/V1_ROADMAP.md)
- [V1 Backend And Integrations](docs/V1_BACKEND_INTEGRATIONS.md)
- [Emergent Frontend Brief](docs/EMERGENT_FRONTEND_BRIEF.md)

## Local Setup

Use pnpm because `package.json` declares `pnpm@11.7.0`.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Development Commands

```bash
pnpm dev
```

Starts the local development server.

```bash
pnpm lint
```

Runs ESLint.

```bash
pnpm build
```

Creates a production build.

```bash
pnpm start
```

Runs the production server after a successful build.

## Definition Of Done

V1 is done when:

- The dashboard answers the six primary owner questions.
- Seeded inventory data appears realistic for an Indian hardware store.
- The owner can add, edit, search, filter, and inspect products.
- The owner can receive stock and record sales.
- Sales reduce inventory and create stock movements.
- Overselling is blocked.
- Revenue, estimated cost, and estimated gross profit use captured sale snapshots.
- Low-stock and out-of-stock states are visible.
- The owner can generate, edit, approve, and simulate sending a WhatsApp campaign.
- The app is usable on mobile.
- Prototype-only behavior is labelled honestly.
- Lint and production build pass.

## Current Implementation Status

The repository currently contains a fresh Next.js foundation with the package versions listed above. Product-specific application code, domain logic, seeded store data, charts, validation, and campaign-generation flows still need to be implemented.

## Roadmap Summary

V1 should be built as a focused 10-hour prototype: foundation and domain first, then dashboard, inventory, sales, campaign generation, UX hardening, and deployment handoff. Later phases should add validated pilot features, operational inventory depth, real WhatsApp integration, and recommendation intelligence.

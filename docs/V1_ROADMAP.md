# V1 Roadmap

## 10-Hour Implementation Plan

V1 is intentionally scoped for a fast prototype. The goal is to demonstrate the locked workflow, not to build production inventory software.

```mermaid
flowchart LR
  A[0-1 Foundation and domain] --> B[1-2.5 Shell and dashboard]
  B --> C[2.5-4.5 Inventory]
  C --> D[4.5-6.5 Sales]
  D --> E[6.5-8 Campaign prototype]
  E --> F[8-9 UX hardening]
  F --> G[9-10 Testing and handoff]
```

## Roadmap Principles

- Build the owner workflow before building polish.
- Keep all product logic in domain and application-service code, not in UI components.
- Use realistic seeded hardware-store data from the beginning.
- Treat mobile as the primary screen size.
- Label all prototype-only behavior honestly.
- Do not build real WhatsApp delivery in V1.
- Do not collect real customer phone numbers in V1.
- Prefer a reliable deterministic campaign generator over a fragile AI-only flow.

## Critical Path

The prototype is successful only if this path works end to end:

```mermaid
flowchart TD
  A[Seed inventory] --> B[Dashboard shows current store state]
  B --> C[Owner records sale]
  C --> D[Sale validates stock]
  D --> E[Stock reduces and movement is recorded]
  E --> F[Dashboard revenue and estimated gross profit update]
  F --> G[Owner selects products for campaign]
  G --> H[Campaign text is generated]
  H --> I[Owner edits and approves]
  I --> J[Simulated send is recorded]
```

Anything outside this path is secondary.

## Release Gates

| Gate | Required Before Moving On |
| --- | --- |
| Domain gate | Product, sale, stock movement, campaign, and calculation logic are defined and usable. |
| Dashboard gate | The dashboard reads from the same data source that sales and inventory update. |
| Inventory gate | Products can be searched, filtered, added, edited, and restocked. |
| Sales gate | A completed sale cannot oversell and always creates stock movements. |
| Campaign gate | Owner can generate, edit, approve, and simulate send without real WhatsApp delivery. |
| Handoff gate | Mobile demo works, lint passes, build passes, and prototype boundaries are visible. |

## Feature Priority Map

| Priority | Must Exist In V1 | Can Be Simplified | Must Not Be Built In V1 |
| --- | --- | --- | --- |
| Dashboard | Revenue, sales count, estimated gross profit, inventory value, low-stock counts | Trend chart styling | Accounting-grade profit and loss |
| Inventory | Seed data, add, edit, search, filters, receive stock, stock status | Product detail layout | CSV import, barcode scanning |
| Sales | Multi-product sale, totals, stock validation, stock reduction, sale snapshots | Receipt view | Returns, refunds, GST invoices |
| Campaigns | Product selection, offer, tone, language, generated text, edit, approve, simulated send | Campaign analytics | Real WhatsApp delivery |
| Persistence | Seeded data with optional local storage | Reset flow location | Production database |
| User model | One demo store and owner | Demo owner name | Staff roles and permissions |

## Hour 0-1: Foundation And Domain

### Tasks

- Confirm current Next.js, React, TypeScript, Tailwind, and package manager setup.
- Add planned dependencies if implementation begins: Zod, Lucide icons, and Recharts.
- Define product, sale, sale item, stock movement, and campaign types.
- Create realistic seeded hardware-store products.
- Implement calculation helpers for revenue, estimated cost, estimated gross profit, inventory value, and stock status.
- Add validation schemas.
- Create an application-service boundary so UI code calls use cases instead of mutating data directly.
- Decide whether local storage will be enabled immediately or added after the core flow works.

### Exit Condition

Domain rules and seed data exist, and calculations can be used by application services.

Minimum demo evidence:

- At least 15 realistic products exist.
- At least three stock states are represented: in stock, low stock, and out of stock.
- Calculation helpers return correct values for one sample sale.
- Stock status is derived from quantity and minimum stock level.

### Can Be Cut If Time Runs Short

- Supplier names.
- Extra product categories.
- Rich validation messages.
- Local storage during the first pass.

## Hour 1-2.5: Application Shell And Dashboard

### Tasks

- Build mobile-friendly app shell.
- Add navigation for Dashboard, Inventory, Sales, and Campaigns.
- Build dashboard summary cards.
- Add recent sales list.
- Add low-stock attention list.
- Add simple sales trend with Recharts.
- Add quick actions.
- Show current implementation honestly as a prototype.
- Make cards stack cleanly on mobile.

### Exit Condition

The dashboard answers the daily owner questions using seeded or repository-backed data.

Minimum demo evidence:

- Dashboard has no horizontal scrolling on mobile.
- Today's revenue and estimated gross profit come from sale data.
- Low-stock and out-of-stock counts match product data.
- Quick actions take the owner to the right flow.

### Can Be Cut If Time Runs Short

- Chart polish.
- Large-screen layout refinements.
- Secondary dashboard cards.
- Complex date filtering.

## Hour 2.5-4.5: Inventory

### Tasks

- Build product list.
- Add search by product name or SKU.
- Add category and stock-status filters.
- Build add-product form.
- Build edit-product flow.
- Build product details view.
- Build receive-stock action.
- Create stock movements for stock changes.
- Keep SKU uniqueness enforced in the application service.
- Use plain unit labels such as piece, box, packet, kilogram, litre, metre, roll, bucket, set, and bag.

### Exit Condition

The owner can find products, add products, edit products, receive stock, and see stock states.

Minimum demo evidence:

- Searching by SKU finds the correct product.
- Filtering by low stock shows only low-stock products.
- Adding a duplicate SKU is blocked.
- Receiving stock changes quantity and creates a movement.

### Can Be Cut If Time Runs Short

- Product detail drawer polish.
- Supplier display.
- Multi-filter combinations beyond the basics.
- Bulk edit.

## Hour 4.5-6.5: Sales

### Tasks

- Build sale creation screen.
- Add product search and add-to-sale behavior.
- Add quantity controls.
- Calculate line totals and sale totals.
- Prevent selling more than available stock.
- Complete sale through an application service.
- Capture sale item snapshots.
- Reduce stock.
- Create stock movements.
- Show recent sales history.
- Update dashboard summary from completed sales.
- Preserve historical product name, SKU, unit, purchase price, and selling price on sale items.

### Exit Condition

The owner can complete a multi-product sale and see stock, dashboard totals, and history update.

Minimum demo evidence:

- One sale can include at least two products.
- Sale total equals the sum of line totals.
- Estimated gross profit equals revenue minus estimated cost.
- Attempting to sell more than available stock is blocked.
- Completing the sale reduces each product quantity correctly.

### Can Be Cut If Time Runs Short

- Detailed sale receipt view.
- Advanced sale filtering.
- Sale search.
- Discount handling.

## Hour 6.5-8: Campaign Prototype

### Tasks

- Build campaign product selection.
- Add optional offer or discount input.
- Add tone and language controls.
- Implement deterministic fallback generator.
- Optionally add server-side AI endpoint.
- Show editable WhatsApp-style preview.
- Require owner approval.
- Implement simulated send confirmation.
- Add campaign history.
- Label fallback generation and simulated send clearly.
- Avoid storing or asking for real customer phone numbers.

### Exit Condition

The owner can generate, edit, approve, and simulate sending a WhatsApp-style campaign.

Minimum demo evidence:

- Campaign can be generated with no API key.
- Generated text mentions selected products.
- Owner can edit the preview.
- Simulated send is blocked until approval.
- Campaign history says simulated sent, not delivered.

### Can Be Cut If Time Runs Short

- Optional AI endpoint.
- Multiple language variants.
- Campaign history filters.
- Campaign performance metrics.

## Hour 8-9: UX Hardening

### Tasks

- Improve mobile spacing and touch targets.
- Add empty states.
- Add loading states where useful.
- Add success confirmations.
- Add validation-error states.
- Add unexpected-error recovery messages.
- Make simulated WhatsApp labels clear.
- Check that estimated gross profit is labelled honestly.
- Tighten mobile layouts for dashboard, inventory, sale entry, and campaign preview.
- Confirm buttons and form controls are touch-friendly.

### Exit Condition

The main workflow feels smooth on mobile and does not overclaim prototype behavior.

Minimum demo evidence:

- A new user can follow the five-minute demo without reading documentation.
- Error messages explain what to do next.
- No primary action is hidden behind unclear labels.
- Prototype-only features are labelled near the action, not only in docs.

### Can Be Cut If Time Runs Short

- Animation.
- Extra helper text.
- Desktop-specific refinements.
- Secondary empty-state illustrations.

## Hour 9-10: Testing, Build, Deployment, And Handoff

### Tasks

- Run lint.
- Run production build.
- Manually test the five-minute demonstration flow.
- Test overselling prevention.
- Test receive-stock movement creation.
- Test campaign approval before simulated send.
- Verify mobile layout.
- Prepare deployment notes.
- Deploy to Vercel if requested and configured.
- Record known prototype limitations in the handoff notes.

### Exit Condition

The prototype can be demonstrated end to end and the implementation status is clear.

Minimum demo evidence:

- The five-minute demo flow works from a clean data state.
- Lint passes.
- Production build passes.
- Known simulated behavior is visible in the UI.

### Can Be Cut If Time Runs Short

- Deployment.
- Non-critical visual polish.
- Extra test data.

## Build Sequence For The Next Implementation Pass

Use this sequence when coding starts:

| Step | Output | Why It Comes Here |
| --- | --- | --- |
| 1 | Domain types and seed data | Every screen needs the same product and sale definitions. |
| 2 | Calculation helpers | Dashboard, sales, and inventory all depend on shared calculations. |
| 3 | Prototype repository | Prevents each screen from inventing its own data access. |
| 4 | Application services | Keeps sale completion and stock mutation outside UI components. |
| 5 | App shell | Gives the prototype a navigable shape early. |
| 6 | Dashboard | Creates immediate demo value and exposes data issues quickly. |
| 7 | Inventory | Enables stock changes before sales are built. |
| 8 | Sales | Proves the core business rules. |
| 9 | Campaigns | Adds the AI-assisted marketing story after inventory and sales are real. |
| 10 | Hardening | Makes the demo reliable and mobile-friendly. |

## Data Needed For A Strong Demo

Seed data should include:

- Paint products, such as emulsion paint, primer, brush, roller, and putty.
- Plumbing products, such as PVC pipe, elbow joint, tap, valve, and solvent.
- Electrical products, such as wire roll, switch, socket, tape, and LED bulb.
- Fasteners, such as screws, nails, wall plugs, and bolts.
- Tools, such as hammer, screwdriver set, measuring tape, spanner set, and drill bits.
- Mixed stock states: healthy stock, low stock, and out of stock.
- Purchase prices and selling prices that produce believable estimated gross profit.

The demo should start with enough variety to make search, filters, sales, low-stock alerts, and campaigns feel real.

## V1 Risk Register

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Too much time spent on UI polish | Core sale and stock rules may be unfinished | Build domain and services first, then make the UI usable. |
| Campaign flow depends only on AI | Demo can fail without an API key | Implement deterministic fallback before optional AI endpoint. |
| Dashboard calculates separately from sales | Numbers can drift | Put calculations in shared domain helpers. |
| UI mutates product quantity directly | Stock movements can be missed | Force stock changes through application services. |
| Simulated WhatsApp wording is unclear | User may think real messages were sent | Label preview, approval, and history as simulated. |
| Mobile layout is tested too late | Main user experience may feel broken | Check mobile after each major screen. |

## What To Defer Aggressively

These should be postponed even if they sound useful:

- Real WhatsApp Cloud API.
- Customer phone-number storage.
- Customer consent management.
- GST invoices.
- Returns and refunds.
- Barcode scanning.
- CSV or Excel import.
- Multi-store support.
- Staff roles.
- Supplier workflows.
- Accounting-grade reports.

## Critical Testing Checklist

| Area | Test |
| --- | --- |
| Dashboard | Today's revenue updates after sale completion. |
| Dashboard | Estimated gross profit updates after sale completion. |
| Dashboard | Low-stock and out-of-stock counts match inventory. |
| Inventory | Product search works by name and SKU. |
| Inventory | Category and stock-status filters work. |
| Inventory | Duplicate SKU is rejected. |
| Inventory | Negative prices and quantities are rejected. |
| Inventory | Receive stock increases quantity and creates movement. |
| Sales | Multi-product sale calculates totals correctly. |
| Sales | Sale item snapshots preserve name, SKU, unit, purchase price, and selling price. |
| Sales | Overselling is blocked. |
| Sales | Completing a sale reduces stock and creates movements. |
| Campaigns | Campaign text can be generated without an API key. |
| Campaigns | Owner can edit generated text. |
| Campaigns | Simulated send requires approval. |
| Campaigns | Campaign history labels simulated sends clearly. |
| Mobile | Main flows are usable on phone-sized screens. |

## Demo Script

Use this script for handoff or stakeholder review:

1. Open the dashboard and show today's revenue, sales count, estimated gross profit, inventory value, and low-stock counts.
2. Open Inventory and filter for low-stock products.
3. Receive stock for one low-stock product and show the updated quantity.
4. Open Sales and create a sale with two products.
5. Try to oversell one product, show the validation message, then correct the quantity.
6. Complete the sale and show stock reduction.
7. Return to the dashboard and show updated revenue and estimated gross profit.
8. Open Campaigns and select one or two products.
9. Generate WhatsApp-style text with an offer.
10. Edit the message, approve it, and confirm simulated send.
11. Show campaign history with the simulated label.

## Post-Prototype Phase 1: Validated Pilot

Goal: learn whether store owners find the workflow useful.

Possible work:

- Pilot with a small number of stores.
- Improve mobile sales entry.
- Add better reorder prompts.
- Add stronger local persistence or hosted database.
- Collect feedback on language, tone, and dashboard terms.
- Measure whether owners trust estimated gross profit.

Release gate:

- At least three store owners can complete the demo workflow and explain what value they would expect from the product.

## Phase 2: Operational Inventory

Goal: make inventory reliable enough for daily use.

Possible work:

- PostgreSQL persistence.
- Authentication.
- Store-based multi-tenancy.
- Staff roles and permissions.
- CSV or Excel import.
- Purchase orders.
- Supplier-management workflows.
- Returns and refunds.
- Audit logs.

Release gate:

- A pilot store can use inventory and sales tracking for real daily operations without losing data.

## Phase 3: Real WhatsApp Integration

Goal: safely move from simulated campaigns to real messaging.

Possible work:

- WhatsApp Cloud API integration.
- Server-side encrypted provider tokens.
- Customer database.
- Customer consent and opt-out management.
- Approved WhatsApp marketing templates.
- Background messaging jobs.
- Webhooks for delivery, read, and reply events.
- Monitoring and failure handling.

Release gate:

- Real messaging works only for opted-in customers, with approved templates and clear delivery audit history.

## Phase 4: Intelligence And Recommendations

Goal: help the owner make better decisions.

Possible work:

- Reorder recommendations.
- Slow-moving product detection.
- Promotion suggestions.
- Seasonal campaign ideas.
- Margin-aware recommendations.
- Demand trend summaries.
- Stockout risk alerts.

Release gate:

- Recommendations are explainable, useful to owners, and based on trustworthy stock and sales data.

## Product-Validation Questions

- Does the owner understand "estimated gross profit" and trust the label?
- Is the sale entry flow faster than the owner's current method?
- Which stock fields are essential during a busy shop day?
- Does the low-stock threshold match how owners think about reordering?
- Which languages and tones are actually useful for WhatsApp campaigns?
- Would owners review every message before sending?
- What customer-consent workflow would be acceptable before real WhatsApp integration?
- Which integrations matter first: billing, inventory import, WhatsApp, or accounting?

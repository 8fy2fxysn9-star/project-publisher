# V1 Scope

## Goal

V1 is a 10-hour prototype of an AI-assisted, mobile-friendly inventory, sales, and WhatsApp marketing dashboard for hardware stores in India.

The prototype should help the owner answer six daily questions:

1. What did I sell today?
2. How much revenue and estimated gross profit did I make?
3. Which products are low or out of stock?
4. What stock should I reorder?
5. Which products can I promote to customers?
6. How can I quickly create a WhatsApp marketing message?

## Target User

The primary user is an Indian hardware-store owner or manager who:

- Often uses a mobile phone while running the shop.
- Wants simple language and fast data entry.
- May currently use notebooks, spreadsheets, billing software, memory, or WhatsApp.
- Needs operational visibility without complex accounting terminology.
- Must remain in control of anything sent to customers.

## Success Criteria

| Criterion | V1 Target |
| --- | --- |
| Daily visibility | Owner can see today's revenue, sales count, and estimated gross profit. |
| Inventory awareness | Owner can see low-stock and out-of-stock products quickly. |
| Sales flow | Owner can record a sale with one or more products and reduce stock. |
| Stock integrity | The app prevents inventory from going below zero. |
| Promotion support | Owner can create an editable WhatsApp-style campaign message. |
| Honesty | Simulated features are clearly labelled as prototype-only. |
| Mobile usability | Main workflows are comfortable on a phone-sized screen. |

## Included Functionality

### Dashboard

- Today's revenue.
- Today's number of sales.
- Estimated gross profit.
- Inventory purchase-value estimate.
- Low-stock and out-of-stock counts.
- Recent sales.
- Simple sales trend.
- Low-stock attention list.
- Quick actions.

### Inventory

- Realistic seeded hardware-store products.
- Product search by name or SKU.
- Category filter.
- Stock-status filter.
- Add product.
- Edit product.
- Product details.
- Record newly received stock.
- Current quantity.
- Minimum stock level.
- In-stock, low-stock, and out-of-stock states.

### Sales

- Create a sale with one or more products.
- Search and add products to the sale.
- Select quantities.
- Calculate line totals and sale total.
- Prevent selling more than available stock.
- Reduce stock after completion.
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

## Simulated Functionality

| Feature | V1 Behavior |
| --- | --- |
| Authentication | One simulated demo owner. |
| Production database | Seeded data and optional browser persistence. |
| AI generation | Deterministic fallback if no API key is configured. |
| WhatsApp Business connection | No real provider connection. |
| WhatsApp delivery | Simulated send confirmation only. |
| Delivery analytics | Delivery, read, and reply statistics are simulated or omitted. |

## Postponed Functionality

- Existing POS, ERP, and billing-system integrations.
- CSV or Excel inventory import.
- Barcode scanning.
- GST invoices and tax filing.
- Accounting-grade profit and loss.
- Purchase orders.
- Returns and refunds.
- Multiple stores, branches, and warehouses.
- Staff roles and permissions.
- Supplier-management workflows.
- Customer database.
- Customer consent and opt-out management.
- Credit or udhaar ledger.
- Real WhatsApp Business Platform integration.
- Approved WhatsApp marketing templates.
- Background messaging jobs and webhooks.
- Payment collection.
- Offline synchronization.
- Native mobile applications.

## Assumptions

- There is one demo store, one owner, and one inventory location.
- Currency is INR.
- The owner is comfortable reviewing and editing WhatsApp text before using it.
- Local browser persistence is acceptable for the prototype.
- Seeded data can represent a realistic hardware-store catalog.
- Estimated gross profit is useful as an operational indicator but not as accounting profit.

## Non-Goals

- Do not build a full accounting system.
- Do not collect real customer phone numbers.
- Do not send real WhatsApp messages.
- Do not support multiple stores.
- Do not integrate with billing, ERP, POS, or payment systems.
- Do not implement tax filing, GST invoices, returns, refunds, or credit ledgers.

## Priorities

| Priority | Scope | Reason |
| --- | --- | --- |
| P0 | Dashboard, inventory, record sale, stock reduction, estimated gross profit, stock states, campaign generation, simulated send | Required to demonstrate the locked V1 workflow. |
| P1 | Search, filters, product details, receive stock, sales history, campaign history, browser persistence | Makes the prototype credible and usable. |
| P2 | Charts polish, richer empty states, extra languages, supplier display, demo reset, export-like summaries | Useful if time remains, but not required for the central demo. |

## Definition Of Done

V1 is complete when the owner can move through this workflow without developer help:

```mermaid
flowchart LR
  A[Check inventory] --> B[Record sale]
  B --> C[Stock reduces]
  C --> D[Dashboard updates]
  D --> E[Pick products to promote]
  E --> F[Generate message]
  F --> G[Review and edit]
  G --> H[Approve simulated send]
```

The implementation must also:

- Block overselling.
- Keep SKU values unique.
- Reject negative prices and quantities.
- Create stock-movement records for inventory changes.
- Label estimated gross profit honestly.
- Label all simulated WhatsApp behavior honestly.
- Work well on mobile.
- Pass lint and production build checks.

# V1 Product Requirements

## Product Statement

Project Publisher, as a working title, is being repositioned into an AI-assisted, mobile-friendly inventory, sales, and WhatsApp marketing dashboard for hardware stores in India.

V1 is a prototype that helps a hardware-store owner see daily sales, manage stock, estimate gross profit, and create editable WhatsApp promotional messages.

## Problem Statement

Small hardware stores often sell many low-cost, high-variety items. Owners may track stock and sales across notebooks, spreadsheets, memory, billing tools, and WhatsApp. This makes it hard to know what sold today, which products need attention, and what can be promoted.

V1 solves this by combining simple inventory, sales, and promotional message creation in one mobile-friendly dashboard.

## Primary Persona

| Attribute | Description |
| --- | --- |
| User | Hardware-store owner or manager in India |
| Device | Mostly mobile, sometimes desktop |
| Comfort level | Practical, busy, may not want complex software language |
| Main need | Fast operational visibility and quick entry |
| Control requirement | Must approve customer-facing WhatsApp text |

## Jobs To Be Done

1. When I open the dashboard, I want to see today's revenue, sales count, and estimated gross profit so I know how the shop is doing.
2. When stock is low, I want to see it clearly so I can reorder before losing sales.
3. When a customer buys items, I want to record the sale quickly so stock and revenue stay current.
4. When a product is available or slow-moving, I want to create a WhatsApp message so I can promote it.
5. When text is generated for WhatsApp, I want to review and edit it so nothing goes out without my approval.

## Detailed User Stories

| Area | User Story | Acceptance Notes |
| --- | --- | --- |
| Dashboard | As an owner, I want a daily summary so I can understand today's shop activity. | Shows revenue, sales count, estimated gross profit, low-stock count, out-of-stock count, and inventory value. |
| Dashboard | As an owner, I want recent sales so I can remember what just happened. | Shows recent completed sales with time, item count, revenue, and estimated gross profit. |
| Inventory | As an owner, I want to search products by name or SKU so I can find items quickly. | Search updates the visible product list. |
| Inventory | As an owner, I want to filter by category and stock status so I can focus on urgent products. | Filters support in stock, low stock, and out of stock. |
| Inventory | As an owner, I want to add a product so the catalog stays current. | Required fields are validated before save. |
| Inventory | As an owner, I want to edit a product so prices and stock thresholds stay accurate. | SKU uniqueness is preserved. |
| Inventory | As an owner, I want to receive stock so new quantity is recorded and visible. | Creates a stock-movement record. |
| Sales | As an owner, I want to add multiple products to a sale so I can record a real customer purchase. | Each line has quantity, captured price, and line total. |
| Sales | As an owner, I want overselling blocked so stock never becomes negative. | Sale cannot be completed when requested quantity is greater than available quantity. |
| Sales | As an owner, I want estimated gross profit calculated so I understand margin direction. | Uses captured purchase and selling prices at the time of sale. |
| Campaigns | As an owner, I want to choose products and offer text so I can make a relevant promotion. | Selected products appear in the generated message context. |
| Campaigns | As an owner, I want tone and language choices so the message fits my customers. | V1 can support simple choices such as friendly, direct, English, Hindi, or Hinglish. |
| Campaigns | As an owner, I want to edit generated text before approval so I stay in control. | Approval is required before simulated send. |
| Campaigns | As an owner, I want campaign history so I know what messages were prepared. | History must label sends as simulated. |

## Product Fields

### Product

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| ID | String | Yes | Internal identifier. |
| Product name | String | Yes | Human-readable name. |
| SKU | String | Yes | Must be unique. |
| Category | String | Yes | Example: Paint, Tools, Plumbing, Electrical, Fasteners. |
| Unit | String | Yes | Examples: piece, box, packet, kilogram, litre, metre, roll, bucket, set, bag. |
| Purchase price | Number | Yes | Cannot be negative. INR in prototype; paise in production storage. |
| Selling price | Number | Yes | Cannot be negative. INR in prototype; paise in production storage. |
| Current quantity | Number | Yes | Cannot be negative. |
| Minimum stock level | Number | Yes | Cannot be negative. |
| Supplier name | String | No | Optional display field. |
| Created timestamp | Date/time | Yes | Created by repository or service layer. |
| Updated timestamp | Date/time | Yes | Updated after edits or stock changes. |

### Sale

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| ID | String | Yes | Internal identifier. |
| Store ID | String | Yes | Demo store in V1. |
| Sale timestamp | Date/time | Yes | Used for today's dashboard. |
| Total revenue | Number | Yes | Sum of sale item revenue. |
| Estimated cost | Number | Yes | Sum of captured purchase cost. |
| Estimated gross profit | Number | Yes | Revenue minus estimated cost. |
| Items | Sale item list | Yes | At least one item. |

### Sale Item

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Product ID | String | Yes | Links back to product. |
| Product name snapshot | String | Yes | Captured at time of sale. |
| SKU snapshot | String | Yes | Captured at time of sale. |
| Unit snapshot | String | Yes | Captured at time of sale. |
| Purchase price snapshot | Number | Yes | Used for estimated cost. |
| Selling price snapshot | Number | Yes | Used for revenue. |
| Quantity sold | Number | Yes | Must be greater than zero. |
| Line revenue | Number | Yes | Quantity times selling price snapshot. |
| Line estimated cost | Number | Yes | Quantity times purchase price snapshot. |
| Line estimated gross profit | Number | Yes | Revenue minus estimated cost. |

### Campaign

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| ID | String | Yes | Internal identifier. |
| Selected products | Product references | Yes | One or more products. |
| Offer text | String | No | Optional discount or promotion. |
| Tone | String | Yes | Example: friendly or direct. |
| Language | String | Yes | Example: English, Hindi, Hinglish. |
| Generated text | String | Yes | Draft text. |
| Edited text | String | Yes | Final owner-reviewed text. |
| Approval status | String | Yes | Draft, approved, or simulated sent. |
| Created timestamp | Date/time | Yes | Campaign creation time. |
| Simulated sent timestamp | Date/time | No | Present only after simulated send. |

## Calculations

| Calculation | Formula |
| --- | --- |
| Inventory value | Current quantity x purchase price |
| Line revenue | Quantity sold x captured selling price |
| Line estimated cost | Quantity sold x captured purchase price |
| Line estimated gross profit | Line revenue - line estimated cost |
| Sale revenue | Sum of line revenue |
| Sale estimated cost | Sum of line estimated cost |
| Sale estimated gross profit | Sale revenue - sale estimated cost |
| Today's revenue | Sum of sale revenue for sales completed today |
| Today's estimated gross profit | Sum of sale estimated gross profit for sales completed today |

Estimated gross profit is not accounting profit. It excludes expenses, tax, discounts not captured in line pricing, damaged goods, returns, credit risk, and other accounting adjustments.

## Validation Rules

- Product SKU must be unique.
- Product name is required.
- Category is required.
- Unit is required.
- Purchase price cannot be negative.
- Selling price cannot be negative.
- Current quantity cannot be negative.
- Minimum stock level cannot be negative.
- Sale must contain at least one product.
- Sale item quantity must be greater than zero.
- A completed sale cannot reduce inventory below zero.
- Every inventory change creates a stock-movement record.
- WhatsApp campaign must contain generated or edited text before approval.
- Owner approval is required before simulated send.
- The prototype must not collect real customer phone numbers.

## UX Principles

- Use simple labels such as "Today's revenue" and "Estimated gross profit."
- Avoid accounting-heavy language.
- Make important actions reachable on mobile.
- Keep sales entry fast and forgiving.
- Make low-stock and out-of-stock states visually clear.
- Explain simulated behavior in plain language.
- Never imply that WhatsApp messages were really delivered.
- Keep generated marketing text editable.

## Acceptance Scenarios

### Record A Valid Sale

Given a product has 10 pieces in stock, when the owner sells 2 pieces, then the sale is completed, stock becomes 8, sale totals are calculated, and a stock-movement record is created.

### Prevent Overselling

Given a product has 1 piece in stock, when the owner tries to sell 2 pieces, then the app blocks completion and explains that only 1 piece is available.

### Receive Stock

Given a product has 3 boxes in stock, when the owner receives 5 more boxes, then current quantity becomes 8 and a stock-movement record is created.

### Generate Campaign

Given the owner selects two products and enters an offer, when the owner generates a campaign, then the app creates editable promotional text using the selected tone and language.

### Simulated Send

Given a campaign has edited text, when the owner approves and confirms send, then the campaign status changes to simulated sent and the UI states that no real WhatsApp message was delivered.

## UI States

| State | Requirement |
| --- | --- |
| Empty | Show useful next action, such as add product or record sale. |
| Loading | Use lightweight loading states for dashboard summaries and lists. |
| Success | Confirm saved product, received stock, completed sale, or simulated send. |
| Validation error | Explain what must be corrected in simple language. |
| Unexpected error | Preserve entered data when possible and offer retry. |

## Mobile Requirements

- Primary navigation must be usable on a phone.
- Dashboard cards must be readable without horizontal scrolling.
- Product search and filters must fit small screens.
- Sale entry must support quick quantity changes.
- Important totals must stay visible before sale completion.
- Campaign preview must be easy to edit on mobile.
- Buttons must be large enough for touch input.
- Tables should collapse into cards or stacked rows on narrow screens.

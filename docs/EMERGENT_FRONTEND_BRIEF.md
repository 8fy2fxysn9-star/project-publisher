# Emergent Frontend Brief

## Product Name

Working title: **Project Publisher**

Frontend product name to use in the UI: **Hardware Store Growth Dashboard**

One-line description:

> A mobile-first inventory, sales, and WhatsApp marketing dashboard for small hardware stores in India.

## Product Goal

Build a polished V1 prototype frontend for an Indian hardware-store owner who wants to quickly understand daily sales, manage stock, and create WhatsApp promotional messages with AI assistance.

The frontend should feel like a real operating dashboard, not a marketing landing page.

The main workflow is:

```text
Inventory -> Record sale -> Reduce stock -> Update dashboard and estimated profit -> Identify product to promote -> Generate WhatsApp campaign -> Owner reviews and edits -> Simulated send
```

## Target User

Primary user:

- Indian hardware-store owner or manager.
- Often uses a mobile phone while running the shop.
- Wants simple labels and fast actions.
- May currently use notebooks, memory, spreadsheets, billing software, and WhatsApp.
- Needs operational clarity, not complex accounting.
- Must stay in control before any customer-facing message is sent.

Tone:

- Practical.
- Clear.
- Friendly but not playful.
- Avoid enterprise jargon.
- Avoid accounting-heavy language.

## Core Questions The UI Must Answer

1. What did I sell today?
2. How much revenue did I make today?
3. What is my estimated gross profit today?
4. Which products are low or out of stock?
5. What stock should I reorder?
6. Which products can I promote?
7. How can I quickly create a WhatsApp marketing message?

## Prototype Boundary

This is a working V1 prototype.

The UI must clearly communicate:

- Authentication is optional and may run in demo-owner mode.
- Inventory persistence is local prototype storage for now.
- AI generation uses the backend when configured, otherwise fallback generation.
- WhatsApp sending is simulated by default.
- Real WhatsApp delivery is not guaranteed in V1.
- Photo attachments are local preview-only in V1.
- The app must not collect real customer phone numbers in V1.
- Estimated gross profit is an operational estimate, not accounting profit.

## Visual Direction

Design style:

- Mobile-first operations dashboard.
- Calm, trustworthy, practical.
- Dense enough for repeated daily use.
- Avoid landing-page hero sections.
- Avoid decorative gradients, bokeh, floating shapes, or oversized marketing cards.
- Use compact panels, tables/cards, clear actions, and status badges.

Recommended visual language:

- Background: warm off-white or very light neutral.
- Surfaces: white panels with subtle borders.
- Primary action: green or deep emerald.
- Warning: amber.
- Error/out-of-stock: red.
- Text: dark stone/neutral.
- Cards: max 8px radius.
- Buttons: clear icons plus text where useful.

Avoid:

- Purple-heavy SaaS gradients.
- One-color-only palette.
- Huge hero typography.
- Decorative illustrations.
- Nested cards inside cards.

## Navigation

Use a bottom nav or compact top nav on mobile. Main sections:

1. Dashboard
2. Inventory
3. Sales
4. Campaigns

Desktop can use a sidebar or top segmented navigation.

Navigation items should include icons:

- Dashboard: chart icon
- Inventory: boxes/package icon
- Sales: shopping cart/receipt icon
- Campaigns: megaphone/message icon

## Screens

### 1. Dashboard

Purpose:

Give the owner a fast daily status view.

Required content:

- Today's revenue
- Today's sales count
- Estimated gross profit
- Inventory purchase-value estimate
- Low-stock count
- Out-of-stock count
- Recent sales list
- Low-stock attention list
- Simple sales trend
- Quick actions

Dashboard cards:

| Card | Required Label | Notes |
| --- | --- | --- |
| Revenue | Today's revenue | INR formatting. |
| Sales count | Today's sales | Number of completed sales today. |
| Profit | Estimated gross profit | Must say estimated. |
| Inventory value | Inventory value | Quantity x purchase price. |
| Low stock | Low stock | Products above zero and at/below minimum level. |
| Out of stock | Out of stock | Products with zero quantity. |

Quick actions:

- Record sale
- Add product
- Receive stock
- Create campaign

Important dashboard copy:

```text
Estimated gross profit is an operational estimate, not accounting profit.
```

### 2. Inventory

Purpose:

Let the owner find products, understand stock status, add products, edit products, and record received stock.

Required controls:

- Search input by product name or SKU.
- Category filter.
- Stock status filter:
  - All
  - In stock
  - Low stock
  - Out of stock
- Add product button.
- Product cards/list rows.
- Edit product action.
- Receive stock action.

Product fields:

- Product name
- SKU
- Category
- Unit
- Purchase price
- Selling price
- Current quantity
- Minimum stock level
- Optional supplier name

Units:

- piece
- box
- packet
- kilogram
- litre
- metre
- roll
- bucket
- set
- bag

Stock badges:

- In stock: quantity greater than minimum stock level.
- Low stock: quantity above zero and less than or equal to minimum stock level.
- Out of stock: quantity equals zero.

Validation messages:

- Product name is required.
- SKU is required.
- SKU must be unique.
- Prices cannot be negative.
- Quantities cannot be negative.
- Received stock quantity must be greater than zero.

### 3. Sales

Purpose:

Let the owner record a sale quickly and safely.

Required flow:

1. Search product by name or SKU.
2. Add product to current sale.
3. Set quantity.
4. Show line total.
5. Show sale total.
6. Show estimated cost.
7. Show estimated gross profit.
8. Prevent overselling.
9. Complete sale.
10. Show success message.

Overselling rule:

If a product has 3 pieces available and the owner enters 4:

```text
Only 3 pieces available. Reduce the quantity to complete this sale.
```

Sale completion copy:

```text
Sale completed and stock updated.
```

Important:

- The UI should not directly calculate final business state if backend/service functions are used.
- The UI can show draft totals while building the sale.
- Completed sale must reduce stock.
- Completed sale must update dashboard values.

### 4. Campaigns

Purpose:

Help the owner create a WhatsApp-style promotional message using selected products, optional offer text, tone, language, and photo attachments.

Required campaign builder controls:

- Product selector with checkboxes.
- Offer or discount text input.
- Tone selector:
  - Friendly
  - Direct
  - Festive
- Language selector:
  - Hinglish
  - English
  - Hindi
- Attach photos control.
- Generate editable message button.

Photo attachment behavior:

- Owner can attach up to 4 photos.
- Show thumbnails.
- Allow removing attached photos.
- State clearly that photos are local preview-only.
- Do not upload photos to WhatsApp in V1.

Photo helper copy:

```text
Local preview only. Photos are not uploaded in this prototype.
```

WhatsApp-style preview:

- Message bubble UI.
- Editable textarea.
- Attached photo thumbnails above or below the message bubble.
- Status badge:
  - Draft
  - Approved
  - Simulated sent
- Buttons:
  - Save edits
  - Approve
  - Simulate send

Approval rule:

- Simulate send is disabled until owner approves the final text.

Send boundary copy:

```text
No real WhatsApp message will be delivered in simulated mode.
```

Campaign history:

- Product names.
- Language.
- Tone.
- Generation source:
  - AI
  - fallback
- Photo count.
- Status.
- Created date/time.

## Backend API Contract

The backend currently runs inside the Next.js app.

Local base URL:

```text
http://127.0.0.1:3000
```

### Health

```http
GET /api/health
```

Purpose:

Show whether optional backend services are configured.

Expected response shape:

```json
{
  "ok": true,
  "backend": "next-api-routes",
  "persistence": "prototype-local-storage",
  "auth": {
    "provider": "clerk",
    "configured": false
  },
  "ai": {
    "provider": "openai",
    "configured": false,
    "model": "gpt-5-mini"
  },
  "whatsapp": {
    "provider": "whatsapp-cloud-api",
    "configured": false,
    "realSendEnabled": false
  }
}
```

Frontend use:

- Show a small backend status panel if useful.
- Do not block demo workflows if services are not configured.

### Generate Campaign

```http
POST /api/campaigns/generate
Content-Type: application/json
```

Request:

```json
{
  "storeName": "Sharma Hardware Mart",
  "offerText": "5 percent off this week",
  "tone": "friendly",
  "language": "Hinglish",
  "products": [
    {
      "name": "PVC Pipe 1 inch",
      "sku": "PLB-PIP-01",
      "category": "Plumbing",
      "unit": "metre",
      "currentQuantity": 35,
      "sellingPrice": 75
    }
  ]
}
```

Response:

```json
{
  "ok": true,
  "text": "Namaste! Sharma Hardware Mart par PVC Pipe 1 inch available hai...",
  "source": "fallback",
  "note": "Generated by deterministic fallback because AI is not configured or unavailable."
}
```

Source can be:

- `ai`
- `fallback`

### WhatsApp Send / Simulated Send

```http
POST /api/whatsapp/send
Content-Type: application/json
```

Request:

```json
{
  "campaignId": "campaign-id",
  "message": "Final owner-approved message",
  "attachmentCount": 2
}
```

Default response:

```json
{
  "ok": true,
  "mode": "simulated",
  "note": "Simulated send only with 2 photo attachments. Configure WhatsApp env vars and WHATSAPP_REAL_SEND_ENABLED=true for a real text test send."
}
```

Mode can be:

- `simulated`
- `real`

V1 UI should treat `simulated` as the normal mode.

## Local Prototype Data Model

Frontend may keep app state locally for V1.

Key entities:

### Product

```ts
type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  currentQuantity: number;
  minStockLevel: number;
  supplierName?: string;
  createdAt: string;
  updatedAt: string;
};
```

### Campaign Attachment

```ts
type CampaignAttachment = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
};
```

### Campaign

```ts
type Campaign = {
  id: string;
  productIds: string[];
  productNames: string[];
  attachments: CampaignAttachment[];
  offerText: string;
  tone: "friendly" | "direct" | "festive";
  language: "English" | "Hindi" | "Hinglish";
  generatedText: string;
  editedText: string;
  generationSource: "fallback" | "ai";
  status: "draft" | "approved" | "simulated-sent";
  createdAt: string;
  updatedAt: string;
  simulatedSentAt?: string;
};
```

## Required Seed Data Feel

The app should feel like a real Indian hardware store.

Use product categories such as:

- Paint
- Plumbing
- Electrical
- Fasteners
- Tools

Example products:

- Asian Paints Tractor Emulsion 10L
- Wall Primer 4L
- Paint Roller 9 inch
- PVC Pipe 1 inch
- Brass Tap Medium
- Ball Valve 1 inch
- Copper Wire Roll 1.5 sq mm
- Modular Switch 6A
- Insulation Tape Black
- Wood Screws 1 inch
- Steel Nails 2 inch
- Claw Hammer
- Screwdriver Set 6pc
- Measuring Tape 5m

Include mixed stock states:

- Healthy stock.
- Low stock.
- Out of stock.

## Mobile Requirements

The UI must work beautifully on phone screens.

Mobile requirements:

- No horizontal scrolling.
- Primary actions are reachable with thumb.
- Product rows become compact cards.
- Sale totals remain easy to see.
- Campaign preview is editable without awkward scrolling.
- Buttons are at least 44px tall.
- Filter controls can stack vertically.
- Long product names wrap cleanly.

## Empty States

Use useful empty states:

| Screen | Empty State |
| --- | --- |
| Dashboard sales | No sales today. Record your first sale. |
| Inventory search | No products match this search. |
| Sale draft | Add products to start a sale. |
| Campaign preview | Generate a campaign to see the editable preview. |
| Campaign history | No campaign drafts yet. |

## Success And Error States

Success messages:

- Product added.
- Product updated.
- Stock received.
- Sale completed and stock updated.
- Campaign draft generated.
- Campaign approved.
- Simulated send recorded. No real WhatsApp message was delivered.

Error messages:

- SKU must be unique.
- Product not found.
- Select at least one product.
- Campaign message cannot be empty.
- Review and approve the message before simulated send.
- Backend campaign generation is unavailable.

## Suggested Layout

### Mobile

Top:

- Store name
- Demo owner/auth status
- Reset demo data action

Main:

- Current section content

Bottom:

- Dashboard
- Inventory
- Sales
- Campaigns

### Desktop

Left sidebar:

- Store identity
- Navigation
- Integration status

Main content:

- Two-column layouts where useful
- Dense dashboard cards
- Inventory list + side form
- Campaign builder + preview

## Design Details For WhatsApp Preview

The WhatsApp preview should look familiar but not claim to be WhatsApp itself.

Suggested structure:

- Light green chat background.
- Message bubble aligned right or centered.
- Attached image thumbnails.
- Text area or editable message bubble.
- Small timestamp.
- Status chip: Draft, Approved, Simulated sent.
- Notice: "Preview only. No real WhatsApp delivery in simulated mode."

Do not show:

- Real customer phone number input.
- Real delivery/read ticks.
- Real reply stats.
- Bulk recipient upload.

## What Not To Build In V1

Do not build:

- Real customer database.
- Real customer phone-number collection.
- CSV import.
- Barcode scanning.
- GST invoices.
- Returns/refunds.
- Purchase orders.
- Staff permissions.
- Real WhatsApp marketing templates.
- Message delivery analytics.
- Offline sync.
- Native mobile app.

## Frontend Acceptance Checklist

The frontend is ready when:

- Dashboard is the first screen, not a landing page.
- Inventory search and filters are obvious.
- Add/edit product is easy on mobile.
- Receive stock is easy to find.
- Sales flow blocks overselling.
- Dashboard updates after sale completion.
- Campaign generation calls backend API.
- Campaign preview is editable.
- Photos can be attached and previewed.
- Owner must approve before simulated send.
- Simulated send is clearly labelled.
- No real customer phone number is requested.
- App looks good on mobile and desktop.
- All prototype boundaries are visible in the UI.

## Copy Bank

Use these exact phrases where helpful:

```text
Estimated gross profit
```

```text
Operational estimate, not accounting profit
```

```text
Simulated send
```

```text
No real WhatsApp message was delivered.
```

```text
Owner approval required
```

```text
Local preview only. Photos are not uploaded in this prototype.
```

```text
Demo owner mode
```

```text
Record sale and reduce stock
```

```text
Low-stock attention list
```

## Final Instruction For Emergent

Build the actual app UI, not a landing page.

Prioritize the operating workflow:

```text
Dashboard -> Inventory -> Sales -> Campaigns
```

Make it mobile-first, practical, fast, and clear for a hardware-store owner in India.

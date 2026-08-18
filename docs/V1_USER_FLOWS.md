# V1 User Flows

## Five-Minute Demonstration Flow

This is the main demo path for V1.

```mermaid
flowchart TD
  A[Open dashboard] --> B[Review daily revenue and low stock]
  B --> C[Open inventory]
  C --> D[Receive stock for one low-stock product]
  D --> E[Record a sale with multiple products]
  E --> F[Dashboard updates]
  F --> G[Choose products to promote]
  G --> H[Generate campaign]
  H --> I[Edit and approve message]
  I --> J[Confirm simulated send]
```

Expected result:

- The owner sees realistic inventory.
- The owner records a sale.
- Stock reduces automatically.
- Revenue and estimated gross profit update.
- Low-stock signals remain visible.
- A campaign is created, reviewed, approved, and marked as simulated sent.

## Review-Dashboard Flow

1. Owner opens the app.
2. Dashboard loads demo store data.
3. Owner sees today's revenue, sales count, estimated gross profit, inventory value, low-stock count, and out-of-stock count.
4. Owner checks recent sales.
5. Owner checks the low-stock attention list.
6. Owner chooses a quick action: add product, record sale, receive stock, or create campaign.

Empty state:

- If there are no sales today, show zero revenue and a prompt to record the first sale.

Unexpected error:

- Show a simple retry message and keep navigation available.

## Add-Product Flow

1. Owner opens Inventory.
2. Owner taps Add product.
3. Owner enters product name, SKU, category, unit, purchase price, selling price, current quantity, minimum stock level, and optional supplier name.
4. App validates the fields.
5. App saves the product.
6. App creates an initial stock-movement record if current quantity is above zero.
7. Owner returns to the product list and sees the new product.

Validation errors:

- Product name is required.
- SKU is required and must be unique.
- Prices cannot be negative.
- Quantities cannot be negative.
- Unit and category are required.

## Edit-Product Flow

1. Owner opens Inventory.
2. Owner searches or filters to find a product.
3. Owner opens product details.
4. Owner taps Edit.
5. Owner updates allowed fields.
6. App validates the changes.
7. App saves the product and updates the timestamp.

Important rule:

- Editing product price or name must not rewrite historical sale-item snapshots.

## Receive-Stock Flow

1. Owner opens a product.
2. Owner taps Receive stock.
3. Owner enters the quantity received.
4. App validates that the received quantity is greater than zero.
5. App increases current quantity.
6. App creates a positive stock-movement record.
7. Product stock status updates.

Success state:

- Show the new quantity and a short confirmation.

## Record-Sale Flow

1. Owner opens Sales.
2. Owner searches for a product by name or SKU.
3. Owner adds one or more products to the sale.
4. Owner sets quantities.
5. App shows line totals and sale total.
6. App checks available stock.
7. Owner completes the sale.
8. App captures product snapshots.
9. App reduces stock.
10. App creates stock-movement records.
11. App updates dashboard metrics.

```mermaid
flowchart LR
  A[Search product] --> B[Add to sale]
  B --> C[Set quantity]
  C --> D[Review total]
  D --> E[Complete sale]
  E --> F[Stock and dashboard update]
```

## Prevent-Overselling Flow

1. Owner adds a product to a sale.
2. Owner enters a quantity greater than available stock.
3. App shows the available quantity.
4. App disables or blocks Complete sale.
5. Owner reduces the quantity or removes the item.
6. App allows completion only when all quantities are valid.

Required message style:

```text
Only 3 pieces available. Reduce the quantity to complete this sale.
```

## Create-Campaign Flow

1. Owner opens Campaigns.
2. Owner selects one or more products.
3. Owner enters an optional offer or discount.
4. Owner chooses tone and language.
5. Owner taps Generate.
6. App creates promotional text through the deterministic fallback or optional AI endpoint.
7. App opens an editable WhatsApp-style preview.

The app must label whether the message came from fallback generation or optional AI generation.

## Review/Edit/Approve Flow

1. Owner reads the generated message.
2. Owner edits wording if needed.
3. Owner confirms that the text is ready.
4. App marks the campaign as approved.
5. App makes the simulated-send action available.

Approval rule:

- No campaign can be simulated as sent until the owner approves the final text.

## Simulated-Send Flow

1. Owner taps Simulate send.
2. App shows confirmation text that no real WhatsApp message will be delivered.
3. Owner confirms.
4. Campaign status becomes simulated sent.
5. Campaign appears in history with a simulated label.

The UI must not say sent, delivered, read, or replied without the word simulated where relevant.

## Reset-Demo-Data Flow

1. Owner opens settings or a demo reset action.
2. App explains that local prototype changes will be cleared.
3. Owner confirms reset.
4. App restores seeded products, sales, stock movements, and campaigns.
5. Dashboard reloads from seed data.

This flow is useful for demos and testing.

## Failure And Recovery States

| Flow | Failure | Recovery |
| --- | --- | --- |
| Dashboard | Data cannot load | Show retry and keep navigation visible. |
| Add product | Duplicate SKU | Ask owner to use a unique SKU. |
| Edit product | Invalid price or quantity | Keep entered data and show field error. |
| Receive stock | Quantity is zero or negative | Ask for quantity greater than zero. |
| Record sale | Not enough stock | Block completion and show available quantity. |
| Campaign generation | Optional AI fails | Use deterministic fallback text. |
| Simulated send | Campaign not approved | Ask owner to review and approve first. |
| Reset data | Browser storage cannot clear | Show error and allow retry. |

## Mobile Navigation

Mobile navigation should prioritize the four main areas:

| Destination | Purpose |
| --- | --- |
| Dashboard | Daily summary and attention items. |
| Inventory | Products, stock status, receive stock. |
| Sales | Record sale and view recent sales. |
| Campaigns | Generate and review WhatsApp-style messages. |

Mobile requirements:

- Keep primary actions visible without deep menus.
- Use touch-friendly buttons and inputs.
- Avoid wide tables on small screens.
- Keep sale totals visible before completion.
- Keep campaign preview easy to edit.
- Make simulated labels visible near campaign send actions.

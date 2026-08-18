# V1 Database Design

## Purpose

V1 can use seeded data and optional browser persistence, but it should still follow a clear conceptual data model. This keeps product, sales, stock movement, and campaign logic ready for a later PostgreSQL implementation.

## Entity-Relationship Diagram

```mermaid
erDiagram
  stores ||--o{ products : owns
  stores ||--o{ sales : records
  stores ||--o{ stock_movements : tracks
  stores ||--o{ campaigns : creates
  products ||--o{ sale_items : sold_as
  sales ||--|{ sale_items : contains
  products ||--o{ stock_movements : changes
  campaigns ||--o{ campaign_products : includes
  products ||--o{ campaign_products : promoted
```

## Conceptual Entities

### stores

V1 has one demo store, one owner, and one inventory location.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| name | Demo store name. |
| owner_name | Demo owner name. |
| currency | INR in V1. |
| created_at | Store creation timestamp. |
| updated_at | Store update timestamp. |

### products

Products represent sellable inventory items.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| store_id | Foreign key to stores. |
| name | Product name. |
| sku | Unique within the store. |
| category | Product category. |
| unit | piece, box, packet, kilogram, litre, metre, roll, bucket, set, or bag. |
| purchase_price | Prototype INR value; production should store integer paise. |
| selling_price | Prototype INR value; production should store integer paise. |
| current_quantity | Current available stock. |
| minimum_stock_level | Threshold used for low-stock status. |
| supplier_name | Optional supplier display name. |
| created_at | Product creation timestamp. |
| updated_at | Product update timestamp. |

Stock status is derived:

| Status | Rule |
| --- | --- |
| Out of stock | Current quantity equals zero. |
| Low stock | Current quantity is above zero and less than or equal to minimum stock level. |
| In stock | Current quantity is greater than minimum stock level. |

### sales

Sales represent completed customer purchases.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| store_id | Foreign key to stores. |
| sold_at | Completion timestamp. |
| total_revenue | Sum of sale item revenue. Production should store integer paise. |
| estimated_cost | Sum of sale item estimated cost. Production should store integer paise. |
| estimated_gross_profit | Revenue minus estimated cost. Production should store integer paise. |
| created_at | Sale creation timestamp. |

A completed sale cannot reduce inventory below zero.

### sale_items

Sale items preserve product details at the time of sale.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| sale_id | Foreign key to sales. |
| product_id | Foreign key to products. |
| product_name_snapshot | Product name captured when sold. |
| sku_snapshot | SKU captured when sold. |
| unit_snapshot | Unit captured when sold. |
| purchase_price_snapshot | Purchase price captured when sold. Production should store integer paise. |
| selling_price_snapshot | Selling price captured when sold. Production should store integer paise. |
| quantity | Quantity sold. |
| line_revenue | Quantity times selling price snapshot. |
| line_estimated_cost | Quantity times purchase price snapshot. |
| line_estimated_gross_profit | Line revenue minus line estimated cost. |

Historical snapshots are important because product names, SKUs, and prices can change later. Past sales must still show what was true at the time of sale.

### stock_movements

Stock movements explain why product quantity changed.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| store_id | Foreign key to stores. |
| product_id | Foreign key to products. |
| type | Initial seed, receive stock, sale, adjustment, or reset. |
| quantity_change | Positive for stock added, negative for stock removed. |
| quantity_before | Product quantity before the change. |
| quantity_after | Product quantity after the change. |
| related_sale_id | Optional foreign key to sales. |
| note | Optional explanation. |
| created_at | Movement timestamp. |

Every inventory change must create a stock-movement record.

### campaigns

Campaigns represent WhatsApp-style promotional drafts and simulated sends.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| store_id | Foreign key to stores. |
| offer_text | Optional offer or discount entered by the owner. |
| tone | Selected tone. |
| language | Selected language. |
| generated_text | Initial generated draft. |
| edited_text | Owner-reviewed text. |
| generation_source | Fallback or AI. |
| status | Draft, approved, or simulated sent. |
| simulated_sent_at | Timestamp for simulated send only. |
| created_at | Campaign creation timestamp. |
| updated_at | Campaign update timestamp. |

V1 campaigns do not store real customer phone numbers and do not represent real WhatsApp delivery.

### campaign_products

This join entity records which products were selected for a campaign.

| Field | Notes |
| --- | --- |
| id | Primary key. |
| campaign_id | Foreign key to campaigns. |
| product_id | Foreign key to products. |
| product_name_snapshot | Product name captured for campaign history. |
| sku_snapshot | SKU captured for campaign history. |

## Keys And Relationships

- Each product belongs to one store.
- Each sale belongs to one store.
- Each sale has one or more sale items.
- Each sale item points to a product and stores product snapshots.
- Each stock movement belongs to one product and one store.
- A sale-created stock movement can reference the related sale.
- Each campaign belongs to one store.
- Campaigns and products have a many-to-many relationship through campaign_products.

## SKU Uniqueness

SKU must be unique per store. V1 has one demo store, so each seeded and user-created product must have a unique SKU across the prototype.

Production recommendation:

```text
unique(store_id, sku)
```

## Money Storage

The prototype may display and calculate INR values as numbers for speed.

Production should store money as integer paise:

| Display | Stored Paise |
| --- | --- |
| INR 1.00 | 100 |
| INR 99.50 | 9950 |
| INR 1250.00 | 125000 |

Integer paise avoids floating-point rounding problems in financial calculations.

## Atomic Sale Transaction

Completing a sale should behave as one atomic operation:

```mermaid
flowchart TD
  A[Validate sale items] --> B[Check available stock]
  B --> C{Enough stock?}
  C -- No --> D[Reject sale]
  C -- Yes --> E[Create sale]
  E --> F[Create sale items with snapshots]
  F --> G[Reduce product quantities]
  G --> H[Create stock movements]
  H --> I[Update dashboard data]
```

If any step fails, the sale should not be partially saved.

## Stock-Movement Integrity

Stock movements are the audit trail for inventory changes.

Rules:

- Receiving stock creates a positive movement.
- Completing a sale creates a negative movement for each product sold.
- Quantity after must never be below zero.
- Quantity before and quantity after should match the product quantity at the time of change.
- Resetting demo data can create reset movements or recreate the seeded prototype state.

## Future Production Entities

Later phases may add:

| Entity | Purpose |
| --- | --- |
| users | Real authentication and owner/staff accounts. |
| store_members | Staff roles and store access. |
| suppliers | Supplier-management workflows. |
| customers | Customer records after consent design exists. |
| customer_consents | WhatsApp opt-in and opt-out management. |
| purchase_orders | Reorder workflows. |
| returns | Returns and refunds. |
| invoices | GST invoices and tax documents. |
| whatsapp_accounts | Connected WhatsApp Business accounts. |
| message_templates | Approved WhatsApp template management. |
| message_jobs | Background send jobs. |
| webhook_events | Delivery, read, reply, and provider events. |
| audit_logs | Security and operational audit history. |

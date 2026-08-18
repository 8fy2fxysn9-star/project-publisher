import { z } from "zod";

export const units = [
  "piece",
  "box",
  "packet",
  "kilogram",
  "litre",
  "metre",
  "roll",
  "bucket",
  "set",
  "bag",
] as const;

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required."),
  sku: z.string().trim().min(2, "SKU is required."),
  category: z.string().trim().min(2, "Category is required."),
  unit: z.enum(units),
  purchasePrice: z.coerce.number().min(0, "Purchase price cannot be negative."),
  sellingPrice: z.coerce.number().min(0, "Selling price cannot be negative."),
  currentQuantity: z.coerce
    .number()
    .min(0, "Current quantity cannot be negative."),
  minStockLevel: z.coerce
    .number()
    .min(0, "Minimum stock level cannot be negative."),
  supplierName: z.string().trim().optional(),
});

export type ProductFormInput = z.infer<typeof productSchema>;

export const receiveStockSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().positive("Enter a quantity greater than zero."),
});

export const campaignSchema = z.object({
  productIds: z.array(z.string()).min(1, "Select at least one product."),
  offerText: z.string().trim().optional(),
  tone: z.enum(["friendly", "direct", "festive"]),
  language: z.enum(["English", "Hindi", "Hinglish"]),
});

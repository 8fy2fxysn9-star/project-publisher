export type StockStatus = "in-stock" | "low-stock" | "out-of-stock";

export type Unit =
  | "piece"
  | "box"
  | "packet"
  | "kilogram"
  | "litre"
  | "metre"
  | "roll"
  | "bucket"
  | "set"
  | "bag";

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: Unit;
  purchasePrice: number;
  sellingPrice: number;
  currentQuantity: number;
  minStockLevel: number;
  supplierName?: string;
  createdAt: string;
  updatedAt: string;
};

export type SaleItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: Unit;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  lineRevenue: number;
  lineEstimatedCost: number;
  lineEstimatedGrossProfit: number;
};

export type Sale = {
  id: string;
  soldAt: string;
  items: SaleItem[];
  totalRevenue: number;
  estimatedCost: number;
  estimatedGrossProfit: number;
};

export type StockMovementType = "seed" | "receive" | "sale" | "adjustment" | "reset";

export type StockMovement = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: StockMovementType;
  quantityChange: number;
  quantityBefore: number;
  quantityAfter: number;
  relatedSaleId?: string;
  note?: string;
  createdAt: string;
};

export type CampaignStatus = "draft" | "approved" | "simulated-sent";

export type CampaignAttachment = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
};

export type Campaign = {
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
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
  simulatedSentAt?: string;
};

export type DemoStore = {
  id: string;
  name: string;
  ownerName: string;
  currency: "INR";
  location: string;
};

export type AppState = {
  store: DemoStore;
  products: Product[];
  sales: Sale[];
  stockMovements: StockMovement[];
  campaigns: Campaign[];
};

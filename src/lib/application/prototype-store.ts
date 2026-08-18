import { createInitialState } from "@/lib/seed/demo-data";
import { createSaleItem, totalSaleItems } from "@/lib/domain/calculations";
import { buildFallbackCampaignText } from "@/lib/domain/campaign-generator";
import type {
  AppState,
  Campaign,
  Product,
  Sale,
  StockMovement,
} from "@/lib/domain/types";
import {
  campaignSchema,
  productSchema,
  receiveStockSchema,
  type ProductFormInput,
} from "@/lib/validation/schemas";

export const storageKey = "hardware-store-v1-state";

export type ServiceResult<T = AppState> =
  | { ok: true; data: T; message: string }
  | { ok: false; error: string };

export function loadPrototypeState(): AppState {
  if (typeof window === "undefined") {
    return createInitialState();
  }

  const stored = window.localStorage.getItem(storageKey);

  if (!stored) {
    return createInitialState();
  }

  try {
    return normalizePrototypeState(JSON.parse(stored) as AppState);
  } catch {
    return createInitialState();
  }
}

function normalizePrototypeState(state: AppState): AppState {
  return {
    ...state,
    campaigns: (state.campaigns ?? []).map((campaign) => ({
      ...campaign,
      attachments: campaign.attachments ?? [],
    })),
  };
}

export function persistPrototypeState(state: AppState) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }
}

export function resetPrototypeState(): AppState {
  const state = createInitialState();
  persistPrototypeState(state);
  return state;
}

export function createProduct(
  state: AppState,
  input: ProductFormInput,
): ServiceResult {
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product." };
  }

  const sku = parsed.data.sku.trim().toUpperCase();
  const hasDuplicate = state.products.some(
    (product) => product.sku.toUpperCase() === sku,
  );

  if (hasDuplicate) {
    return { ok: false, error: "SKU must be unique." };
  }

  const timestamp = new Date().toISOString();
  const product: Product = {
    id: crypto.randomUUID(),
    ...parsed.data,
    sku,
    supplierName: parsed.data.supplierName || undefined,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const movements =
    product.currentQuantity > 0
      ? [
          ...state.stockMovements,
          createMovement(product, "seed", product.currentQuantity, 0, product.currentQuantity, "Initial product stock."),
        ]
      : state.stockMovements;

  return {
    ok: true,
    data: { ...state, products: [...state.products, product], stockMovements: movements },
    message: "Product added.",
  };
}

export function updateProduct(
  state: AppState,
  productId: string,
  input: ProductFormInput,
): ServiceResult {
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product." };
  }

  const sku = parsed.data.sku.trim().toUpperCase();
  const hasDuplicate = state.products.some(
    (product) => product.id !== productId && product.sku.toUpperCase() === sku,
  );

  if (hasDuplicate) {
    return { ok: false, error: "SKU must be unique." };
  }

  return {
    ok: true,
    data: {
      ...state,
      products: state.products.map((product) =>
        product.id === productId
          ? {
              ...product,
              ...parsed.data,
              sku,
              supplierName: parsed.data.supplierName || undefined,
              updatedAt: new Date().toISOString(),
            }
          : product,
      ),
    },
    message: "Product updated.",
  };
}

export function receiveStock(
  state: AppState,
  productId: string,
  quantity: number,
): ServiceResult {
  const parsed = receiveStockSchema.safeParse({ productId, quantity });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid stock quantity." };
  }

  const product = state.products.find((item) => item.id === productId);

  if (!product) {
    return { ok: false, error: "Product not found." };
  }

  const quantityAfter = product.currentQuantity + parsed.data.quantity;
  const updatedProduct = {
    ...product,
    currentQuantity: quantityAfter,
    updatedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    data: {
      ...state,
      products: state.products.map((item) =>
        item.id === productId ? updatedProduct : item,
      ),
      stockMovements: [
        ...state.stockMovements,
        createMovement(
          product,
          "receive",
          parsed.data.quantity,
          product.currentQuantity,
          quantityAfter,
          "Received new stock.",
        ),
      ],
    },
    message: "Stock received.",
  };
}

export function completeSale(
  state: AppState,
  lines: { productId: string; quantity: number }[],
): ServiceResult {
  const validLines = lines.filter((line) => line.quantity > 0);

  if (validLines.length === 0) {
    return { ok: false, error: "Add at least one product to complete a sale." };
  }

  for (const line of validLines) {
    const product = state.products.find((item) => item.id === line.productId);

    if (!product) {
      return { ok: false, error: "One sale product was not found." };
    }

    if (line.quantity > product.currentQuantity) {
      return {
        ok: false,
        error: `Only ${product.currentQuantity} ${product.unit} available for ${product.name}.`,
      };
    }
  }

  const items = validLines.map((line) => {
    const product = state.products.find((item) => item.id === line.productId);

    if (!product) {
      throw new Error("Product missing after validation.");
    }

    return createSaleItem(product, line.quantity);
  });

  const sale: Sale = {
    id: crypto.randomUUID(),
    soldAt: new Date().toISOString(),
    items,
    ...totalSaleItems(items),
  };

  const products = state.products.map((product) => {
    const line = validLines.find((item) => item.productId === product.id);

    if (!line) {
      return product;
    }

    return {
      ...product,
      currentQuantity: product.currentQuantity - line.quantity,
      updatedAt: sale.soldAt,
    };
  });

  const stockMovements = [
    ...state.stockMovements,
    ...items.map((item) => {
      const originalProduct = state.products.find(
        (product) => product.id === item.productId,
      );

      if (!originalProduct) {
        throw new Error("Product missing for stock movement.");
      }

      return createMovement(
        originalProduct,
        "sale",
        -item.quantity,
        originalProduct.currentQuantity,
        originalProduct.currentQuantity - item.quantity,
        `Sale ${sale.id}`,
        sale.id,
      );
    }),
  ];

  return {
    ok: true,
    data: { ...state, products, sales: [sale, ...state.sales], stockMovements },
    message: "Sale completed and stock updated.",
  };
}

export function generateCampaign(
  state: AppState,
  input: {
    productIds: string[];
    attachments?: Campaign["attachments"];
    offerText: string;
    tone: Campaign["tone"];
    language: Campaign["language"];
  },
): ServiceResult {
  const parsed = campaignSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid campaign." };
  }

  const products = parsed.data.productIds
    .map((id) => state.products.find((product) => product.id === id))
    .filter(Boolean) as Product[];

  if (products.length === 0) {
    return { ok: false, error: "Select at least one product." };
  }

  const text = buildFallbackCampaignText(
    {
      products,
      offerText: parsed.data.offerText ?? "",
      tone: parsed.data.tone,
      language: parsed.data.language,
      storeName: state.store.name,
    },
  );
  const timestamp = new Date().toISOString();
  const campaign: Campaign = {
    id: crypto.randomUUID(),
    productIds: products.map((product) => product.id),
    productNames: products.map((product) => product.name),
    attachments: input.attachments ?? [],
    offerText: parsed.data.offerText ?? "",
    tone: parsed.data.tone,
    language: parsed.data.language,
    generatedText: text,
    editedText: text,
    generationSource: "fallback",
    status: "draft",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return {
    ok: true,
    data: { ...state, campaigns: [campaign, ...state.campaigns] },
    message: "Campaign draft generated.",
  };
}

export function createCampaignFromDraft(
  state: AppState,
  input: {
    productIds: string[];
    attachments?: Campaign["attachments"];
    offerText: string;
    tone: Campaign["tone"];
    language: Campaign["language"];
    generatedText: string;
    generationSource: Campaign["generationSource"];
  },
): ServiceResult {
  const parsed = campaignSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid campaign." };
  }

  if (!input.generatedText.trim()) {
    return { ok: false, error: "Generated campaign text cannot be empty." };
  }

  const products = parsed.data.productIds
    .map((id) => state.products.find((product) => product.id === id))
    .filter(Boolean) as Product[];

  if (products.length === 0) {
    return { ok: false, error: "Select at least one product." };
  }

  const timestamp = new Date().toISOString();
  const campaign: Campaign = {
    id: crypto.randomUUID(),
    productIds: products.map((product) => product.id),
    productNames: products.map((product) => product.name),
    attachments: input.attachments ?? [],
    offerText: parsed.data.offerText ?? "",
    tone: parsed.data.tone,
    language: parsed.data.language,
    generatedText: input.generatedText,
    editedText: input.generatedText,
    generationSource: input.generationSource,
    status: "draft",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return {
    ok: true,
    data: { ...state, campaigns: [campaign, ...state.campaigns] },
    message:
      input.generationSource === "ai"
        ? "AI campaign draft generated. Owner approval is required."
        : "Fallback campaign draft generated. Owner approval is required.",
  };
}

export function updateCampaignText(
  state: AppState,
  campaignId: string,
  editedText: string,
): ServiceResult {
  if (!editedText.trim()) {
    return { ok: false, error: "Campaign message cannot be empty." };
  }

  return {
    ok: true,
    data: {
      ...state,
      campaigns: state.campaigns.map((campaign) =>
        campaign.id === campaignId
          ? {
              ...campaign,
              editedText,
              updatedAt: new Date().toISOString(),
            }
          : campaign,
      ),
    },
    message: "Campaign text updated.",
  };
}

export function approveCampaign(
  state: AppState,
  campaignId: string,
): ServiceResult {
  return {
    ok: true,
    data: {
      ...state,
      campaigns: state.campaigns.map((campaign) =>
        campaign.id === campaignId
          ? {
              ...campaign,
              status: "approved",
              updatedAt: new Date().toISOString(),
            }
          : campaign,
      ),
    },
    message: "Campaign approved.",
  };
}

export function simulateSendCampaign(
  state: AppState,
  campaignId: string,
): ServiceResult {
  const campaign = state.campaigns.find((item) => item.id === campaignId);

  if (!campaign) {
    return { ok: false, error: "Campaign not found." };
  }

  if (campaign.status !== "approved") {
    return { ok: false, error: "Review and approve the message before simulated send." };
  }

  const timestamp = new Date().toISOString();

  return {
    ok: true,
    data: {
      ...state,
      campaigns: state.campaigns.map((item) =>
        item.id === campaignId
          ? {
              ...item,
              status: "simulated-sent",
              simulatedSentAt: timestamp,
              updatedAt: timestamp,
            }
          : item,
      ),
    },
    message: "Simulated send recorded. No real WhatsApp message was delivered.",
  };
}

function createMovement(
  product: Product,
  type: StockMovement["type"],
  quantityChange: number,
  quantityBefore: number,
  quantityAfter: number,
  note?: string,
  relatedSaleId?: string,
): StockMovement {
  return {
    id: crypto.randomUUID(),
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    type,
    quantityChange,
    quantityBefore,
    quantityAfter,
    relatedSaleId,
    note,
    createdAt: new Date().toISOString(),
  };
}

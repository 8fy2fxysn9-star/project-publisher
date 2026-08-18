import type { AppState, Product, Sale, StockMovement } from "@/lib/domain/types";
import { createSaleItem, totalSaleItems } from "@/lib/domain/calculations";

const now = new Date().toISOString();

export const demoStore = {
  id: "store-demo-001",
  name: "Sharma Hardware Mart",
  ownerName: "Amit Sharma",
  currency: "INR" as const,
  location: "Jaipur, Rajasthan",
};

export const seedProducts: Product[] = [
  product("Asian Paints Tractor Emulsion 10L", "PNT-EMU-10L", "Paint", "bucket", 920, 1250, 8, 3, "Rajasthan Paint Supply"),
  product("Wall Primer 4L", "PNT-PRI-04L", "Paint", "bucket", 360, 520, 2, 3, "Rajasthan Paint Supply"),
  product("Paint Roller 9 inch", "PNT-ROL-09", "Paint", "piece", 95, 160, 18, 6, "Toolline Traders"),
  product("Paint Brush 2 inch", "PNT-BRU-02", "Paint", "piece", 38, 65, 0, 10, "Toolline Traders"),
  product("White Cement Putty 20kg", "PNT-PUT-20", "Paint", "bag", 520, 710, 11, 4, "BuildWell Distributors"),
  product("PVC Pipe 1 inch", "PLB-PIP-01", "Plumbing", "metre", 48, 75, 35, 12, "Metro Pipes"),
  product("PVC Elbow Joint 1 inch", "PLB-ELB-01", "Plumbing", "piece", 9, 16, 9, 15, "Metro Pipes"),
  product("Brass Tap Medium", "PLB-TAP-BR", "Plumbing", "piece", 210, 340, 6, 4, "AquaFit Supply"),
  product("Ball Valve 1 inch", "PLB-VAL-01", "Plumbing", "piece", 125, 220, 0, 5, "AquaFit Supply"),
  product("PVC Solvent 100ml", "PLB-SOL-100", "Plumbing", "piece", 42, 75, 14, 8, "Metro Pipes"),
  product("Copper Wire Roll 1.5 sq mm", "ELC-WIR-15", "Electrical", "roll", 1180, 1540, 5, 2, "Bright Electricals"),
  product("Modular Switch 6A", "ELC-SWI-06", "Electrical", "piece", 38, 70, 28, 12, "Bright Electricals"),
  product("3 Pin Socket 6A", "ELC-SOC-06", "Electrical", "piece", 52, 95, 8, 10, "Bright Electricals"),
  product("Insulation Tape Black", "ELC-TAP-BK", "Electrical", "roll", 12, 25, 42, 15, "Bright Electricals"),
  product("LED Bulb 9W", "ELC-LED-09", "Electrical", "piece", 62, 110, 3, 8, "LumaLite India"),
  product("Wood Screws 1 inch", "FST-SCR-01", "Fasteners", "box", 115, 190, 17, 6, "GripFast Co."),
  product("Steel Nails 2 inch", "FST-NAI-02", "Fasteners", "kilogram", 72, 115, 0, 5, "GripFast Co."),
  product("Wall Plugs 8mm", "FST-PLG-08", "Fasteners", "packet", 24, 45, 22, 10, "GripFast Co."),
  product("Hex Bolts M8", "FST-BOL-M8", "Fasteners", "box", 160, 260, 4, 6, "GripFast Co."),
  product("Claw Hammer", "TLS-HAM-CL", "Tools", "piece", 185, 310, 7, 3, "Toolline Traders"),
  product("Screwdriver Set 6pc", "TLS-SDR-06", "Tools", "set", 240, 420, 5, 3, "Toolline Traders"),
  product("Measuring Tape 5m", "TLS-MTP-05", "Tools", "piece", 90, 160, 1, 4, "Toolline Traders"),
  product("Spanner Set 8pc", "TLS-SPN-08", "Tools", "set", 430, 680, 3, 2, "Toolline Traders"),
  product("Masonry Drill Bits Set", "TLS-DRB-MS", "Tools", "set", 150, 260, 10, 3, "Toolline Traders"),
];

function product(
  name: string,
  sku: string,
  category: string,
  unit: Product["unit"],
  purchasePrice: number,
  sellingPrice: number,
  currentQuantity: number,
  minStockLevel: number,
  supplierName: string,
): Product {
  return {
    id: `prod-${sku.toLowerCase()}`,
    name,
    sku,
    category,
    unit,
    purchasePrice,
    sellingPrice,
    currentQuantity,
    minStockLevel,
    supplierName,
    createdAt: now,
    updatedAt: now,
  };
}

function daysAgo(days: number, hour: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 20, 0, 0);
  return date.toISOString();
}

function buildSeedSales(products: Product[]): Sale[] {
  const samples = [
    { soldAt: daysAgo(0, 11), items: [["ELC-TAP-BK", 3], ["FST-PLG-08", 2]] },
    { soldAt: daysAgo(1, 17), items: [["TLS-HAM-CL", 1], ["PNT-ROL-09", 2]] },
    { soldAt: daysAgo(2, 13), items: [["PLB-PIP-01", 4], ["PLB-SOL-100", 1]] },
    { soldAt: daysAgo(4, 16), items: [["ELC-SWI-06", 5], ["ELC-SOC-06", 2]] },
    { soldAt: daysAgo(6, 12), items: [["FST-SCR-01", 1], ["TLS-DRB-MS", 1]] },
  ];

  return samples.map((sample, saleIndex) => {
    const items = sample.items.map(([sku, quantity]) => {
      const productItem = products.find((candidate) => candidate.sku === sku);

      if (!productItem) {
        throw new Error(`Missing seed product ${sku}`);
      }

      return createSaleItem(productItem, Number(quantity));
    });

    return {
      id: `sale-seed-${saleIndex + 1}`,
      soldAt: sample.soldAt,
      items,
      ...totalSaleItems(items),
    };
  });
}

function buildSeedMovements(products: Product[]): StockMovement[] {
  return products.map((seedProduct) => ({
    id: `move-seed-${seedProduct.id}`,
    productId: seedProduct.id,
    productName: seedProduct.name,
    sku: seedProduct.sku,
    type: "seed",
    quantityChange: seedProduct.currentQuantity,
    quantityBefore: 0,
    quantityAfter: seedProduct.currentQuantity,
    note: "Initial demo stock.",
    createdAt: seedProduct.createdAt,
  }));
}

export function createInitialState(): AppState {
  const products = seedProducts.map((item) => ({ ...item }));

  return {
    store: demoStore,
    products,
    sales: buildSeedSales(products),
    stockMovements: buildSeedMovements(products),
    campaigns: [],
  };
}

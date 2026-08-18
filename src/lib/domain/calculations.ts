import type { Product, Sale, SaleItem, StockStatus } from "./types";

export function getStockStatus(product: Product): StockStatus {
  if (product.currentQuantity === 0) {
    return "out-of-stock";
  }

  if (product.currentQuantity <= product.minStockLevel) {
    return "low-stock";
  }

  return "in-stock";
}

export function getInventoryValue(products: Product[]) {
  return products.reduce(
    (total, product) => total + product.currentQuantity * product.purchasePrice,
    0,
  );
}

export function createSaleItem(product: Product, quantity: number): SaleItem {
  const lineRevenue = quantity * product.sellingPrice;
  const lineEstimatedCost = quantity * product.purchasePrice;

  return {
    id: crypto.randomUUID(),
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    unit: product.unit,
    purchasePrice: product.purchasePrice,
    sellingPrice: product.sellingPrice,
    quantity,
    lineRevenue,
    lineEstimatedCost,
    lineEstimatedGrossProfit: lineRevenue - lineEstimatedCost,
  };
}

export function totalSaleItems(items: SaleItem[]) {
  const totalRevenue = items.reduce((total, item) => total + item.lineRevenue, 0);
  const estimatedCost = items.reduce(
    (total, item) => total + item.lineEstimatedCost,
    0,
  );

  return {
    totalRevenue,
    estimatedCost,
    estimatedGrossProfit: totalRevenue - estimatedCost,
  };
}

export function isToday(isoDate: string) {
  const date = new Date(isoDate);
  const today = new Date();

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

export function getDashboardSummary(products: Product[], sales: Sale[]) {
  const todaysSales = sales.filter((sale) => isToday(sale.soldAt));
  const lowStockProducts = products.filter(
    (product) => getStockStatus(product) === "low-stock",
  );
  const outOfStockProducts = products.filter(
    (product) => getStockStatus(product) === "out-of-stock",
  );

  return {
    todaysRevenue: todaysSales.reduce(
      (total, sale) => total + sale.totalRevenue,
      0,
    ),
    todaysSalesCount: todaysSales.length,
    todaysEstimatedGrossProfit: todaysSales.reduce(
      (total, sale) => total + sale.estimatedGrossProfit,
      0,
    ),
    inventoryValue: getInventoryValue(products),
    lowStockCount: lowStockProducts.length,
    outOfStockCount: outOfStockProducts.length,
    lowStockProducts,
    recentSales: sales
      .slice()
      .sort((a, b) => Date.parse(b.soldAt) - Date.parse(a.soldAt))
      .slice(0, 6),
  };
}

export function getSalesTrend(sales: Sale[]) {
  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const label = date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });

    const revenue = sales
      .filter((sale) => {
        const soldAt = new Date(sale.soldAt);
        return (
          soldAt.getFullYear() === date.getFullYear() &&
          soldAt.getMonth() === date.getMonth() &&
          soldAt.getDate() === date.getDate()
        );
      })
      .reduce((total, sale) => total + sale.totalRevenue, 0);

    return { label, revenue };
  });

  return days;
}

export function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

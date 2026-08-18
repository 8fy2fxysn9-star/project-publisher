"use client";

import {
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import {
  BarChart3,
  Boxes,
  CheckCircle2,
  IndianRupee,
  Megaphone,
  PackagePlus,
  RefreshCcw,
  Search,
  ShoppingCart,
  ImagePlus,
  MessageCircle,
  Send,
  Sparkles,
  X,
  TriangleAlert,
  WandSparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatInr,
  getDashboardSummary,
  getSalesTrend,
  getStockStatus,
} from "@/lib/domain/calculations";
import type {
  AppState,
  Campaign,
  CampaignAttachment,
  Product,
  StockStatus,
  Unit,
} from "@/lib/domain/types";
import {
  approveCampaign,
  completeSale,
  createCampaignFromDraft,
  createProduct,
  loadPrototypeState,
  persistPrototypeState,
  receiveStock,
  resetPrototypeState,
  simulateSendCampaign,
  updateCampaignText,
  updateProduct,
} from "@/lib/application/prototype-store";
import { units, type ProductFormInput } from "@/lib/validation/schemas";

type View = "dashboard" | "inventory" | "sales" | "campaigns";
type Notice = { type: "success" | "error"; message: string } | null;
type SaleDraftLine = { productId: string; quantity: number };
type CampaignGenerationResponse = {
  ok: boolean;
  text?: string;
  source?: Campaign["generationSource"];
  note?: string;
  error?: string;
};
type WhatsAppSendResponse = {
  ok: boolean;
  mode?: "simulated" | "real";
  note?: string;
  error?: string;
};

const emptyProductForm: ProductFormInput = {
  name: "",
  sku: "",
  category: "Tools",
  unit: "piece",
  purchasePrice: 0,
  sellingPrice: 0,
  currentQuantity: 0,
  minStockLevel: 0,
  supplierName: "",
};

const categories = [
  "All",
  "Paint",
  "Plumbing",
  "Electrical",
  "Fasteners",
  "Tools",
];

const stockFilters = ["all", "in-stock", "low-stock", "out-of-stock"] as const;

export function HardwareStoreApp() {
  const [state, setState] = useState<AppState>(() => loadPrototypeState());
  const [activeView, setActiveView] = useState<View>("dashboard");
  const [notice, setNotice] = useState<Notice>(null);

  function applyResult(result: ReturnType<typeof createProduct>) {
    if (result.ok) {
      persistPrototypeState(result.data);
      setState(result.data);
      setNotice({ type: "success", message: result.message });
      return true;
    }

    setNotice({ type: "error", message: result.error });
    return false;
  }

  async function generateCampaignThroughBackend(input: {
    productIds: string[];
    attachments?: CampaignAttachment[];
    offerText: string;
    tone: Campaign["tone"];
    language: Campaign["language"];
  }) {
    const products = input.productIds
      .map((id) => state.products.find((product) => product.id === id))
      .filter(Boolean) as Product[];

    if (products.length === 0) {
      setNotice({ type: "error", message: "Select at least one product." });
      return false;
    }

    try {
      const response = await fetch("/api/campaigns/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          products: products.map((product) => ({
            name: product.name,
            sku: product.sku,
            category: product.category,
            unit: product.unit,
            currentQuantity: product.currentQuantity,
            sellingPrice: product.sellingPrice,
          })),
          offerText: input.offerText,
          tone: input.tone,
          language: input.language,
          storeName: state.store.name,
        }),
      });
      const data = (await response.json()) as CampaignGenerationResponse;

      if (!response.ok || !data.ok || !data.text || !data.source) {
        setNotice({
          type: "error",
          message: data.error ?? "Campaign generation failed.",
        });
        return false;
      }

      return applyResult(
        createCampaignFromDraft(state, {
          ...input,
          generatedText: data.text,
          generationSource: data.source,
        }),
      );
    } catch {
      setNotice({
        type: "error",
        message: "Backend campaign generation is unavailable.",
      });
      return false;
    }
  }

  async function sendCampaignThroughBackend(campaignId: string) {
    const campaign = state.campaigns.find((item) => item.id === campaignId);

    if (!campaign) {
      setNotice({ type: "error", message: "Campaign not found." });
      return false;
    }

    const attachmentCount = campaign.attachments?.length ?? 0;

    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: campaign.id,
          message: campaign.editedText,
          attachmentCount,
        }),
      });
      const data = (await response.json()) as WhatsAppSendResponse;

      if (!response.ok || !data.ok) {
        setNotice({
          type: "error",
          message: data.error ?? "WhatsApp send failed.",
        });
        return false;
      }

      const updated = simulateSendCampaign(state, campaignId);

      if (updated.ok) {
        persistPrototypeState(updated.data);
        setState(updated.data);
        setNotice({
          type: "success",
          message:
            data.mode === "real"
              ? (data.note ?? "Real WhatsApp test send accepted.")
              : (data.note ??
                  `Simulated send recorded with ${attachmentCount} photo attachment${attachmentCount === 1 ? "" : "s"}. No real WhatsApp message was delivered.`),
        });
        return true;
      }

      setNotice({ type: "error", message: updated.error });
      return false;
    } catch {
      setNotice({
        type: "error",
        message: "WhatsApp backend endpoint is unavailable.",
      });
      return false;
    }
  }

  function resetDemo() {
    const nextState = resetPrototypeState();
    setState(nextState);
    setNotice({
      type: "success",
      message: "Demo data reset. Local prototype changes were cleared.",
    });
  }

  return (
    <main className="min-h-screen bg-[#eefafa] pb-24 text-slate-950 md:pb-0">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col">
        <header className="sticky top-0 z-20 border-b border-teal-100 bg-white/85 px-4 py-3 shadow-sm shadow-teal-950/5 backdrop-blur-xl sm:px-6 md:static md:py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800">
                  Demo store
                </span>
                <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">
                  WhatsApp campaign focus
                </span>
              </div>
              <h1 className="mt-2 text-xl font-semibold tracking-normal text-slate-950 sm:text-3xl">
                {state.store.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {state.store.location} | Owner: {state.store.ownerName} | INR
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <button
                type="button"
                onClick={resetDemo}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-teal-100 bg-white/80 px-3 text-sm font-semibold text-slate-700 shadow-sm shadow-teal-950/5 transition hover:bg-teal-50"
              >
                <RefreshCcw className="h-4 w-4" />
                Reset
              </button>
              <AuthControls />
            </div>
          </div>
          <nav className="mt-4 hidden grid-cols-2 gap-2 sm:grid-cols-4 md:grid">
            <NavButton
              active={activeView === "dashboard"}
              icon={<BarChart3 className="h-4 w-4" />}
              label="Dashboard"
              onClick={() => setActiveView("dashboard")}
            />
            <NavButton
              active={activeView === "inventory"}
              icon={<Boxes className="h-4 w-4" />}
              label="Inventory"
              onClick={() => setActiveView("inventory")}
            />
            <NavButton
              active={activeView === "sales"}
              icon={<ShoppingCart className="h-4 w-4" />}
              label="Sales"
              onClick={() => setActiveView("sales")}
            />
            <NavButton
              active={activeView === "campaigns"}
              icon={<Megaphone className="h-4 w-4" />}
              label="Campaigns"
              onClick={() => setActiveView("campaigns")}
            />
          </nav>
        </header>

        {notice ? (
          <div
            className={`mx-4 mt-4 rounded-md border px-4 py-3 text-sm sm:mx-6 ${
              notice.type === "success"
                ? "border-teal-200 bg-teal-50 text-teal-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {notice.message}
          </div>
        ) : null}

        <div className="flex-1 px-4 py-5 sm:px-6">
          {activeView === "dashboard" ? (
            <DashboardView
              state={state}
              goTo={setActiveView}
            />
          ) : null}
          {activeView === "inventory" ? (
            <InventoryView
              state={state}
              onCreate={(input) => applyResult(createProduct(state, input))}
              onUpdate={(productId, input) =>
                applyResult(updateProduct(state, productId, input))
              }
              onReceive={(productId, quantity) =>
                applyResult(receiveStock(state, productId, quantity))
              }
            />
          ) : null}
          {activeView === "sales" ? (
            <SalesView
              state={state}
              onComplete={(lines) => applyResult(completeSale(state, lines))}
            />
          ) : null}
          {activeView === "campaigns" ? (
            <CampaignView
              state={state}
              onGenerate={generateCampaignThroughBackend}
              onUpdateText={(campaignId, text) =>
                applyResult(updateCampaignText(state, campaignId, text))
              }
              onApprove={(campaignId) =>
                applyResult(approveCampaign(state, campaignId))
              }
              onSimulateSend={sendCampaignThroughBackend}
            />
          ) : null}
        </div>
      </div>
      <MobileBottomNav activeView={activeView} onChange={setActiveView} />
    </main>
  );
}

function AuthControls() {
  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );

  if (!clerkConfigured) {
    return (
      <div className="rounded-md border border-sky-100 bg-sky-50 px-3 py-2 text-sm font-medium text-sky-900">
        Demo owner mode. Clerk keys are not configured.
      </div>
    );
  }

  return (
    <div className="inline-flex items-center justify-center rounded-md border border-teal-100 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-800">
      <SignedOut>
        <SignInButton mode="modal">
          <button type="button">Sign in</button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <div className="flex items-center gap-2">
          <span>Signed in</span>
          <UserButton />
        </div>
      </SignedIn>
    </div>
  );
}

function DashboardView({
  state,
  goTo,
}: {
  state: AppState;
  goTo: (view: View) => void;
}) {
  const summary = getDashboardSummary(state.products, state.sales);
  const trend = getSalesTrend(state.sales);
  const promotableProducts = state.products
    .filter((product) => getStockStatus(product) !== "out-of-stock")
    .sort((a, b) => b.currentQuantity - a.currentQuantity)
    .slice(0, 3);
  const latestCampaign = state.campaigns[0];
  const campaignStatus =
    latestCampaign?.status === "simulated-sent"
      ? "Simulated sent"
      : latestCampaign?.status === "approved"
        ? "Ready to simulate"
        : latestCampaign
          ? "Draft needs approval"
          : "No draft yet";

  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-lg border border-teal-100 bg-white/75 p-4 shadow-xl shadow-teal-950/5 backdrop-blur-xl sm:p-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_360px] lg:items-stretch">
          <div>
            <p className="text-sm font-semibold text-teal-700">
              Today focus
            </p>
            <h2 className="mt-2 max-w-2xl text-2xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
              Launch a WhatsApp sales campaign from live stock.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              {formatInr(summary.todaysRevenue)} revenue today with{" "}
              {formatInr(summary.todaysEstimatedGrossProfit)} estimated gross
              profit. Pick products that are available, generate a message, add
              photos, review, and simulate send.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
              <button
                type="button"
                onClick={() => goTo("campaigns")}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-teal-600 px-4 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700"
              >
                <Megaphone className="h-4 w-4" />
                Create campaign
              </button>
              <button
                type="button"
                onClick={() => goTo("sales")}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-sky-100 bg-sky-50 px-4 text-sm font-semibold text-sky-900 transition hover:bg-sky-100"
              >
                <ShoppingCart className="h-4 w-4" />
                Record sale
              </button>
            </div>
          </div>
          <div className="rounded-lg border border-sky-100 bg-sky-50/80 p-4">
            <p className="text-sm font-semibold text-sky-900">
              Campaign workflow
            </p>
            <div className="mt-3 grid gap-2 text-sm text-slate-700">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-teal-700">
                  1
                </span>
                Choose products in stock
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-teal-700">
                  2
                </span>
                Generate AI draft
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-teal-700">
                  3
                </span>
                Review and simulate send
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Today's revenue"
          value={formatInr(summary.todaysRevenue)}
          detail={`${summary.todaysSalesCount} sale${summary.todaysSalesCount === 1 ? "" : "s"} today`}
          icon={<IndianRupee className="h-5 w-5" />}
        />
        <MetricCard
          label="Estimated gross profit"
          value={formatInr(summary.todaysEstimatedGrossProfit)}
          detail="Operational estimate, not accounting profit"
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <MetricCard
          label="Inventory value"
          value={formatInr(summary.inventoryValue)}
          detail="Quantity x purchase price"
          icon={<Boxes className="h-5 w-5" />}
        />
        <MetricCard
          label="Low stock"
          value={String(summary.lowStockCount)}
          detail="Above zero, at or below minimum"
          icon={<TriangleAlert className="h-5 w-5" />}
        />
        <MetricCard
          label="Out of stock"
          value={String(summary.outOfStockCount)}
          detail="Quantity is zero"
          icon={<PackagePlus className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          title="WhatsApp campaign desk"
          subtitle="Fast path from available stock to owner-approved message"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <CampaignStep
              icon={<Boxes className="h-4 w-4" />}
              label="Ready stock"
              value={`${promotableProducts.length} picks`}
              detail="Products available to promote"
            />
            <CampaignStep
              icon={<Sparkles className="h-4 w-4" />}
              label="Message draft"
              value={latestCampaign ? latestCampaign.generationSource : "None"}
              detail="AI when configured, fallback otherwise"
            />
            <CampaignStep
              icon={<Send className="h-4 w-4" />}
              label="Delivery"
              value="Simulated"
              detail="No customer numbers in V1"
            />
          </div>
          <div className="mt-4 flex flex-col gap-3 rounded-md border border-sky-100 bg-sky-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-sky-950">
                Campaign status: {campaignStatus}
              </p>
              <p className="mt-1 text-sm text-sky-800">
                Promote products already in stock, attach local preview photos,
                and approve before any simulated send.
              </p>
            </div>
            <button
              type="button"
              onClick={() => goTo("campaigns")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700"
            >
              <MessageCircle className="h-4 w-4" />
              Open campaigns
            </button>
          </div>
        </Panel>

        <Panel title="Suggested products" subtitle="Good candidates to promote">
          <div className="space-y-2">
            {promotableProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-start justify-between gap-3 rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5"
              >
                <div>
                  <p className="font-semibold text-slate-950">{product.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {product.currentQuantity} {product.unit} available |{" "}
                    {formatInr(product.sellingPrice)}
                  </p>
                </div>
                <StockBadge status={getStockStatus(product)} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <Panel title="Sales trend" subtitle="Last seven days">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: 0, right: 6, top: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} width={56} />
                <Tooltip formatter={(value) => formatInr(Number(value))} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0f766e"
                  fill="#99f6e4"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Quick actions" subtitle="Fast shop workflows">
          <div className="grid gap-2">
            <ActionButton icon={<ShoppingCart />} onClick={() => goTo("sales")}>
              Record sale
            </ActionButton>
            <ActionButton icon={<Boxes />} onClick={() => goTo("inventory")}>
              Manage inventory
            </ActionButton>
            <ActionButton icon={<Megaphone />} onClick={() => goTo("campaigns")}>
              Create campaign
            </ActionButton>
          </div>
          <p className="mt-4 rounded-md border border-sky-100 bg-sky-50 p-3 text-sm text-sky-900">
            WhatsApp sending is simulated. The app does not collect customer phone
            numbers or deliver real messages.
          </p>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Low-stock attention list" subtitle="Products to reorder soon">
          <div className="space-y-2">
            {summary.lowStockProducts.slice(0, 8).map((product) => (
              <ProductRow key={product.id} product={product} compact />
            ))}
          </div>
        </Panel>

        <Panel title="Recent sales" subtitle="Latest completed sales">
          <div className="space-y-3">
            {summary.recentSales.map((sale) => (
              <div
                key={sale.id}
                className="rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">
                      {formatInr(sale.totalRevenue)}
                    </p>
                    <p className="text-sm text-slate-500">
                      {sale.items.length} item type{sale.items.length === 1 ? "" : "s"} |
                      {" "}
                      {new Date(sale.soldAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <span className="rounded bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-800">
                    Profit {formatInr(sale.estimatedGrossProfit)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function InventoryView({
  state,
  onCreate,
  onUpdate,
  onReceive,
}: {
  state: AppState;
  onCreate: (input: ProductFormInput) => boolean;
  onUpdate: (productId: string, input: ProductFormInput) => boolean;
  onReceive: (productId: string, quantity: number) => boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [stockStatus, setStockStatus] =
    useState<(typeof stockFilters)[number]>("all");
  const [form, setForm] = useState<ProductFormInput>(emptyProductForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [receiveProductId, setReceiveProductId] = useState(state.products[0]?.id ?? "");
  const [receiveQuantity, setReceiveQuantity] = useState(1);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return state.products.filter((product) => {
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery);
      const matchesCategory = category === "All" || product.category === category;
      const matchesStatus =
        stockStatus === "all" || getStockStatus(product) === stockStatus;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [category, query, state.products, stockStatus]);

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      unit: product.unit,
      purchasePrice: product.purchasePrice,
      sellingPrice: product.sellingPrice,
      currentQuantity: product.currentQuantity,
      minStockLevel: product.minStockLevel,
      supplierName: product.supplierName ?? "",
    });
  }

  function submitProduct() {
    const saved = editingId ? onUpdate(editingId, form) : onCreate(form);

    if (saved) {
      setForm(emptyProductForm);
      setEditingId(null);
    }
  }

  return (
    <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Inventory" subtitle="Search, filter, and inspect stock">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-teal-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by product or SKU"
                className="h-11 w-full rounded-md border border-teal-100 bg-white/80 pl-9 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            />
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
          >
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            value={stockStatus}
            onChange={(event) =>
              setStockStatus(event.target.value as (typeof stockFilters)[number])
            }
            className="h-11 rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
          >
            {stockFilters.map((item) => (
              <option key={item} value={item}>
                {labelStockFilter(item)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 space-y-2">
          {filteredProducts.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              onEdit={() => startEdit(product)}
            />
          ))}
          {filteredProducts.length === 0 ? (
            <EmptyState message="No products match the current search or filters." />
          ) : null}
        </div>
      </Panel>

      <div className="space-y-5">
        <Panel
          title={editingId ? "Edit product" : "Add product"}
          subtitle="SKU must be unique"
        >
          <ProductForm
            form={form}
            setForm={setForm}
            submitLabel={editingId ? "Update product" : "Add product"}
            onSubmit={submitProduct}
            onCancel={
              editingId
                ? () => {
                    setEditingId(null);
                    setForm(emptyProductForm);
                  }
                : undefined
            }
          />
        </Panel>

        <Panel title="Receive stock" subtitle="Every stock change is recorded">
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <select
              value={receiveProductId}
              onChange={(event) => setReceiveProductId(event.target.value)}
              className="h-11 rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
            >
              {state.products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={receiveQuantity}
              onChange={(event) => setReceiveQuantity(Number(event.target.value))}
              className="h-11 rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
            />
          </div>
          <button
            type="button"
            onClick={() => onReceive(receiveProductId, receiveQuantity)}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700"
          >
            <PackagePlus className="h-4 w-4" />
            Record received stock
          </button>
        </Panel>
      </div>
    </section>
  );
}

function SalesView({
  state,
  onComplete,
}: {
  state: AppState;
  onComplete: (lines: SaleDraftLine[]) => boolean;
}) {
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<SaleDraftLine[]>([]);

  const matchingProducts = state.products.filter((product) => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return getStockStatus(product) !== "out-of-stock";
    }

    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.sku.toLowerCase().includes(normalizedQuery)
    );
  });

  const draftItems = lines
    .map((line) => {
      const product = state.products.find((item) => item.id === line.productId);
      return product ? { product, quantity: line.quantity } : null;
    })
    .filter(Boolean) as { product: Product; quantity: number }[];

  const draftTotal = draftItems.reduce(
    (total, item) => total + item.quantity * item.product.sellingPrice,
    0,
  );
  const draftCost = draftItems.reduce(
    (total, item) => total + item.quantity * item.product.purchasePrice,
    0,
  );
  const oversoldItem = draftItems.find(
    (item) => item.quantity > item.product.currentQuantity,
  );

  function addProduct(productId: string) {
    setLines((current) => {
      const existing = current.find((line) => line.productId === productId);

      if (existing) {
        return current.map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }

      return [...current, { productId, quantity: 1 }];
    });
  }

  function completeDraftSale() {
    if (onComplete(lines)) {
      setLines([]);
      setQuery("");
    }
  }

  return (
    <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
      <Panel title="Search products" subtitle="Add products to the sale">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-teal-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by product or SKU"
            className="h-11 w-full rounded-md border border-teal-100 bg-white/80 pl-9 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
          />
        </label>
        <div className="mt-4 space-y-2">
          {matchingProducts.slice(0, 10).map((product) => (
            <div
              key={product.id}
              className="flex flex-col gap-3 rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-slate-950">{product.name}</p>
                <p className="text-sm text-slate-500">
                  {product.sku} | {product.currentQuantity} {product.unit} |
                  {" "}
                  {formatInr(product.sellingPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addProduct(product.id)}
                disabled={product.currentQuantity === 0}
                className="inline-flex min-h-10 items-center justify-center rounded-md bg-teal-600 px-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Add
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Current sale" subtitle="Stock reduces only after completion">
        {draftItems.length === 0 ? (
          <EmptyState message="Add products to start a sale." />
        ) : (
          <div className="space-y-3">
            <div className="rounded-md border border-teal-100 bg-teal-50/80 p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-teal-950">
                    Sale basket
                  </p>
                  <p className="text-sm text-teal-800">
                    {draftItems.reduce((total, item) => total + item.quantity, 0)}{" "}
                    unit{draftItems.reduce((total, item) => total + item.quantity, 0) === 1 ? "" : "s"}{" "}
                    across {draftItems.length} product
                    {draftItems.length === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="text-lg font-semibold text-teal-950">
                  {formatInr(draftTotal)}
                </p>
              </div>
            </div>
            {draftItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-950">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      Available: {product.currentQuantity} {product.unit} |
                      {" "}
                      {formatInr(product.sellingPrice)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(event) => {
                        const nextQuantity = Number(event.target.value);
                        setLines((current) =>
                          current.map((line) =>
                            line.productId === product.id
                              ? { ...line, quantity: nextQuantity }
                              : line,
                          ),
                        );
                      }}
                      className="h-10 w-24 rounded-md border border-teal-100 bg-white px-3 text-sm outline-none focus:border-teal-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setLines((current) =>
                          current.filter((line) => line.productId !== product.id),
                        )
                      }
                      className="h-10 rounded-md border border-teal-100 bg-white/80 px-3 text-sm font-semibold text-slate-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                {quantity > product.currentQuantity ? (
                  <p className="mt-2 rounded bg-red-50 p-2 text-sm text-red-800">
                    Only {product.currentQuantity} {product.unit} available.
                    Reduce the quantity to complete this sale.
                  </p>
                ) : null}
              </div>
            ))}

            <div className="rounded-md bg-slate-950 p-4 text-white shadow-lg shadow-slate-950/10">
              <div className="grid gap-3 sm:grid-cols-3">
                <SummaryLine label="Revenue" value={formatInr(draftTotal)} />
                <SummaryLine label="Estimated cost" value={formatInr(draftCost)} />
                <SummaryLine
                  label="Estimated gross profit"
                  value={formatInr(draftTotal - draftCost)}
                />
              </div>
              <p className="mt-3 text-xs text-slate-300">
                Estimated gross profit is not accounting profit.
              </p>
            </div>

            <button
              type="button"
              onClick={completeDraftSale}
              disabled={Boolean(oversoldItem)}
            className="sticky bottom-24 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-teal-600 px-4 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 md:static md:shadow-none"
            >
              <CheckCircle2 className="h-5 w-5" />
              Complete sale and reduce stock
            </button>
          </div>
        )}
      </Panel>
    </section>
  );
}

function CampaignView({
  state,
  onGenerate,
  onUpdateText,
  onApprove,
  onSimulateSend,
}: {
  state: AppState;
  onGenerate: (input: {
    productIds: string[];
    attachments?: CampaignAttachment[];
    offerText: string;
    tone: Campaign["tone"];
    language: Campaign["language"];
  }) => Promise<boolean>;
  onUpdateText: (campaignId: string, text: string) => boolean;
  onApprove: (campaignId: string) => boolean;
  onSimulateSend: (campaignId: string) => Promise<boolean>;
}) {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [offerText, setOfferText] = useState("");
  const [tone, setTone] = useState<Campaign["tone"]>("friendly");
  const [language, setLanguage] = useState<Campaign["language"]>("Hinglish");
  const [isGenerating, setIsGenerating] = useState(false);
  const [attachments, setAttachments] = useState<CampaignAttachment[]>([]);
  const latestCampaign = state.campaigns[0];
  const selectedCount = selectedProducts.length;

  function toggleProduct(productId: string) {
    setSelectedProducts((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }

  async function submitCampaign() {
    setIsGenerating(true);
    await onGenerate({
      productIds: selectedProducts,
      attachments,
      offerText,
      tone,
      language,
    });
    setIsGenerating(false);
  }

  return (
    <section className="grid gap-5 xl:grid-cols-[0.82fr_1.18fr]">
      <Panel
        title="Campaign builder"
        subtitle="Create a WhatsApp sales draft from available stock"
      >
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <CampaignStep
              icon={<Boxes className="h-4 w-4" />}
              label="Products"
              value={String(selectedCount)}
              detail="Selected for this campaign"
            />
            <CampaignStep
              icon={<ImagePlus className="h-4 w-4" />}
              label="Photos"
              value={`${attachments.length}/4`}
              detail="Local preview only"
            />
            <CampaignStep
              icon={<CheckCircle2 className="h-4 w-4" />}
              label="Approval"
              value="Required"
              detail="Owner controls final text"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-800">
              Select products
            </label>
            <div className="mt-2 max-h-72 space-y-2 overflow-auto rounded-md border border-teal-100 bg-white/60 p-2">
              {state.products
                .filter((product) => getStockStatus(product) !== "out-of-stock")
                .slice(0, 16)
                .map((product) => (
                  <label
                    key={product.id}
                    className="flex cursor-pointer items-start gap-3 rounded-md border border-transparent bg-white/80 p-3 text-sm shadow-sm shadow-teal-950/5 transition hover:border-teal-200 hover:bg-teal-50/70"
                  >
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(product.id)}
                      onChange={() => toggleProduct(product.id)}
                      className="mt-1"
                    />
                    <span>
                      <span className="block font-semibold text-slate-950">
                        {product.name}
                      </span>
                      <span className="text-slate-500">
                        {product.sku} | {product.currentQuantity} {product.unit}
                      </span>
                    </span>
                  </label>
                ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-slate-800">
              Offer or discount
            </span>
            <input
              value={offerText}
              onChange={(event) => setOfferText(event.target.value)}
              placeholder="Example: 5 percent off this week"
              className="mt-2 h-11 w-full rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          <div>
            <label className="text-sm font-semibold text-slate-800">
              Attach photos
            </label>
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-teal-200 bg-teal-50/60 px-4 py-5 text-center text-sm text-slate-600 transition hover:bg-teal-50">
              <ImagePlus className="mb-2 h-5 w-5 text-teal-700" />
              Add product photos for preview
              <span className="mt-1 text-xs text-slate-500">
                Local prototype only. Photos are not uploaded.
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={async (event) => {
                  const files = Array.from(event.target.files ?? []);
                  const nextAttachments = await Promise.all(
                    files.slice(0, 4).map(readImageAttachment),
                  );
                  setAttachments((current) =>
                    [...current, ...nextAttachments].slice(0, 4),
                  );
                  event.target.value = "";
                }}
              />
            </label>
            {attachments.length > 0 ? (
              <AttachmentGrid
                attachments={attachments}
                onRemove={(attachmentId) =>
                  setAttachments((current) =>
                    current.filter((item) => item.id !== attachmentId),
                  )
                }
              />
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">Tone</span>
              <select
                value={tone}
                onChange={(event) => setTone(event.target.value as Campaign["tone"])}
                className="mt-2 h-11 w-full rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
              >
                <option value="friendly">Friendly</option>
                <option value="direct">Direct</option>
                <option value="festive">Festive</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">Language</span>
              <select
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value as Campaign["language"])
                }
                className="mt-2 h-11 w-full rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
              >
                <option>Hinglish</option>
                <option>English</option>
                <option>Hindi</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={submitCampaign}
            disabled={isGenerating}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-teal-600 px-4 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 disabled:bg-slate-300"
          >
            <WandSparkles className="h-5 w-5" />
            {isGenerating ? "Generating..." : "Generate editable message"}
          </button>
        </div>
      </Panel>

      <div className="space-y-5">
        <Panel title="WhatsApp-style preview" subtitle="Owner approval required">
          {latestCampaign ? (
            <CampaignPreview
              key={latestCampaign.id}
              campaign={latestCampaign}
              onUpdateText={onUpdateText}
              onApprove={onApprove}
              onSimulateSend={onSimulateSend}
            />
          ) : (
            <EmptyState message="Generate a campaign to see the editable preview." />
          )}
        </Panel>

        <Panel title="Campaign history" subtitle="Simulated activity only">
          <div className="space-y-2">
            {state.campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-950">
                      {campaign.productNames.join(", ")}
                    </p>
                    <p className="text-sm text-slate-500">
                      {campaign.language} | {campaign.tone} |{" "}
                      {campaign.generationSource} | {campaign.attachments?.length ?? 0} photo
                      {(campaign.attachments?.length ?? 0) === 1 ? "" : "s"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(campaign.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <span className="rounded bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-800">
                    {campaignStatusLabel(campaign.status)}
                  </span>
                </div>
              </div>
            ))}
            {state.campaigns.length === 0 ? (
              <EmptyState message="No campaign drafts yet." />
            ) : null}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function CampaignPreview({
  campaign,
  onUpdateText,
  onApprove,
  onSimulateSend,
}: {
  campaign: Campaign;
  onUpdateText: (campaignId: string, text: string) => boolean;
  onApprove: (campaignId: string) => boolean;
  onSimulateSend: (campaignId: string) => Promise<boolean>;
}) {
  const [previewText, setPreviewText] = useState(campaign.editedText);
  const attachments = campaign.attachments ?? [];

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <CampaignStep
          icon={<Sparkles className="h-4 w-4" />}
          label="Source"
          value={campaign.generationSource === "ai" ? "AI" : "Fallback"}
          detail="Editable before approval"
        />
        <CampaignStep
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Status"
          value={campaignStatusLabel(campaign.status)}
          detail="Owner approval required"
        />
        <CampaignStep
          icon={<ImagePlus className="h-4 w-4" />}
          label="Photos"
          value={String(attachments.length)}
          detail="Local preview only"
        />
      </div>
      <div className="rounded-lg border border-teal-100 bg-teal-50/70 p-3 shadow-inner shadow-teal-950/5 backdrop-blur">
        <div className="mb-3 flex items-center gap-2 border-b border-teal-100 pb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white">
            SH
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-950">
              Campaign preview
            </p>
            <p className="text-xs text-slate-500">
              {campaign.productNames.slice(0, 2).join(", ")}
            </p>
          </div>
          <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-teal-800">
            {campaignStatusLabel(campaign.status)}
          </span>
        </div>
        <div className="ml-auto max-w-[94%] rounded-lg rounded-tr-sm bg-white/95 p-3 shadow-lg shadow-teal-950/10">
          {attachments.length > 0 ? (
            <AttachmentGrid attachments={attachments} compact />
          ) : null}
          <textarea
            value={previewText}
            onChange={(event) => setPreviewText(event.target.value)}
            rows={8}
            className="mt-2 w-full resize-none rounded-md border border-transparent bg-white/95 text-sm leading-6 text-slate-950 outline-none focus:border-teal-500"
          />
          <p className="text-right text-[11px] font-medium text-slate-400">
            Preview only
          </p>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onUpdateText(campaign.id, previewText)}
          className="min-h-11 rounded-md border border-teal-100 bg-white/80 px-3 text-sm font-semibold text-slate-700 transition hover:bg-teal-50"
        >
          Save edits
        </button>
        <button
          type="button"
          onClick={() => onApprove(campaign.id)}
          disabled={campaign.status === "simulated-sent"}
          className="min-h-11 rounded-md bg-slate-950 px-3 text-sm font-semibold text-white disabled:bg-slate-300"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={() => onSimulateSend(campaign.id)}
          disabled={campaign.status !== "approved"}
          className="min-h-11 rounded-md bg-teal-600 px-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Simulate send
        </button>
      </div>
      <p className="text-sm text-slate-500">
        Preview only. No real WhatsApp message will be delivered in simulated mode.
      </p>
    </div>
  );
}

function CampaignStep({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-normal text-teal-700">
        <span className="rounded-md bg-teal-50 p-1.5 text-teal-700">
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-3 text-lg font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
    </div>
  );
}

function AttachmentGrid({
  attachments,
  onRemove,
  compact = false,
}: {
  attachments: CampaignAttachment[];
  onRemove?: (attachmentId: string) => void;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "grid grid-cols-2 gap-2"
          : "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4"
      }
    >
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="relative overflow-hidden rounded-md border border-teal-100 bg-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={attachment.dataUrl}
            alt={attachment.name}
            className="aspect-square w-full object-cover"
          />
          <div className="border-t border-teal-100 p-2 text-xs text-slate-500">
            <p className="truncate font-medium">{attachment.name}</p>
            {!compact ? (
              <p>{Math.max(1, Math.round(attachment.size / 1024))} KB</p>
            ) : null}
          </div>
          {onRemove ? (
            <button
              type="button"
              aria-label={`Remove ${attachment.name}`}
              onClick={() => onRemove(attachment.id)}
              className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function readImageAttachment(file: File): Promise<CampaignAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl: String(reader.result),
      });
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function ProductForm({
  form,
  setForm,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  form: ProductFormInput;
  setForm: (form: ProductFormInput) => void;
  submitLabel: string;
  onSubmit: () => void;
  onCancel?: () => void;
}) {
  function updateField<K extends keyof ProductFormInput>(
    key: K,
    value: ProductFormInput[K],
  ) {
    setForm({ ...form, [key]: value });
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput
          label="Product name"
          value={form.name}
          onChange={(value) => updateField("name", value)}
        />
        <TextInput
          label="SKU"
          value={form.sku}
          onChange={(value) => updateField("sku", value)}
        />
        <TextInput
          label="Category"
          value={form.category}
          onChange={(value) => updateField("category", value)}
        />
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">Unit</span>
          <select
            value={form.unit}
            onChange={(event) => updateField("unit", event.target.value as Unit)}
            className="mt-2 h-11 w-full rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none focus:border-teal-500"
          >
            {units.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
        </label>
        <NumberInput
          label="Purchase price"
          value={form.purchasePrice}
          onChange={(value) => updateField("purchasePrice", value)}
        />
        <NumberInput
          label="Selling price"
          value={form.sellingPrice}
          onChange={(value) => updateField("sellingPrice", value)}
        />
        <NumberInput
          label="Current quantity"
          value={form.currentQuantity}
          onChange={(value) => updateField("currentQuantity", value)}
        />
        <NumberInput
          label="Minimum stock level"
          value={form.minStockLevel}
          onChange={(value) => updateField("minStockLevel", value)}
        />
      </div>
      <TextInput
        label="Supplier name"
        value={form.supplierName ?? ""}
        onChange={(value) => updateField("supplierName", value)}
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onSubmit}
          className="min-h-11 rounded-md bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700"
        >
          {submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-md border border-teal-100 bg-white/80 px-4 text-sm font-semibold text-slate-700"
          >
            Cancel edit
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ProductRow({
  product,
  compact = false,
  onEdit,
}: {
  product: Product;
  compact?: boolean;
  onEdit?: () => void;
}) {
  const status = getStockStatus(product);

  return (
    <div className="rounded-md border border-teal-100 bg-white/70 p-3 shadow-sm shadow-teal-950/5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-slate-950">{product.name}</p>
            <StockBadge status={status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {product.sku} | {product.category} | {product.currentQuantity}{" "}
            {product.unit} | Min {product.minStockLevel}
          </p>
          {!compact ? (
            <p className="mt-1 text-sm text-slate-500">
              Buy {formatInr(product.purchasePrice)} | Sell{" "}
              {formatInr(product.sellingPrice)}
              {product.supplierName ? ` | ${product.supplierName}` : ""}
            </p>
          ) : null}
        </div>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="min-h-10 rounded-md border border-teal-100 bg-white/80 px-3 text-sm font-semibold text-slate-700 transition hover:bg-teal-50"
          >
            Edit
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-teal-100 bg-white/75 p-4 shadow-lg shadow-teal-950/5 backdrop-blur-xl sm:p-5">
      <div className="mb-4">
        <h2 className="text-lg font-semibold tracking-normal text-slate-950">
          {title}
        </h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-teal-100 bg-white/80 p-4 shadow-lg shadow-teal-950/5 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className="rounded-md bg-teal-50 p-2 text-teal-700">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-normal text-slate-950">
        {value}
      </p>
      <p className="mt-1 text-sm text-slate-500">{detail}</p>
    </div>
  );
}

function NavButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition ${
        active
          ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
          : "border border-teal-100 bg-white/70 text-slate-600 hover:bg-teal-50"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function MobileBottomNav({
  activeView,
  onChange,
}: {
  activeView: View;
  onChange: (view: View) => void;
}) {
  const items: Array<{
    view: View;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      view: "dashboard",
      label: "Home",
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      view: "inventory",
      label: "Stock",
      icon: <Boxes className="h-5 w-5" />,
    },
    {
      view: "sales",
      label: "Sale",
      icon: <ShoppingCart className="h-5 w-5" />,
    },
    {
      view: "campaigns",
      label: "Promote",
      icon: <Megaphone className="h-5 w-5" />,
    },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-teal-100 bg-white/90 px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 shadow-[0_-8px_24px_rgba(15,118,110,0.10)] backdrop-blur-xl md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {items.map((item) => {
          const active = activeView === item.view;

          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onChange(item.view)}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs font-semibold transition ${
                active
                  ? "bg-teal-600 text-white shadow-sm shadow-teal-600/20"
                  : "text-slate-500 hover:bg-teal-50"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function ActionButton({
  icon,
  children,
  onClick,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700"
    >
      <span className="[&>svg]:h-4 [&>svg]:w-4">{icon}</span>
      {children}
    </button>
  );
}

function StockBadge({ status }: { status: StockStatus }) {
  const styles = {
    "in-stock": "bg-teal-100 text-teal-800",
    "low-stock": "bg-sky-100 text-sky-900",
    "out-of-stock": "bg-red-100 text-red-800",
  };

  return (
    <span className={`rounded px-2 py-1 text-xs font-semibold ${styles[status]}`}>
      {labelStockFilter(status)}
    </span>
  );
}

function TextInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
      />
    </label>
  );
}

function NumberInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-11 w-full rounded-md border border-teal-100 bg-white/80 px-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
      />
    </label>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-300">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-dashed border-teal-200 bg-white/60 p-5 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

function labelStockFilter(status: (typeof stockFilters)[number] | StockStatus) {
  switch (status) {
    case "in-stock":
      return "In stock";
    case "low-stock":
      return "Low stock";
    case "out-of-stock":
      return "Out of stock";
    default:
      return "All stock";
  }
}

function campaignStatusLabel(status: Campaign["status"]) {
  switch (status) {
    case "draft":
      return "Draft";
    case "approved":
      return "Approved";
    case "simulated-sent":
      return "Simulated sent";
  }
}

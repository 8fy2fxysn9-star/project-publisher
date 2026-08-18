"use client";

import dynamic from "next/dynamic";

const HardwareStoreApp = dynamic(
  () =>
    import("@/components/hardware-store-app").then(
      (module) => module.HardwareStoreApp,
    ),
  {
    ssr: false,
    loading: () => (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f1eb] p-6 text-stone-900">
        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          Loading demo store...
        </div>
      </main>
    ),
  },
);

export function HardwareStoreShell() {
  return <HardwareStoreApp />;
}

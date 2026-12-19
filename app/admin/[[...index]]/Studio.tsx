"use client";

import dynamic from "next/dynamic";

// ssr: false keeps Sanity Studio out of the server bundle entirely;
// it downloads only when someone opens /admin.
const StudioClient = dynamic(() => import("./StudioClient"), {
  ssr: false,
  loading: () => (
    <div className="flex h-dvh items-center justify-center bg-black text-sm text-white/60">
      Loading Studio…
    </div>
  ),
});

export default function Studio() {
  return <StudioClient />;
}

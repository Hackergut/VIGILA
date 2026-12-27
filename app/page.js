"use client";
/* Home = exact clone of the Muse Space (cybersecurity-saas).
 * The Space App is client-only by design (hash routing, localStorage
 * language/consent, canvas/ASCII), so it renders with ssr:false
 * inside a React Query provider, exactly like the Space main.tsx.
 * Secondary routes (/blog, /pricing, /docs, /free-scan, legal…)
 * are untouched and keep their own funnel/SEO surfaces. */
import dynamic from "next/dynamic";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const SpaceApp = dynamic(
  () => import("../space/App").then(m => m.App),
  {
    ssr: false,
    loading: () => (
      <div style={{ minHeight: "100vh", background: "#000000" }} aria-hidden="true" />
    ),
  },
);

export default function Page() {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <div className="vigila-space-home">
        <SpaceApp />
      </div>
    </QueryClientProvider>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 600_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  useEffect(() => {
    const blurNumberOnWheel = () => {
      const el = document.activeElement;
      if (el instanceof HTMLInputElement && el.type === "number") {
        el.blur();
      }
    };
    window.addEventListener("wheel", blurNumberOnWheel, { passive: true });
    return () => window.removeEventListener("wheel", blurNumberOnWheel);
  }, []);

  useEffect(() => {
    let visitorId = localStorage.getItem("visitor_id") || "";
    if (!visitorId) {
      visitorId = `vis_${Math.random().toString(36).substring(2, 15)}${Date.now().toString(36)}`;
      localStorage.setItem("visitor_id", visitorId);
    }
    fetch("/api/visitor", {
      method: "GET",
      headers: { "x-visitor-id": visitorId },
      cache: "no-store",
    }).catch(() => {});
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <CustomerAuthProvider>
        <CartProvider>
          {children}
          <Toaster richColors position="top-center" />
        </CartProvider>
      </CustomerAuthProvider>
    </QueryClientProvider>
  );
}

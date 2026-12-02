"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PublicCustomerProfile } from "@/lib/types";

interface CustomerAuthContextValue {
  customer: PublicCustomerProfile | null;
  loading: boolean;
  setCustomer: React.Dispatch<React.SetStateAction<PublicCustomerProfile | null>>;
  refreshCustomer: () => Promise<PublicCustomerProfile | null>;
  logoutCustomer: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | undefined>(undefined);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<PublicCustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCustomer = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setCustomer(null);
        return null;
      }
      const json = await res.json();
      if (json?.authenticated && json?.data) {
        setCustomer(json.data as PublicCustomerProfile);
        return json.data as PublicCustomerProfile;
      }
      setCustomer(null);
      return null;
    } catch {
      setCustomer(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCustomer();
  }, [refreshCustomer]);

  const logoutCustomer = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors and clear local session state
    }
    setCustomer(null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{ customer, loading, setCustomer, refreshCustomer, logoutCustomer }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error("useCustomerAuth must be used inside CustomerAuthProvider");
  }
  return ctx;
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

export default function CustomerLoginPage() {
  const router = useRouter();
  const { customer, loading, setCustomer } = useCustomerAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && customer) {
      router.replace("/account");
    }
  }, [loading, customer, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      setError("Please enter your phone number/email and password");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        const msg = json?.message || "Invalid credentials";
        setError(msg);
        toast.error(msg);
        return;
      }
      setCustomer(json.data);
      toast.success("Welcome back to STL WEAR");
      router.push("/account");
    } catch {
      setError("Unable to reach server. Please try again.");
      toast.error("Sign in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-neutral-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <Image
            src="/stl-wear-brand-logo.png"
            alt="STL WEAR"
            width={120}
            height={88}
            className="h-14 w-auto object-contain"
            priority
          />
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Customer Sign In
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500">
            সাইন ইন করে আপনার অর্ডারের লাইভ অবস্থা ও প্রোফাইল দেখুন।
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="customer-identifier"
              className="block text-xs font-semibold text-neutral-700 uppercase tracking-wide"
            >
              Phone Number or Email
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="customer-identifier"
                type="text"
                autoComplete="username"
                placeholder="e.g. 01944576159 or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="pl-9 h-11"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="customer-password"
              className="block text-xs font-semibold text-neutral-700 uppercase tracking-wide"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="customer-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9 pr-10 h-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-black hover:bg-neutral-800 text-white font-semibold cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{submitting ? "Signing In..." : "Sign In"}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="space-y-2.5 pt-3 border-t border-neutral-100 text-center text-xs sm:text-sm">
          <p className="text-neutral-600">
            নতুন কাস্টমার?{" "}
            <Link href="/register" className="font-bold text-black hover:underline">
              Create an Account (Sign Up)
            </Link>
          </p>
          <p>
            <Link
              href="/track-order"
              className="text-neutral-500 hover:text-black underline-offset-4 hover:underline"
            >
              অ্যাকাউন্ট ছাড়া অর্ডার ট্র্যাক করতে চান? Track Order
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

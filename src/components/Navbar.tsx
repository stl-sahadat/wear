"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  LoaderCircle,
  Menu,
  PackageX,
  Search,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { WEB_SETTINGS } from "@/lib/constants";
import type { Product } from "@/lib/types";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/track-order", label: "Track Order" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const { cart } = useCart();
  const { customer } = useCustomerAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const cacheRef = useRef<Map<string, Product[]>>(new Map());

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        desktopRef.current &&
        !desktopRef.current.contains(target) &&
        (!mobileRef.current || !mobileRef.current.contains(target))
      ) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearching(false);
      setDropdownOpen(false);
      return;
    }
    const key = trimmed.toLowerCase();
    if (cacheRef.current.has(key)) {
      setResults(cacheRef.current.get(key) || []);
      setSearching(false);
      setDropdownOpen(true);
      return;
    }
    setSearching(true);
    setDropdownOpen(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?searchTerm=${encodeURIComponent(trimmed)}&limit=6`
        );
        const json = await res.json();
        const items: Product[] = json?.data || [];
        cacheRef.current.set(key, items);
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  if (pathname?.startsWith("/admin")) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    setMobileOpen(false);
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/products");
    }
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setDropdownOpen(false);
  };

  const renderDropdown = (isMobile = false) => {
    if (!dropdownOpen || !query.trim()) return null;
    return (
      <div
        className={`absolute mt-2 z-50 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden ${
          isMobile
            ? "left-0 right-0 top-full w-full"
            : "right-0 top-full w-[340px] md:w-[380px] lg:w-[420px]"
        }`}
      >
        <div className="px-3.5 py-2 bg-neutral-50/90 border-b border-gray-100 flex items-center justify-between text-xs text-neutral-500 font-medium">
          <span>Products ({results.length})</span>
          <span className="text-[11px] text-neutral-400">Instant results</span>
        </div>

        {searching && results.length === 0 ? (
          <div className="p-3 space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-11 h-11 bg-neutral-200 rounded-lg shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 bg-neutral-200 rounded-md w-3/4" />
                  <div className="h-3 bg-neutral-100 rounded-md w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="max-h-[320px] overflow-y-auto divide-y divide-neutral-100 py-1">
            {results.map((item) => (
              <Link
                key={item._id}
                href={`/products/${item._id}`}
                onClick={() => {
                  setDropdownOpen(false);
                  setMobileOpen(false);
                  setQuery("");
                }}
                className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-50 transition-colors group cursor-pointer"
              >
                <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-neutral-100 shrink-0 border border-neutral-200/70">
                  {item.photo?.[0] ? (
                    <Image
                      src={item.photo[0]}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                      sizes="44px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-400 text-[10px]">
                      No img
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate group-hover:text-black transition-colors">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-semibold text-neutral-900">
                      ৳{item.price}
                    </span>
                    {item.category && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-medium truncate max-w-[120px]">
                        {item.category}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-700 transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-4 py-7 text-center">
            <PackageX className="w-8 h-8 mx-auto text-neutral-300 mb-1.5" />
            <p className="text-sm font-medium text-neutral-700">No products found</p>
            <p className="text-xs text-neutral-400 mt-0.5">
              Try searching with a different keyword
            </p>
          </div>
        )}

        <div className="p-2 bg-neutral-50/90 border-t border-neutral-100">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-2 px-3 text-xs font-semibold text-center text-neutral-900 hover:text-white bg-white hover:bg-black border border-neutral-200 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>View all results for &quot;{query}&quot;</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <nav className="sticky top-0 z-50 py-2 duration-300 bg-white/90 shadow-md backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-1 flex items-center justify-start">
              <div className="md:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open Menu"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </div>
              <div className="hidden md:flex items-center space-x-1 lg:space-x-3">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 rounded-md text-sm lg:text-base font-medium transition-colors ${
                      pathname === link.href
                        ? "text-black font-semibold bg-gray-100"
                        : "text-gray-700 hover:text-black hover:bg-gray-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex-shrink-0 flex items-center justify-center">
              <Link href="/" className="flex items-center min-h-[56px] md:min-h-[68px]">
                <Image
                  height={120}
                  width={160}
                  src={WEB_SETTINGS.logo}
                  alt={WEB_SETTINGS.siteName}
                  className="h-[52px] w-auto md:h-[64px] object-contain"
                  priority
                />
              </Link>
            </div>

            <div className="flex-1 flex items-center justify-end space-x-2 sm:space-x-3">
              <div ref={desktopRef} className="relative hidden sm:block">
                <form onSubmit={handleSubmit} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search products..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => {
                      if (query.trim()) setDropdownOpen(true);
                    }}
                    className="w-36 md:w-48 lg:w-60 pl-9 pr-8 h-9 text-sm bg-gray-50 border-gray-200 rounded-full focus-visible:ring-1 focus-visible:ring-black transition-all"
                  />
                  {searching ? (
                    <LoaderCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 animate-spin" />
                  ) : query ? (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-black rounded-full hover:bg-gray-200/60 transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </form>
                {renderDropdown(false)}
              </div>

              <Link
                href={customer ? "/account" : "/login"}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 hover:border-black text-xs lg:text-sm font-semibold text-gray-800 hover:text-black transition-colors whitespace-nowrap"
                aria-label={customer ? "My Account" : "Sign In"}
              >
                <User className="w-3.5 h-3.5" />
                <span>{customer ? customer.name.split(" ")[0] : "Sign In"}</span>
              </Link>

              <Link
                href="/cart"
                className="relative flex items-center justify-center p-1 hover:opacity-75 transition-opacity"
                aria-label="Shopping Cart"
              >
                <Image
                  src="https://cdn-icons-png.flaticon.com/512/3225/3225209.png"
                  alt="Cart"
                  height={40}
                  width={40}
                  className="w-8 h-8 grayscale brightness-0 object-contain"
                />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] font-bold min-w-4 h-4 rounded-full flex items-center justify-center px-1 shadow-sm">
                    {cart.length}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div className="md:hidden">
        <div
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-0 z-[999] bg-black/60 backdrop-blur-xs transition-opacity duration-300 ${
            mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          aria-hidden={!mobileOpen}
        />
        <aside
          className={`fixed inset-y-0 left-0 z-[1000] w-[285px] sm:w-[320px] max-w-[85vw] h-dvh bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-label="Mobile Navigation Drawer"
        >
          <div className="h-20 py-2 px-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[60px]"
            >
              <Image
                height={120}
                width={160}
                src={WEB_SETTINGS.logo}
                alt={WEB_SETTINGS.siteName}
                className="h-[52px] w-auto object-contain"
              />
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(false)}
              aria-label="Close Menu"
              className="rounded-full hover:bg-gray-100 text-gray-700 hover:text-black cursor-pointer"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-white">
            <div ref={mobileRef} className="relative">
              <form onSubmit={handleSubmit} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => {
                    if (query.trim()) setDropdownOpen(true);
                  }}
                  className="w-full pl-9 pr-8 h-10 text-sm bg-gray-50 border-gray-200 rounded-lg"
                />
                {searching ? (
                  <LoaderCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 animate-spin" />
                ) : query ? (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-black rounded-full hover:bg-gray-200/60 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </form>
              {renderDropdown(true)}
            </div>

            <div className="space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    pathname === link.href
                      ? "text-black bg-gray-100 font-semibold"
                      : "text-gray-700 hover:text-black hover:bg-gray-50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="pt-3 mt-3 border-t border-gray-100 space-y-1">
                {customer ? (
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-base font-semibold text-black bg-gray-100"
                  >
                    <User className="w-4 h-4" />
                    <span>My Account ({customer.name.split(" ")[0]})</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-base font-semibold text-gray-900 hover:bg-gray-50"
                    >
                      <User className="w-4 h-4" />
                      <span>Sign In</span>
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-base font-medium text-gray-700 hover:text-black hover:bg-gray-50"
                    >
                      Create Account (Sign Up)
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

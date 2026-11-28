import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-extrabold text-neutral-900 tracking-tight">404</h1>
      <p className="mt-3 text-base text-neutral-600 max-w-md">
        The page you are looking for could not be found.
      </p>
      <Link href="/" className="mt-6">
        <Button className="bg-black text-white hover:bg-neutral-800 rounded-full px-8">
          Back to Home
        </Button>
      </Link>
    </div>
  );
}

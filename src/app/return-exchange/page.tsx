import React from "react";
import { RotateCcw } from "lucide-react";
import { RETURN_EXCHANGE_CONTENT } from "@/lib/constants";

export const metadata = {
  title: "Return & Exchange Policy | STL WEAR",
};

export default function ReturnExchangePage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
          <div className="bg-white border-b border-black p-6 sm:p-8">
            <div className="flex items-center space-x-3">
              <RotateCcw className="text-black w-8 h-8" />
              <h1 className="text-2xl sm:text-3xl font-bold text-black">
                {RETURN_EXCHANGE_CONTENT.title}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-black">1. Return Policy</h2>
              <div className="bg-neutral-50 border border-neutral-200 p-6 rounded-xl">
                <ul className="space-y-3.5 text-neutral-700 leading-relaxed">
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-black mt-2 shrink-0" />
                    <span className="whitespace-pre-line">
                      {RETURN_EXCHANGE_CONTENT.returnPolicyText}
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-black">2. Exchange Policy</h2>
              <div className="bg-neutral-50 border border-neutral-200 p-6 rounded-xl">
                <ul className="space-y-3.5 text-neutral-700 leading-relaxed">
                  {RETURN_EXCHANGE_CONTENT.exchangePoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-3">
                      <span className="w-2 h-2 rounded-full bg-black mt-2 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

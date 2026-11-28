import React from "react";
import { Truck } from "lucide-react";
import { SHIPPING_POLICY_CONTENT } from "@/lib/constants";

export const metadata = {
  title: "Shipping Policy | STL WEAR",
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
          <div className="bg-white border-b border-black p-6 sm:p-8">
            <div className="flex items-center space-x-3">
              <Truck className="text-black w-8 h-8" />
              <h1 className="text-2xl sm:text-3xl font-bold text-black">
                {SHIPPING_POLICY_CONTENT.title}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-4">
              <p className="text-neutral-700 leading-relaxed text-base">
                {SHIPPING_POLICY_CONTENT.deliveryMethods}
              </p>
              <div className="bg-neutral-100 border-l-4 border-black p-4 rounded-lg">
                <p className="text-neutral-800 italic">
                  {SHIPPING_POLICY_CONTENT.courierDisclaimer}
                </p>
              </div>
              <div className="bg-neutral-50 border border-neutral-200 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-neutral-900 mb-3">
                  {SHIPPING_POLICY_CONTENT.timeframeTitle}
                </h3>
                <p className="text-neutral-700 leading-relaxed">
                  {SHIPPING_POLICY_CONTENT.timeframeText}
                </p>
              </div>
              <div className="bg-neutral-100 border-l-4 border-black p-4 rounded-lg">
                <div className="flex items-center">
                  <div className="ml-3">
                    <p className="text-neutral-800 font-medium">
                      {SHIPPING_POLICY_CONTENT.advancePaymentText}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

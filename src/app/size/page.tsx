import React from "react";
import { Ruler } from "lucide-react";
import { SIZE_GUIDE_CONTENT } from "@/lib/constants";

export const metadata = {
  title: "Size Guide | STL WEAR",
};

export default function SizeGuidePage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
          <div className="bg-white border-b border-black p-6 sm:p-8">
            <div className="flex items-center space-x-3">
              <Ruler className="text-black w-8 h-8" />
              <h1 className="text-2xl sm:text-3xl font-bold text-black">
                {SIZE_GUIDE_CONTENT.title}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-10">
              <h2 className="text-xl font-bold text-black mb-4">
                {SIZE_GUIDE_CONTENT.dropShoulderTitle}
              </h2>
              <div className="overflow-x-auto border border-neutral-200 rounded-xl">
                <table className="min-w-full divide-y divide-neutral-200">
                  <thead className="bg-neutral-50">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-neutral-700 tracking-wider">
                        Size
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-neutral-700 tracking-wider">
                        Chest (inches)
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-neutral-700 tracking-wider">
                        Length (inches)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-neutral-200">
                    {SIZE_GUIDE_CONTENT.dropShoulderSizes.map((row) => (
                      <tr key={row.size} className="hover:bg-neutral-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-black">
                          {row.size}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                          {row.chest}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                          {row.length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-black mb-4">
                {SIZE_GUIDE_CONTENT.halfSleeveTitle}
              </h2>
              <div className="overflow-x-auto border border-neutral-200 rounded-xl">
                <table className="min-w-full divide-y divide-neutral-200">
                  <thead className="bg-neutral-50">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-neutral-700 tracking-wider">
                        Size
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-neutral-700 tracking-wider">
                        Chest (inches)
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-neutral-700 tracking-wider">
                        Length (inches)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-neutral-200">
                    {SIZE_GUIDE_CONTENT.halfSleeveSizes.map((row) => (
                      <tr key={row.size} className="hover:bg-neutral-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-black">
                          {row.size}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                          {row.chest}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                          {row.length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { ScrollText } from "lucide-react";
import { TERMS_CONTENT } from "@/lib/constants";

export const metadata = {
  title: "Terms and Conditions | STL WEAR",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
          <div className="bg-white border-b border-black p-6 sm:p-8">
            <div className="flex items-center space-x-3">
              <ScrollText className="text-black w-8 h-8" />
              <h1 className="text-2xl sm:text-3xl font-bold text-black">
                {TERMS_CONTENT.title}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center mb-8">
              <p className="mt-2 text-neutral-700">{TERMS_CONTENT.lastUpdated}</p>
            </div>

            <div className="space-y-6">
              <section className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  {TERMS_CONTENT.termsHeading}
                </h3>
                <div className="space-y-4 text-gray-700">
                  <p className="leading-relaxed whitespace-pre-line">
                    {TERMS_CONTENT.fullDocument}
                  </p>

                  <div className="bg-neutral-50 border border-neutral-200 p-4 rounded-xl space-y-3">
                    {TERMS_CONTENT.extraClauses.map((clause, idx) => (
                      <p key={idx} className="leading-relaxed text-neutral-700">
                        {clause}
                      </p>
                    ))}
                  </div>
                </div>
              </section>

              <section className="space-y-4 border-t border-neutral-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800">
                  {TERMS_CONTENT.feedbackHeading}
                </h3>
                <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                  <p className="text-neutral-700">{TERMS_CONTENT.feedbackText}</p>
                  <p className="text-neutral-900 font-medium mt-2">
                    অভিযোগ বা পরামর্শ পাঠান:{" "}
                    <a
                      href={`mailto:${TERMS_CONTENT.feedbackEmail}`}
                      className="underline hover:text-black"
                    >
                      {TERMS_CONTENT.feedbackEmail}
                    </a>
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

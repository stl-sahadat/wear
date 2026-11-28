import React from "react";
import { ABOUT_CONTENT } from "@/lib/constants";

export const metadata = {
  title: "About STL WEAR | STL WEAR",
};

export default function AboutPage() {
  return (
    <div className="w-full bg-white">
      <div
        className="relative h-[420px] sm:h-[480px] lg:h-[520px] bg-cover bg-center"
        style={{ backgroundImage: `url('${ABOUT_CONTENT.heroImage}')` }}
      >
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            {ABOUT_CONTENT.heroTitle}
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-6 text-neutral-900">
            {ABOUT_CONTENT.storyTitle}
          </h2>
          <div
            className="mb-6 leading-relaxed tiptap-content text-neutral-700 text-base sm:text-lg"
            dangerouslySetInnerHTML={{ __html: ABOUT_CONTENT.storyText }}
          />

          <h2 className="text-3xl font-bold mb-6 mt-10 text-neutral-900">
            {ABOUT_CONTENT.missionTitle}
          </h2>
          <div
            className="mb-6 leading-relaxed tiptap-content text-neutral-700 text-base sm:text-lg"
            dangerouslySetInnerHTML={{ __html: ABOUT_CONTENT.missionText }}
          />

          <h2 className="text-3xl font-bold mb-6 mt-10 text-neutral-900">
            {ABOUT_CONTENT.qualityTitle}
          </h2>
          <div
            className="mb-6 leading-relaxed tiptap-content text-neutral-700 text-base sm:text-lg"
            dangerouslySetInnerHTML={{ __html: ABOUT_CONTENT.qualityText }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
            {ABOUT_CONTENT.featureCards.map((card) => (
              <div key={card.title} className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-4 text-neutral-900">
                  {card.title}
                </h3>
                <div className="leading-relaxed tiptap-content text-neutral-700">
                  <p>{card.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

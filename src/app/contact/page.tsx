import React from "react";
import { Clock, MapPin, Phone } from "lucide-react";
import { CONTACT_CONTENT } from "@/lib/constants";

export const metadata = {
  title: "Contact Us | STL WEAR",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {CONTACT_CONTENT.title}
          </h1>
          <div className="text-lg text-gray-600 max-w-2xl mx-auto tiptap-content">
            <p>{CONTACT_CONTENT.subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <Phone className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {CONTACT_CONTENT.callTitle}
            </h3>
            <p className="text-gray-600 mb-2">{CONTACT_CONTENT.callAvailability}</p>
            <div className="space-y-1">
              {CONTACT_CONTENT.phones.map((phone) => (
                <div key={phone}>
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="text-primary hover:underline block"
                  >
                    {phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <MapPin className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {CONTACT_CONTENT.visitTitle}
            </h3>
            <div className="text-sm leading-relaxed text-neutral-700 tiptap-content">
              <p>
                {CONTACT_CONTENT.addressLines.map((line, i) => (
                  <React.Fragment key={line}>
                    {line}
                    {i < CONTACT_CONTENT.addressLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <Clock className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {CONTACT_CONTENT.hoursTitle}
            </h3>
            <div className="text-gray-600 leading-relaxed tiptap-content text-sm">
              <p>
                {CONTACT_CONTENT.hoursLines.map((line, i) => (
                  <React.Fragment key={line}>
                    {line}
                    {i < CONTACT_CONTENT.hoursLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

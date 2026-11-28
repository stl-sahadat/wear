"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa";
import { FOOTER_SETTINGS, WEB_SETTINGS } from "@/lib/constants";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const waDigits = FOOTER_SETTINGS.whatsappNumber.replace(/[^0-9]/g, "");
  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    FOOTER_SETTINGS.whatsappMessage
  )}`;
  const footerLogo = WEB_SETTINGS.footerLogo || WEB_SETTINGS.logo;

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h4 className="text-lg font-semibold text-white mb-2">
              {FOOTER_SETTINGS.aboutTitle}
            </h4>
            <Link href="/" className="inline-block mb-2 min-h-[76px] md:min-h-[88px]">
              <Image
                height={140}
                width={190}
                src={footerLogo}
                alt={`${WEB_SETTINGS.siteName} Logo`}
                className="h-[76px] w-auto md:h-[88px] object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed mb-4 text-gray-300 whitespace-pre-line">
              {FOOTER_SETTINGS.aboutDescription}
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-4">
              {FOOTER_SETTINGS.quickLinksTitle}
            </h4>
            <ul className="space-y-2">
              {FOOTER_SETTINGS.facebookUrl && (
                <li>
                  <Link
                    href={FOOTER_SETTINGS.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-white transition-colors flex items-center gap-2"
                  >
                    <FaFacebook className="h-4 w-4 text-blue-500" />
                    <span>Facebook</span>
                  </Link>
                </li>
              )}
              {FOOTER_SETTINGS.instagramUrl && (
                <li>
                  <Link
                    href={FOOTER_SETTINGS.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-white transition-colors flex items-center gap-2"
                  >
                    <FaInstagram className="h-4 w-4 text-pink-500" />
                    <span>Instagram</span>
                  </Link>
                </li>
              )}
              {FOOTER_SETTINGS.tiktokUrl && (
                <li>
                  <Link
                    href={FOOTER_SETTINGS.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-white transition-colors flex items-center gap-2"
                  >
                    <FaTiktok className="h-4 w-4" />
                    <span>Tiktok</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-4">
              {FOOTER_SETTINGS.supportTitle}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm hover:text-white transition-colors flex items-center gap-2 text-emerald-400 group/chat"
                >
                  <FaWhatsapp className="h-4 w-4 text-[#25D366] group-hover/chat:scale-110 transition-transform" />
                  <span>{FOOTER_SETTINGS.liveChatText}</span>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                </Link>
              </li>
              {FOOTER_SETTINGS.supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-4">
              {FOOTER_SETTINGS.contactTitle}
            </h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 mt-0.5 text-gray-400 shrink-0" />
                <span className="text-sm whitespace-pre-line leading-relaxed">
                  {FOOTER_SETTINGS.address}
                </span>
              </div>
              {FOOTER_SETTINGS.phones.map((phone) => (
                <div key={phone} className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400 shrink-0" />
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {phone}
                  </a>
                </div>
              ))}
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400 shrink-0" />
                <a
                  href={`mailto:${FOOTER_SETTINGS.email}`}
                  className="text-sm hover:text-white transition-colors"
                >
                  {FOOTER_SETTINGS.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="py-6 border-t border-gray-800 text-sm">
          <div className="flex items-center justify-center text-center">
            <p className="text-gray-400">
              &copy; {new Date().getFullYear()} {FOOTER_SETTINGS.copyrightText}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

import * as React from "react";
import Link from "next/link";
import { GraduationCap, Instagram, Youtube, Mail, MapPin } from "lucide-react";
import { ROUTES } from "@/constants/routes";

// ─── Component ────────────────────────────────────────────────────────────────

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300" aria-label="Footer">
      <div className="container-app py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {/* Column 1: About */}
          <div className="flex flex-col gap-4">
            <Link
              href={ROUTES.HOME}
              className="flex items-center gap-2 font-bold text-xl text-white"
            >
              <GraduationCap
                className="h-7 w-7 text-blue-400"
                aria-hidden="true"
              />
              <span>AcademyHub</span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400 max-w-xs">
              Platform belajar online terpercaya untuk mengembangkan skill
              digitalmu. Belajar dari mentor berpengalaman kapan saja dan di
              mana saja.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3 mt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram AcademyHub"
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <Instagram className="h-5 w-5" aria-hidden="true" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube AcademyHub"
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <Youtube className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
              Tautan Cepat
            </h3>
            <nav aria-label="Footer navigasi">
              <ul className="flex flex-col gap-2">
                {[
                  { label: "Beranda", href: ROUTES.HOME },
                  { label: "Semua Kursus", href: ROUTES.COURSES },
                  { label: "Tentang Kami", href: "/about" },
                  { label: "Masuk", href: ROUTES.LOGIN },
                  { label: "Daftar", href: ROUTES.REGISTER },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
              Kontak
            </h3>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <Mail
                  className="h-4 w-4 mt-0.5 text-blue-400 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href="mailto:hello@academyhub.id"
                  className="hover:text-white transition-colors"
                >
                  hello@academyhub.id
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <MapPin
                  className="h-4 w-4 mt-0.5 text-blue-400 shrink-0"
                  aria-hidden="true"
                />
                <span>Jakarta, Indonesia</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            &copy; {currentYear} AcademyHub. Semua hak dilindungi.
          </p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Link
              href="/privacy"
              className="hover:text-gray-300 transition-colors"
            >
              Kebijakan Privasi
            </Link>
            <Link
              href="/terms"
              className="hover:text-gray-300 transition-colors"
            >
              Syarat &amp; Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

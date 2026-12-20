'use client';

import { useState } from 'react';
import Link from 'next/link';
import { publicServices } from '../../lib';

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const groups = Array.from(new Set(publicServices().map((s) => s.category)));

  return (
    <>
      <div className="bg-[#171717] text-[#e8e0d6] text-[0.72rem] max-md:text-[0.63rem]">
        <div className="max-w-[1440px] mx-auto px-7 py-2 max-md:px-5 max-md:py-[7px] flex justify-between gap-3">
          <span>
            <a href="tel:+917356380380" className="text-[#e4c98f]">
              Call +91 73563 80380
            </a>{' '}
            · Vadakkekotta, Thripunithura ·{' '}
            <Link href="/about" className="text-[#e4c98f]">
              About
            </Link>{' '}
            ·{' '}
            <Link href="/about#doctors" className="text-[#e4c98f]">
              Doctors
            </Link>
          </span>
          <span className="max-md:hidden">Mon – Sat: 9:30 AM – 7:30 PM</span>
        </div>
      </div>

      <header className="bg-white border-b border-line sticky top-0 z-20">
        <div className="max-w-[1440px] mx-auto px-7 py-[11px] max-md:px-5 max-md:py-[9px] flex items-center justify-between gap-5">
          <Link href="/" className="flex items-center gap-[9px]">
            <span className="relative w-8 h-8 rotate-45 bg-[linear-gradient(90deg,#4a2305_50%,#d7b77d_50%)] after:content-[''] after:absolute after:w-[2px] after:h-[22px] after:bg-brown after:left-[15px] after:top-[5px] after:-rotate-[35deg]" />
            <span>
              <span className="text-[1.28rem] tracking-[-1px] block">
                the<span className="text-gold">touch</span>
              </span>
              <small className="text-[0.47rem] tracking-[0.2px] text-brown block">
                the change you deserve
              </small>
            </span>
          </Link>

          <nav className="flex gap-1 items-center text-[0.78rem] max-[1100px]:hidden">
            {groups.slice(0, 5).map((g) => (
              <Link
                key={g}
                href={`/category/${g}`}
                className="px-2 py-[9px] rounded-[5px] hover:bg-sand hover:text-gold transition-colors"
              >
                {g === 'womens-wellness'
                  ? "Women's Wellness"
                  : g === 'beauty'
                  ? 'Beauty (SPMU)'
                  : g[0].toUpperCase() + g.slice(1)}
              </Link>
            ))}
            <Link
              href="/about"
              className="px-2 py-[9px] rounded-[5px] hover:bg-sand hover:text-gold transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="px-2 py-[9px] rounded-[5px] hover:bg-sand hover:text-gold transition-colors"
            >
              Contact
            </Link>
          </nav>

          <Link
            className="bg-gold text-white px-[15px] py-[10px] rounded-[4px] text-[0.76rem] font-semibold"
            href="/contact"
          >
            Book Consultation
          </Link>

          <button
            className="hidden max-[1100px]:block bg-white border border-line px-[11px] py-2 rounded-[5px]"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>
        </div>

        {open && (
          <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 pb-[18px]">
            {groups.map((g) => (
              <Link
                key={g}
                href={`/category/${g}`}
                className="block py-2 border-b border-line"
              >
                {g}
              </Link>
            ))}
            <Link href="/about" className="block py-2">
              About
            </Link>
            <Link href="/contact" className="block py-2">
              Contact
            </Link>
          </div>
        )}
      </header>
    </>
  );
}

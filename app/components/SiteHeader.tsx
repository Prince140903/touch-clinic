'use client';

import { useState } from 'react';
import Link from 'next/link';
import { publicServices, type Service } from '../../lib';

function formatLabel(value: string) {
  if (value === 'womens-wellness') return "Women's Wellness";
  if (value === 'beauty') return 'Beauty (SPMU)';
  if (value === 'ent-sleep' || value === 'ent') return 'ENT & Sleep';
  return value
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  const services = publicServices();
  const groups = Array.from(new Set(services.map((s) => s.category)));

  const groupedByCategory = groups.reduce<Record<string, Record<string, Service[]>>>(
    (acc, cat) => {
      const catServices = services.filter((s) => s.category === cat);
      const subMap: Record<string, Service[]> = {};
      for (const s of catServices) {
        const sub = s.subcategory || cat;
        if (!subMap[sub]) subMap[sub] = [];
        subMap[sub].push(s);
      }
      acc[cat] = subMap;
      return acc;
    },
    {}
  );

  return (
    <>
      <div className="bg-[#171717] text-[#e8e0d6] text-[0.72rem] max-md:text-[0.63rem]">
        <div className="max-w-[1440px] mx-auto px-7 py-2 max-md:px-5 max-md:py-[7px] flex justify-between gap-3">
          <span>
            <a href="tel:+917356380380" className="text-[#e4c98f]">
              Call +91 73563 80380
            </a>{' '}
            · Vadakkekotta, Thripunithura, Kochi ·{' '}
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

      <header className="bg-white border-b border-line sticky top-0 z-30">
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
            {groups.slice(0, 5).map((g) => {
              const subMap = groupedByCategory[g] || {};
              const subKeys = Object.keys(subMap);
              const isMultiBranch = subKeys.length > 1;

              return (
                <div key={g} className="relative group">
                  <Link
                    href={`/category/${g}`}
                    className="px-2.5 py-[9px] rounded-[5px] hover:bg-sand hover:text-gold transition-colors inline-flex items-center gap-1"
                  >
                    <span>{formatLabel(g)}</span>
                    <span className="text-[0.6rem] opacity-60 transition-transform duration-200 group-hover:rotate-180">
                      ▾
                    </span>
                  </Link>

                  <div
                    className={`absolute left-0 top-full pt-2 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-40 ${
                      isMultiBranch ? 'w-[min(820px,90vw)]' : 'min-w-[260px]'
                    }`}
                  >
                    <div className="bg-white border border-line border-t-2 border-t-gold shadow-[0_18px_40px_rgba(36,18,5,0.12)] p-6">
                      <div
                        className={`grid gap-8 ${
                          subKeys.length >= 3
                            ? 'grid-cols-3'
                            : subKeys.length === 2
                              ? 'grid-cols-2'
                              : 'grid-cols-1'
                        }`}
                      >
                        {subKeys.map((sub) => {
                          const branchServices = subMap[sub] || [];
                          return (
                            <div key={sub}>
                              <div className="text-[0.7rem] tracking-[1.5px] uppercase font-bold text-gold mb-3 pb-2 border-b border-line">
                                {formatLabel(sub)}
                              </div>
                              <ul className="grid gap-2 list-none p-0 m-0">
                                <li>
                                  <Link
                                    href={`/category/${g}`}
                                    className="block text-[0.82rem] text-ink font-medium hover:text-gold transition-colors py-0.5"
                                  >
                                    Overview
                                  </Link>
                                </li>
                                {branchServices.map((svc) => (
                                  <li key={svc.id}>
                                    <Link
                                      href={`/services/${svc.category}/${svc.slug}`}
                                      className="block text-[0.82rem] text-muted hover:text-brown hover:translate-x-0.5 transition-all py-0.5"
                                    >
                                      {svc.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-5 pt-3 border-t border-line/70 flex items-center justify-between text-[0.76rem]">
                        <span className="text-muted">
                          Specialist-led {formatLabel(g)} consultations
                        </span>
                        <Link
                          href="/contact"
                          className="font-semibold text-brown hover:text-gold transition-colors"
                        >
                          Book a Consultation →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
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
            className="bg-gold text-white px-[15px] py-[10px] rounded-[4px] text-[0.76rem] font-semibold hover:bg-brown transition-colors"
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
          <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 pb-[18px] border-t border-line bg-white">
            {groups.map((g) => {
              const subMap = groupedByCategory[g] || {};
              const subKeys = Object.keys(subMap);
              const isExpanded = mobileExpanded === g;

              return (
                <div key={g} className="border-b border-line">
                  <div className="flex items-center justify-between py-2.5">
                    <Link
                      href={`/category/${g}`}
                      onClick={() => setOpen(false)}
                      className="font-semibold text-brown text-[0.9rem]"
                    >
                      {formatLabel(g)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileExpanded(isExpanded ? null : g)}
                      className="px-2.5 py-1 text-[0.78rem] text-muted border border-line rounded"
                      aria-label={`Expand ${formatLabel(g)}`}
                    >
                      {isExpanded ? '−' : '+'}
                    </button>
                  </div>
                  {isExpanded && (
                    <div className="pb-3 pl-3 grid gap-3">
                      {subKeys.map((sub) => (
                        <div key={sub}>
                          {subKeys.length > 1 && (
                            <div className="text-[0.68rem] uppercase tracking-[1.2px] font-bold text-gold mb-1">
                              {formatLabel(sub)}
                            </div>
                          )}
                          <div className="grid gap-1 pl-2 border-l border-line">
                            {subMap[sub].map((svc) => (
                              <Link
                                key={svc.id}
                                href={`/services/${svc.category}/${svc.slug}`}
                                onClick={() => setOpen(false)}
                                className="text-[0.82rem] text-muted py-0.5 hover:text-brown"
                              >
                                {svc.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link href="/about" onClick={() => setOpen(false)} className="block py-2.5 border-b border-line">
              About
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)} className="block py-2.5">
              Contact
            </Link>
          </div>
        )}
      </header>
    </>
  );
}

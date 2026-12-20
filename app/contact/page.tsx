'use client';

import { useState } from 'react';
import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';
import { readSite } from '../../lib';

export default function Contact() {
  const s = readSite();
  const [sent, setSent] = useState(false);

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            Begin your journey
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">Book a consultation.</h1>
        </div>
      </section>
      <main className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-2 max-md:grid-cols-1 gap-[60px]">
          <div>
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Visit us
            </span>
            <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">
              Let’s talk about what you need.
            </h2>
            <p className="text-muted mt-4">{s.address}</p>
            <p className="mt-4">
              <a href="tel:+917356380380">{s.phone}</a>
              <br />
              {s.phone2}
            </p>
            <p className="mt-4">{s.hours}</p>
          </div>
          <form
            className="grid gap-3 max-w-[600px]"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <input required placeholder="Your name" className="border border-line p-3 bg-white" />
            <input required placeholder="Phone number" className="border border-line p-3 bg-white" />
            <input
              type="email"
              placeholder="Email address"
              className="border border-line p-3 bg-white"
            />
            <select defaultValue="" className="border border-line p-3 bg-white">
              <option value="" disabled>
                Service or treatment of interest
              </option>
              <option>Skin & Aesthetics</option>
              <option>Hair & Scalp</option>
              <option>Dental</option>
              <option>Women&apos;s Wellness</option>
            </select>
            <textarea
              placeholder="How can we help?"
              className="border border-line p-3 bg-white min-h-[120px]"
            />
            <label className="text-[0.75rem]">
              <input type="checkbox" required /> I agree to be contacted about my enquiry.
            </label>
            <button
              className="inline-flex items-center justify-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white border-0 cursor-pointer"
              type="submit"
            >
              {sent ? 'Enquiry sent' : 'Send enquiry →'}
            </button>
            <small className="text-[0.7rem] text-muted">{s.consent}</small>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}

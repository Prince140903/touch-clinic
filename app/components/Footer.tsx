import Link from 'next/link';
import { readSite } from '../../lib';

export default function Footer() {
  const s = readSite();

  return (
    <>
      <section className="bg-[linear-gradient(90deg,#c89b4d,#a77d38)] py-[42px] text-deep">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 flex justify-between items-center gap-6 max-md:block">
          <div>
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Begin your journey
            </span>
            <h2 className="text-[2.5rem] max-md:text-[2rem] max-md:mb-5">
              Ready to feel like yourself?
            </h2>
          </div>
          <Link
            className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-deep text-white"
            href="/contact"
          >
            Book a consultation →
          </Link>
        </div>
      </section>

      <footer className="bg-deep text-[#d8cdc1] pt-[55px] pb-6 text-[0.78rem]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.4fr_1fr_1fr] max-[1100px]:grid-cols-2 max-md:grid-cols-1 gap-10 pb-[35px] border-b border-white/12">
          <div>
            <h3 className="text-white text-[1.8rem]">
              Touch <span className="text-gold2">Clinic</span>
            </h3>
            <small className="text-[#a89b8e]">Skin, Hair, Dental Care &amp; Women&apos;s Wellness</small>
          </div>
          <div>
            <h4 className="font-sans text-[0.68rem] uppercase tracking-[1.5px] text-gold2">
              Visit
            </h4>
            <p>{s.address}</p>
            <p>{s.hours}</p>
          </div>
          <div>
            <h4 className="font-sans text-[0.68rem] uppercase tracking-[1.5px] text-gold2">
              Contact
            </h4>
            <p>
              <a href="tel:+917356380380">{s.phone}</a>
              <br />
              {s.phone2}
            </p>
            <p>
              <a href={`https://wa.me/${s.whatsapp}`}>WhatsApp us</a>
            </p>
          </div>
        </div>
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 pt-5 flex flex-wrap justify-between gap-3">
          <small className="text-[#a89b8e]">
            © 2026 Touch Clinic · {s.footerNotice}
          </small>
          <small className="text-[#a89b8e] flex flex-wrap gap-3">
            <Link href="/faq">FAQs</Link>
            <span>·</span>
            <Link href="/category/skin-body-analysis">Skin &amp; Body Analysis</Link>
            <span>·</span>
            <Link href="/category/beauty">Beauty (SPMU)</Link>
            <span>·</span>
            <Link href="/news">News &amp; Blog</Link>
            <span>·</span>
            <Link href="/privacy">Privacy &amp; Disclaimer</Link>
          </small>
        </div>
      </footer>

      <nav className="hidden max-md:grid grid-cols-3 fixed bottom-0 left-0 right-0 bg-deep z-30 p-[7px] gap-[5px]">
        <a
          href={`tel:${s.phone.replace(/\s/g, '')}`}
          className="text-center text-white p-[9px] text-[0.7rem] rounded-[4px]"
        >
          ☎ Call
        </a>
        <a
          href={`https://wa.me/${s.whatsapp}`}
          className="text-center text-white p-[9px] text-[0.7rem] rounded-[4px] bg-[#247a4a]"
        >
          WhatsApp
        </a>
        <Link
          href="/contact"
          className="text-center text-white p-[9px] text-[0.7rem] rounded-[4px] bg-gold"
        >
          Book
        </Link>
      </nav>
    </>
  );
}

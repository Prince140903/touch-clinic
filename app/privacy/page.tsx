import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';
import { readSite } from '../../lib';

export default function Privacy() {
  const s = readSite();

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            Website notice
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">Privacy & Disclaimer</h1>
        </div>
      </section>
      <main className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[850px] mx-auto px-7 max-md:px-5">
          <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">Privacy</h2>
          <p className="mt-3">
            When you contact The Touch Clinic, we use the details you provide only to reply to your
            enquiry and provide care. We do not sell your information.
          </p>
          <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown mt-8">
            Disclaimer
          </h2>
          <p className="mt-3">{s.footerNotice}</p>
          <p className="mt-3">
            Before any treatment, your doctor will assess you, explain the benefits, risks and
            alternatives, and give you a cost estimate. Results vary from person to person and are
            not guaranteed.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

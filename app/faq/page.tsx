import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';

const faqs = [
  ['How do I book a consultation?', 'Use our contact form or call +91 73563 80380.'],
  [
    'Will my doctor explain the treatment?',
    'Before any treatment, your doctor will assess you, explain the benefits, risks and alternatives, and give you a cost estimate.',
  ],
  [
    'Where is Touch Clinic?',
    'Prasanth Trade Centre, 3rd Floor, Metro Pillar No. 1014, Vadakkekotta, Thripunithura, Kochi 682301, Kerala.',
  ],
  ['Do results vary?', 'Yes. Results vary from person to person and are not guaranteed.'],
];

export default function FAQ() {
  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            Questions, answered
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">FAQs</h1>
        </div>
      </section>
      <main className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[850px] mx-auto px-7 max-md:px-5">
          {faqs.map(([q, a]) => (
            <details
              className="bg-white border border-line p-[13px] mb-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(74,35,5,0.1)]"
              key={q}
            >
              <summary className="font-semibold cursor-pointer">{q}</summary>
              <p className="text-[0.78rem] text-muted mt-2">{a}</p>
            </details>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

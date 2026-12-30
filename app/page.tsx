import Link from 'next/link';
import SiteHeader from './components/SiteHeader';
import Footer from './components/Footer';
import { publicServices } from '../lib';

const categories = [
  [
    'skin',
    'Skin & Aesthetics',
    'Clinically considered care for skin concerns, facial aging and renewed confidence.',
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&q=80',
  ],
  [
    'hair',
    'Hair Restoration',
    'Advanced approaches to hair and scalp wellbeing around your unique journey.',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=700&q=80',
  ],
  [
    'dental',
    'Dental Care',
    'Check-ups, fillings, root canal, braces, implants and children’s dentistry for the whole family.',
    'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=700&q=80',
  ],
  [
    'womens-wellness',
    'Women’s Wellness',
    'Thoughtful care for women’s health and wellbeing.',
    'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=700&q=80',
  ],
];

export default function Home() {
  const services = publicServices();

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="min-h-[78vh] max-md:min-h-[72vh] flex items-center text-white bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(100deg,rgba(37,17,4,.91),rgba(62,31,9,.56)),url('https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1800&q=85')",
          }}
        >
          <div className="max-w-[1240px] w-full mx-auto px-7 py-20 max-md:px-5 max-md:py-[60px]">
            <div className="max-w-[610px]">
              <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
                Science, artistry & care
              </span>
              <h1 className="text-[clamp(3rem,7vw,5.4rem)] max-md:text-[3.6rem] my-[18px]">
                The change
                <br />
                you <em className="italic text-gold2">deserve.</em>
              </h1>
              <p className="max-w-[550px] font-light text-[#f4eee7] text-base">
                Specialist-led skin, hair, dental care and women’s wellness in Vadakkekotta,
                Thripunithura, Kochi — delivered with warmth and precision.
              </p>
              <div className="flex gap-3 flex-wrap mt-7">
                <Link
                  className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white"
                  href="/about"
                >
                  Explore our care →
                </Link>
                <a
                  className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold border border-white/50 text-white"
                  href="tel:+917356380380"
                >
                  +91 73563 80380
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-brown text-white py-[70px]">
          <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.2fr_1fr_1fr] max-[1100px]:grid-cols-1 gap-[42px]">
            <div>
              <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
                Welcome to Touch Clinic
              </span>
              <h2 className="text-[3rem]">
                Care that sees the <em className="italic text-gold2">whole you.</em>
              </h2>
            </div>
            <p className="text-[#eadfd3] text-[0.85rem]">
              A clinic where dermatology, hair science, dental care, gynaecology and ENT
              care come together under one roof.
            </p>
            <p className="text-[#eadfd3] text-[0.85rem]">
              Our gifted specialists pair medical expertise with advanced, non-invasive technology
              to create considered treatment plans for one-of-a-kind solutions.
            </p>
          </div>
        </section>

        <section className="py-[84px] max-md:py-[60px]">
          <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
            <div className="flex justify-between items-end gap-5 mb-[38px] max-md:block">
              <div>
                <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                  Our expertise
                </span>
                <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">
                  One clinic.
                  <br />
                  <em className="italic text-gold2">Complete care.</em>
                </h2>
              </div>
              <p className="max-w-[390px] text-muted text-[0.85rem]">
                Thoughtful treatments guided by specialists, supported by the latest technology and
                centred on your wellbeing.
              </p>
            </div>

            <div className="grid grid-cols-4 max-[1100px]:grid-cols-2 max-md:grid-cols-1 gap-4">
              {categories.map(([slug, name, desc, img]) => (
                <article
                  className="bg-white border border-line p-[13px] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(74,35,5,0.1)]"
                  key={slug}
                >
                  <img src={img} alt={name} className="w-full h-[165px] object-cover" />
                  <h3 className="text-[1.5rem] text-brown mt-[14px] mb-[7px]">{name}</h3>
                  <p className="text-[0.78rem] text-muted">{desc}</p>
                  <Link className="text-gold text-[0.78rem] font-bold" href={`/category/${slug}`}>
                    Explore care →
                  </Link>
                </article>
              ))}
            </div>

            <div className="mt-7 flex gap-3 flex-wrap">
              {services.slice(0, 8).map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${s.category}/${s.slug}`}
                  className="text-gold text-[0.78rem] font-bold"
                >
                  {s.name} →
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-[84px] max-md:py-[60px] bg-sand">
          <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
            <div className="text-center mb-10">
              <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                Signature treatments
              </span>
              <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">
                Subtle enhancements.
                <br />
                <em className="italic text-gold2">Beautifully you.</em>
              </h2>
            </div>

            <div className="grid grid-cols-3 max-md:grid-cols-1 gap-4">
              {[
                [
                  'Microblading',
                  'Precision brow art',
                  'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80',
                ],
                [
                  'Lip Blushing',
                  'Natural tint & definition',
                  'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=800&q=80',
                ],
                [
                  'BB Glow',
                  'Radiant glass skin',
                  'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80',
                ],
              ].map(([title, eyebrow, img]) => (
                <Link
                  key={title}
                  href="/category/beauty"
                  className="h-[380px] max-md:h-[300px] text-white flex items-end p-6 relative bg-cover bg-center after:content-[''] after:absolute after:inset-0 after:bg-[linear-gradient(transparent,rgba(31,13,3,0.9))]"
                  style={{ backgroundImage: `url(${img})` }}
                >
                  <div className="relative z-[1]">
                    <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
                      {eyebrow}
                    </span>
                    <h3 className="text-[2rem]">{title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-[84px] max-md:py-[60px]">
          <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1fr_1.2fr] max-md:grid-cols-1 gap-[55px] items-center">
            <div>
              <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                The Touch Clinic standard
              </span>
              <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">
                Medicine with
                <br />
                <em className="italic text-gold2">meaning.</em>
              </h2>
              <p className="text-muted text-[0.86rem]">
                Every detail — from consultation to follow-up — is designed to make advanced care
                feel warm, safe and reassuring.
              </p>
            </div>

            <div className="grid grid-cols-2 max-md:grid-cols-1 border-t border-l border-line">
              {[
                ['01', 'Exceptional hygiene'],
                ['02', 'Advanced technology'],
                ['03', 'Specialist expertise'],
                ['04', 'Personal care'],
              ].map(([n, t]) => (
                <div className="p-[25px] border-r border-b border-line bg-white" key={t}>
                  <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                    {n}
                  </span>
                  <h3 className="text-[1.4rem] text-brown">{t}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

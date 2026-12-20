import { notFound } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '../../../components/SiteHeader';
import Footer from '../../../components/Footer';
import { publicServices, readSite } from '../../../../lib';

export default function Service({ params }: { params: { category: string; slug: string } }) {
  const s = publicServices().find(
    (x) => x.category === params.category && x.slug === params.slug
  );
  if (!s) notFound();
  const site = readSite();

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            {s.category} · {s.subcategory}
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">{s.name}</h1>
          <p className="max-w-[600px] text-[#eee6dc] mt-3">{s.shortIntro}</p>
        </div>
      </section>
      <main className="py-[70px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.1fr_0.9fr] max-[1100px]:grid-cols-1 gap-[50px]">
          <div>
            <img
              className="w-full h-[430px] max-md:h-[280px] object-cover"
              src={s.image}
              alt={s.alt}
            />
            <div className="bg-sand border-l-[3px] border-gold p-[18px] text-[0.78rem] text-brown my-[35px]">
              {site.treatmentNotice}
            </div>
            <Link
              className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white"
              href="/contact"
            >
              Book a consultation →
            </Link>
          </div>
          <div>
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              A considered approach
            </span>
            <h2 className="text-[2.6rem] text-brown mt-[22px] mb-3">{s.name}</h2>
            <p className="text-muted text-[0.92rem]">{s.description}</p>
            {s.sections.map((x) => (
              <section key={x.title}>
                <h2 className="text-[2.6rem] text-brown mt-[22px] mb-3">{x.title}</h2>
                <p className="text-muted text-[0.92rem]">{x.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

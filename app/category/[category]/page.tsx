import { notFound } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import Footer from '../../components/Footer';
import { publicServices } from '../../../lib';

export default function Category({ params }: { params: { category: string } }) {
  const services = publicServices().filter((s) => s.category === params.category);
  if (!services.length) notFound();

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            The Touch Clinic
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">
            {params.category === 'womens-wellness'
              ? "Women's Wellness"
              : params.category[0].toUpperCase() + params.category.slice(1)}
          </h1>
        </div>
      </section>
      <main className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <div className="grid grid-cols-4 max-[1100px]:grid-cols-2 max-md:grid-cols-1 gap-4">
            {services.map((s) => (
              <article
                className="bg-white border border-line p-[13px] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(74,35,5,0.1)]"
                key={s.id}
              >
                <img src={s.image} alt={s.alt} className="w-full h-[165px] object-cover" />
                <h3 className="text-[1.5rem] text-brown mt-[14px] mb-[7px]">{s.name}</h3>
                <p className="text-[0.78rem] text-muted">{s.shortIntro}</p>
                <Link
                  className="text-gold text-[0.78rem] font-bold"
                  href={`/services/${s.category}/${s.slug}`}
                >
                  Explore treatment →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

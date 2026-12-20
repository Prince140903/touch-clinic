'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Service } from '../../lib';

type TemplateProps = {
  service: Service;
  treatmentNotice: string;
};

function ServiceMedia({
  service,
  className,
}: {
  service: Service;
  className: string;
}) {
  const images =
    service.gallery && service.gallery.length > 0
      ? service.gallery
      : [service.image].filter(Boolean);
  const [index, setIndex] = useState(0);

  if (images.length <= 1) {
    return (
      <img
        className={className}
        src={images[0] || service.image}
        alt={service.alt || service.name}
      />
    );
  }

  const current = images[index % images.length];

  return (
    <div className="relative group">
      <img
        className={className}
        src={current}
        alt={`${service.alt || service.name} (${index + 1} of ${images.length})`}
      />
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => setIndex((prev) => (prev - 1 + images.length) % images.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-deep/75 text-white flex items-center justify-center hover:bg-gold transition-colors"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => setIndex((prev) => (prev + 1) % images.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-deep/75 text-white flex items-center justify-center hover:bg-gold transition-colors"
      >
        ›
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-deep/60 px-2.5 py-1 rounded-full">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to image ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`w-2 h-2 rounded-full transition-colors ${
              i === index ? 'bg-gold2' : 'bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function TreatmentNoticeAndCta({
  treatmentNotice,
  align = 'left',
}: {
  treatmentNotice: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={align === 'center' ? 'text-center' : ''}>
      <div className="bg-sand border-l-[3px] border-gold p-[18px] text-[0.78rem] text-brown my-[30px] text-left">
        {treatmentNotice}
      </div>
      <Link
        className="inline-flex items-center gap-2 px-[22px] py-[13px] rounded-[4px] text-[0.82rem] font-semibold bg-gold text-white hover:bg-brown transition-colors"
        href="/contact"
      >
        Book a consultation →
      </Link>
    </div>
  );
}

/**
 * 1. Editorial Template
 * Classic dark-brown hero, asymmetric 2-column layout with sticky image + notice on left,
 * editorial typography and structured sections on right.
 */
export function EditorialTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            {service.category} · {service.subcategory}
          </span>
          <h1 className="text-[4rem] max-md:text-[3rem] mt-4">{service.name}</h1>
          <p className="max-w-[620px] text-[#eee6dc] mt-3 text-[1.02rem]">{service.shortIntro}</p>
        </div>
      </section>
      <main className="py-[70px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.05fr_0.95fr] max-[1100px]:grid-cols-1 gap-[50px] items-start">
          <div className="lg:sticky lg:top-8">
            <ServiceMedia
              service={service}
              className="w-full h-[430px] max-md:h-[280px] object-cover border border-line"
            />
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>
          <div>
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              A considered approach
            </span>
            <h2 className="text-[2.6rem] text-brown mt-3 mb-4">{service.name}</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
            {service.sections.map((x, idx) => (
              <section key={`${x.title}-${idx}`} className="mt-8 pt-6 border-t border-line">
                <h3 className="text-[1.85rem] text-brown mb-2.5">{x.title}</h3>
                <p className="text-muted text-[0.92rem] leading-relaxed">{x.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

/**
 * 2. Clinical Template
 * Clean light-cream header with breadcrumb, centered structured clinical overview,
 * 2-column card grid for sections, and a full-width consultation banner.
 */
export function ClinicalTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-sand border-b border-line py-16">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.2fr_0.8fr] max-md:grid-cols-1 gap-10 items-center">
          <div>
            <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold">
              Clinical Pathway · {service.category} / {service.subcategory}
            </span>
            <h1 className="text-[3.6rem] max-md:text-[2.7rem] text-brown mt-3">{service.name}</h1>
            <p className="text-muted mt-4 text-[1rem] max-w-[540px]">{service.shortIntro}</p>
            <div className="mt-6">
              <Link
                className="inline-flex items-center gap-2 px-[20px] py-[12px] rounded-[4px] text-[0.8rem] font-semibold bg-brown text-white hover:bg-gold transition-colors"
                href="/contact"
              >
                Book a consultation →
              </Link>
            </div>
          </div>
          <div>
            <ServiceMedia
              service={service}
              className="w-full h-[320px] object-cover border border-line shadow-[0_12px_30px_rgba(74,35,5,0.08)]"
            />
          </div>
        </div>
      </section>
      <main className="py-[64px]">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5">
          <div className="bg-white border border-line p-8 max-md:p-5">
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Treatment Overview
            </span>
            <h2 className="text-[2.2rem] text-brown mt-2 mb-3">What this care involves</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
          </div>

          {service.sections.length > 0 && (
            <div className="grid grid-cols-2 max-md:grid-cols-1 gap-5 mt-8">
              {service.sections.map((x, idx) => (
                <article key={`${x.title}-${idx}`} className="bg-white border border-line p-7">
                  <span className="text-[0.68rem] tracking-[1.5px] uppercase text-gold font-bold">
                    0{idx + 1}
                  </span>
                  <h3 className="text-[1.7rem] text-brown mt-1.5 mb-2.5">{x.title}</h3>
                  <p className="text-muted text-[0.9rem] leading-relaxed">{x.body}</p>
                </article>
              ))}
            </div>
          )}

          <div className="mt-8">
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>
        </div>
      </main>
    </>
  );
}

/**
 * 3. Gallery Template
 * Visual-first showcase: full-bleed dark hero with framed image,
 * centered editorial intro, and alternating/featured section cards.
 */
export function GalleryTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-deep text-white pt-16 pb-20">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5 text-center">
          <span className="text-[0.7rem] tracking-[2.5px] uppercase font-bold text-gold2">
            {service.category} · {service.subcategory}
          </span>
          <h1 className="text-[4.2rem] max-md:text-[3rem] mt-3">{service.name}</h1>
          <p className="max-w-[600px] mx-auto text-[#eee6dc] mt-3">{service.shortIntro}</p>
          <div className="mt-10 max-w-[920px] mx-auto">
            <ServiceMedia
              service={service}
              className="w-full h-[460px] max-md:h-[260px] object-cover border border-gold/40"
            />
          </div>
        </div>
      </section>
      <main className="py-[70px]">
        <div className="max-w-[920px] mx-auto px-7 max-md:px-5">
          <div className="text-center mb-10">
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Precision & Care
            </span>
            <h2 className="text-[2.5rem] text-brown mt-2 mb-4">{service.name}</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
          </div>

          <div className="grid gap-6">
            {service.sections.map((x, idx) => (
              <section
                key={`${x.title}-${idx}`}
                className="bg-white border border-line p-7 grid grid-cols-[160px_1fr] max-md:grid-cols-1 gap-4 items-baseline"
              >
                <span className="text-[0.72rem] tracking-[1.5px] uppercase text-gold font-bold">
                  {x.title}
                </span>
                <p className="text-muted text-[0.92rem] leading-relaxed m-0">{x.body}</p>
              </section>
            ))}
          </div>

          <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} align="center" />
        </div>
      </main>
    </>
  );
}

/**
 * 4. Split Template
 * 50/50 split hero (image on one side, deep brown content panel on the other),
 * followed by a clean 3-column / stacked detail band.
 */
export function SplitTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="grid grid-cols-2 max-[960px]:grid-cols-1 min-h-[480px]">
        <div className="bg-brown text-white p-14 max-md:p-7 flex flex-col justify-center">
          <div className="max-w-[520px] ml-auto max-[960px]:ml-0">
            <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
              {service.category} · {service.subcategory}
            </span>
            <h1 className="text-[3.6rem] max-md:text-[2.8rem] mt-3">{service.name}</h1>
            <p className="text-[#eee6dc] mt-4 text-[0.98rem]">{service.shortIntro}</p>
            <div className="mt-7">
              <Link
                className="inline-flex items-center gap-2 px-[20px] py-[12px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white hover:bg-gold2 hover:text-deep transition-colors"
                href="/contact"
              >
                Book a consultation →
              </Link>
            </div>
          </div>
        </div>
        <div className="min-h-[320px]">
          <ServiceMedia service={service} className="w-full h-full object-cover" />
        </div>
      </section>
      <main className="py-[68px]">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5">
          <div className="max-w-[780px]">
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              About the treatment
            </span>
            <h2 className="text-[2.4rem] text-brown mt-2 mb-3">Tailored to your assessment</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
          </div>

          {service.sections.length > 0 && (
            <div className="grid grid-cols-3 max-[960px]:grid-cols-1 gap-6 mt-10">
              {service.sections.map((x, idx) => (
                <div key={`${x.title}-${idx}`} className="bg-sand/60 border border-line p-6">
                  <h3 className="text-[1.55rem] text-brown mb-2">{x.title}</h3>
                  <p className="text-muted text-[0.88rem] leading-relaxed">{x.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 max-w-[780px]">
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>
        </div>
      </main>
    </>
  );
}

/**
 * 5. Story Template
 * Narrative-driven, single-column reading experience with warm sand header,
 * pull-quote intro, inline image, and sequential story chapters.
 */
export function StoryTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-cream border-b border-line py-16">
        <div className="max-w-[820px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold">
            {service.category} · {service.subcategory}
          </span>
          <h1 className="text-[3.8rem] max-md:text-[2.8rem] text-brown mt-3">{service.name}</h1>
          <p className="font-serif italic text-[1.45rem] text-muted mt-4 leading-snug">
            {service.shortIntro}
          </p>
        </div>
      </section>
      <main className="py-[60px]">
        <article className="max-w-[820px] mx-auto px-7 max-md:px-5">
          <ServiceMedia
            service={service}
            className="w-full h-[390px] max-md:h-[250px] object-cover border border-line mb-9"
          />
          <p className="text-ink text-[1rem] leading-relaxed">{service.description}</p>

          {service.sections.map((x, idx) => (
            <section key={`${x.title}-${idx}`} className="mt-9">
              <h2 className="text-[2.1rem] text-brown mb-2.5">{x.title}</h2>
              <p className="text-muted text-[0.95rem] leading-relaxed">{x.body}</p>
            </section>
          ))}

          <div className="mt-10 pt-6 border-t border-line">
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>
        </article>
      </main>
    </>
  );
}

export function ServiceTemplateRenderer({ service, treatmentNotice }: TemplateProps) {
  switch (service.template) {
    case 'clinical':
      return <ClinicalTemplate service={service} treatmentNotice={treatmentNotice} />;
    case 'gallery':
      return <GalleryTemplate service={service} treatmentNotice={treatmentNotice} />;
    case 'split':
      return <SplitTemplate service={service} treatmentNotice={treatmentNotice} />;
    case 'story':
      return <StoryTemplate service={service} treatmentNotice={treatmentNotice} />;
    case 'editorial':
    default:
      return <EditorialTemplate service={service} treatmentNotice={treatmentNotice} />;
  }
}

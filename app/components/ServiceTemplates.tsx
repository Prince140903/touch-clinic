'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Service, ServiceSection } from '../../lib';

type TemplateProps = {
  service: Service;
  treatmentNotice: string;
};

export function ImageSlider({
  images,
  alt,
  className,
}: {
  images: string[];
  alt: string;
  className: string;
}) {
  const validImages = images.filter(Boolean);
  const [index, setIndex] = useState(0);

  if (validImages.length === 0) {
    return null;
  }

  if (validImages.length === 1) {
    return (
      <div className="overflow-hidden group">
        <img
          className={`${className} transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
          src={validImages[0]}
          alt={alt}
        />
      </div>
    );
  }

  const current = validImages[index % validImages.length];

  return (
    <div className="relative group overflow-hidden">
      <img
        key={current}
        className={`${className} animate-fade-in transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
        src={current}
        alt={`${alt} (${(index % validImages.length) + 1} of ${validImages.length})`}
      />
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => setIndex((prev) => (prev - 1 + validImages.length) % validImages.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-deep/75 backdrop-blur-sm text-white flex items-center justify-center hover:bg-gold transition-all duration-200 opacity-90 group-hover:opacity-100"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => setIndex((prev) => (prev + 1) % validImages.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-deep/75 backdrop-blur-sm text-white flex items-center justify-center hover:bg-gold transition-all duration-200 opacity-90 group-hover:opacity-100"
      >
        ›
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-deep/65 backdrop-blur-sm px-2.5 py-1.5 rounded-full">
        {validImages.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to image ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === index % validImages.length ? 'w-5 bg-gold2' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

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

  return <ImageSlider images={images} alt={service.alt || service.name} className={className} />;
}

function DynamicMediaSection({
  section,
  serviceName,
  className = '',
}: {
  section: ServiceSection;
  serviceName: string;
  className?: string;
}) {
  const imgs = (section.images || []).filter(Boolean);
  if (imgs.length === 0) return null;

  return (
    <div className={`animate-fade-up ${className}`}>
      {section.title && (
        <h3 className="text-[1.75rem] text-brown mb-3">{section.title}</h3>
      )}
      {section.type === 'slider' ? (
        <ImageSlider
          images={imgs}
          alt={section.caption || section.title || serviceName}
          className="w-full h-[380px] max-md:h-[240px] object-cover border border-line"
        />
      ) : (
        <div className="overflow-hidden border border-line group">
          <img
            src={imgs[0]}
            alt={section.caption || section.title || serviceName}
            className="w-full h-[380px] max-md:h-[240px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        </div>
      )}
      {(section.caption || section.body) && (
        <p className="text-muted text-[0.86rem] mt-2.5 leading-relaxed">
          {section.caption || section.body}
        </p>
      )}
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
    <div className={`animate-fade-up ${align === 'center' ? 'text-center' : ''}`}>
      <div className="bg-sand border-l-[3px] border-gold p-[18px] text-[0.78rem] text-brown my-[30px] text-left">
        {treatmentNotice}
      </div>
      <Link
        className="inline-flex items-center gap-2 px-[22px] py-[13px] rounded-[4px] text-[0.82rem] font-semibold bg-gold text-white hover:bg-brown transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
        href="/contact"
      >
        Book a consultation →
      </Link>
    </div>
  );
}

/**
 * 1. Editorial Template
 */
export function EditorialTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 animate-slide-left">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            {service.category} · {service.subcategory}
          </span>
          <h1 className="text-[4rem] max-md:text-[3rem] mt-4">{service.name}</h1>
          <div className="w-20 h-[2px] bg-gold2 mt-4 animate-line-grow" />
          <p className="max-w-[620px] text-[#eee6dc] mt-4 text-[1.02rem]">{service.shortIntro}</p>
        </div>
      </section>
      <main className="py-[70px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.05fr_0.95fr] max-[1100px]:grid-cols-1 gap-[50px] items-start">
          <div className="lg:sticky lg:top-8 animate-scale-in">
            <ServiceMedia
              service={service}
              className="w-full h-[430px] max-md:h-[280px] object-cover border border-line"
            />
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>
          <div>
            <div className="animate-fade-up">
              <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                A considered approach
              </span>
              <h2 className="text-[2.6rem] text-brown mt-3 mb-4">{service.name}</h2>
              <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
            </div>
            {service.sections.map((x, idx) =>
              x.type === 'slider' || x.type === 'image' ? (
                <div key={`${x.title}-${idx}`} className="mt-8 pt-6 border-t border-line">
                  <DynamicMediaSection section={x} serviceName={service.name} />
                </div>
              ) : (
                <section
                  key={`${x.title}-${idx}`}
                  className="mt-8 pt-6 border-t border-line animate-fade-up"
                  style={{ animationDelay: `${Math.min(idx * 80, 400)}ms` }}
                >
                  <h3 className="text-[1.85rem] text-brown mb-2.5">{x.title}</h3>
                  <p className="text-muted text-[0.92rem] leading-relaxed">{x.body}</p>
                </section>
              )
            )}
          </div>
        </div>
      </main>
    </>
  );
}

/**
 * 2. Clinical Template
 */
export function ClinicalTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-sand border-b border-line py-16">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.2fr_0.8fr] max-md:grid-cols-1 gap-10 items-center">
          <div className="animate-slide-left">
            <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold">
              Clinical Pathway · {service.category} / {service.subcategory}
            </span>
            <h1 className="text-[3.6rem] max-md:text-[2.7rem] text-brown mt-3">{service.name}</h1>
            <div className="w-16 h-[2px] bg-gold mt-3 animate-line-grow" />
            <p className="text-muted mt-4 text-[1rem] max-w-[540px]">{service.shortIntro}</p>
            <div className="mt-6">
              <Link
                className="inline-flex items-center gap-2 px-[20px] py-[12px] rounded-[4px] text-[0.8rem] font-semibold bg-brown text-white hover:bg-gold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                href="/contact"
              >
                Book a consultation →
              </Link>
            </div>
          </div>
          <div className="animate-scale-in">
            <ServiceMedia
              service={service}
              className="w-full h-[320px] object-cover border border-line shadow-[0_12px_30px_rgba(74,35,5,0.08)]"
            />
          </div>
        </div>
      </section>
      <main className="py-[64px]">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5">
          <div className="bg-white border border-line p-8 max-md:p-5 animate-fade-up">
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Treatment Overview
            </span>
            <h2 className="text-[2.2rem] text-brown mt-2 mb-3">What this care involves</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
          </div>

          {service.sections.length > 0 && (
            <div className="grid grid-cols-2 max-md:grid-cols-1 gap-5 mt-8">
              {service.sections.map((x, idx) =>
                x.type === 'slider' || x.type === 'image' ? (
                  <div
                    key={`${x.title}-${idx}`}
                    className="col-span-2 max-md:col-span-1 bg-white border border-line p-7"
                  >
                    <DynamicMediaSection section={x} serviceName={service.name} />
                  </div>
                ) : (
                  <article
                    key={`${x.title}-${idx}`}
                    className="bg-white border border-line p-7 animate-fade-up transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(74,35,5,0.08)]"
                    style={{ animationDelay: `${Math.min(idx * 80, 400)}ms` }}
                  >
                    <span className="text-[0.68rem] tracking-[1.5px] uppercase text-gold font-bold">
                      0{idx + 1}
                    </span>
                    <h3 className="text-[1.7rem] text-brown mt-1.5 mb-2.5">{x.title}</h3>
                    <p className="text-muted text-[0.9rem] leading-relaxed">{x.body}</p>
                  </article>
                )
              )}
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
 */
export function GalleryTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-deep text-white pt-16 pb-20">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5 text-center">
          <div className="animate-fade-up">
            <span className="text-[0.7rem] tracking-[2.5px] uppercase font-bold text-gold2">
              {service.category} · {service.subcategory}
            </span>
            <h1 className="text-[4.2rem] max-md:text-[3rem] mt-3">{service.name}</h1>
            <p className="max-w-[600px] mx-auto text-[#eee6dc] mt-3">{service.shortIntro}</p>
          </div>
          <div className="mt-10 max-w-[920px] mx-auto animate-scale-in">
            <ServiceMedia
              service={service}
              className="w-full h-[460px] max-md:h-[260px] object-cover border border-gold/40"
            />
          </div>
        </div>
      </section>
      <main className="py-[70px]">
        <div className="max-w-[920px] mx-auto px-7 max-md:px-5">
          <div className="text-center mb-10 animate-fade-up">
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Precision & Care
            </span>
            <h2 className="text-[2.5rem] text-brown mt-2 mb-4">{service.name}</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
          </div>

          <div className="grid gap-6">
            {service.sections.map((x, idx) =>
              x.type === 'slider' || x.type === 'image' ? (
                <div key={`${x.title}-${idx}`} className="bg-white border border-line p-7">
                  <DynamicMediaSection section={x} serviceName={service.name} />
                </div>
              ) : (
                <section
                  key={`${x.title}-${idx}`}
                  className="bg-white border border-line p-7 grid grid-cols-[160px_1fr] max-md:grid-cols-1 gap-4 items-baseline animate-fade-up transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(74,35,5,0.06)]"
                  style={{ animationDelay: `${Math.min(idx * 80, 400)}ms` }}
                >
                  <span className="text-[0.72rem] tracking-[1.5px] uppercase text-gold font-bold">
                    {x.title}
                  </span>
                  <p className="text-muted text-[0.92rem] leading-relaxed m-0">{x.body}</p>
                </section>
              )
            )}
          </div>

          <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} align="center" />
        </div>
      </main>
    </>
  );
}

/**
 * 4. Split Template
 */
export function SplitTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="grid grid-cols-2 max-[960px]:grid-cols-1 min-h-[480px]">
        <div className="bg-brown text-white p-14 max-md:p-7 flex flex-col justify-center">
          <div className="max-w-[520px] ml-auto max-[960px]:ml-0 animate-slide-left">
            <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
              {service.category} · {service.subcategory}
            </span>
            <h1 className="text-[3.6rem] max-md:text-[2.8rem] mt-3">{service.name}</h1>
            <div className="w-16 h-[2px] bg-gold2 mt-3 animate-line-grow" />
            <p className="text-[#eee6dc] mt-4 text-[0.98rem]">{service.shortIntro}</p>
            <div className="mt-7">
              <Link
                className="inline-flex items-center gap-2 px-[20px] py-[12px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white hover:bg-gold2 hover:text-deep transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                href="/contact"
              >
                Book a consultation →
              </Link>
            </div>
          </div>
        </div>
        <div className="min-h-[320px] animate-scale-in">
          <ServiceMedia service={service} className="w-full h-full object-cover" />
        </div>
      </section>
      <main className="py-[68px]">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5">
          <div className="max-w-[780px] animate-fade-up">
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              About the treatment
            </span>
            <h2 className="text-[2.4rem] text-brown mt-2 mb-3">Tailored to your assessment</h2>
            <p className="text-muted text-[0.95rem] leading-relaxed">{service.description}</p>
          </div>

          {service.sections.length > 0 && (
            <div className="grid grid-cols-3 max-[960px]:grid-cols-1 gap-6 mt-10">
              {service.sections.map((x, idx) =>
                x.type === 'slider' || x.type === 'image' ? (
                  <div
                    key={`${x.title}-${idx}`}
                    className="col-span-3 max-[960px]:col-span-1 bg-white border border-line p-6"
                  >
                    <DynamicMediaSection section={x} serviceName={service.name} />
                  </div>
                ) : (
                  <div
                    key={`${x.title}-${idx}`}
                    className="bg-sand/60 border border-line p-6 animate-fade-up transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(74,35,5,0.08)]"
                    style={{ animationDelay: `${Math.min(idx * 80, 400)}ms` }}
                  >
                    <h3 className="text-[1.55rem] text-brown mb-2">{x.title}</h3>
                    <p className="text-muted text-[0.88rem] leading-relaxed">{x.body}</p>
                  </div>
                )
              )}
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
 */
export function StoryTemplate({ service, treatmentNotice }: TemplateProps) {
  return (
    <>
      <section className="bg-cream border-b border-line py-16">
        <div className="max-w-[820px] mx-auto px-7 max-md:px-5 animate-fade-up">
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
          <div className="animate-scale-in mb-9">
            <ServiceMedia
              service={service}
              className="w-full h-[390px] max-md:h-[250px] object-cover border border-line"
            />
          </div>
          <p className="text-ink text-[1rem] leading-relaxed animate-fade-up">
            {service.description}
          </p>

          {service.sections.map((x, idx) =>
            x.type === 'slider' || x.type === 'image' ? (
              <div key={`${x.title}-${idx}`} className="mt-9">
                <DynamicMediaSection section={x} serviceName={service.name} />
              </div>
            ) : (
              <section
                key={`${x.title}-${idx}`}
                className="mt-9 animate-fade-up"
                style={{ animationDelay: `${Math.min(idx * 80, 400)}ms` }}
              >
                <h2 className="text-[2.1rem] text-brown mb-2.5">{x.title}</h2>
                <p className="text-muted text-[0.95rem] leading-relaxed">{x.body}</p>
              </section>
            )
          )}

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

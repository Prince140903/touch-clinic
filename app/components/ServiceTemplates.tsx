'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Service, ServiceSection } from '../../lib';
import BlurText from '../../components/BlurText';
import FadeContent from '../../components/FadeContent';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../components/ui/accordion';

type TemplateProps = {
  service: Service;
  treatmentNotice: string;
};

/**
 * Shared helper to collect all valid images for a service.
 */
function getServiceImages(service: Service): string[] {
  if (service.gallery && service.gallery.length > 0) {
    const valid = service.gallery.filter(Boolean);
    if (valid.length > 0) return valid;
  }
  return [service.image].filter(Boolean);
}

/**
 * Accessible, responsive image slider with smooth transitions.
 * Gracefully renders a single image without carousel controls when only 1 image exists,
 * and returns null when no images are available.
 */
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
      <div className="overflow-hidden group bg-sand/30">
        <img
          className={`${className} transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
          src={validImages[0]}
          alt={alt}
        />
      </div>
    );
  }

  const safeIndex = index % validImages.length;
  const current = validImages[safeIndex];

  return (
    <div className="relative group overflow-hidden bg-sand/30" role="region" aria-roledescription="carousel" aria-label={alt}>
      <img
        key={current}
        className={`${className} animate-fade-in transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
        src={current}
        alt={`${alt} (${safeIndex + 1} of ${validImages.length})`}
      />
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => setIndex((prev) => (prev - 1 + validImages.length) % validImages.length)}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-deep/70 backdrop-blur-md text-white flex items-center justify-center hover:bg-gold transition-all duration-200 opacity-90 group-hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold2"
      >
        <span aria-hidden="true" className="text-lg leading-none">‹</span>
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => setIndex((prev) => (prev + 1) % validImages.length)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-deep/70 backdrop-blur-md text-white flex items-center justify-center hover:bg-gold transition-all duration-200 opacity-90 group-hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold2"
      >
        <span aria-hidden="true" className="text-lg leading-none">›</span>
      </button>
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-deep/65 backdrop-blur-md px-3 py-1.5 rounded-full">
        {validImages.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to image ${i + 1}`}
            aria-current={i === safeIndex ? 'true' : undefined}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === safeIndex ? 'w-6 bg-gold2' : 'w-1.5 bg-white/50 hover:bg-white/85'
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
  const images = getServiceImages(service);
  return <ImageSlider images={images} alt={service.alt || service.name} className={className} />;
}

function DynamicMediaSection({
  section,
  serviceName,
  className = '',
  imageHeightClass = 'h-[400px] max-md:h-[250px]',
}: {
  section: ServiceSection;
  serviceName: string;
  className?: string;
  imageHeightClass?: string;
}) {
  const imgs = (section.images || []).filter(Boolean);
  if (imgs.length === 0) return null;

  return (
    <FadeContent blur={false} duration={650} className={className}>
      {section.title && (
        <h3 className="text-[1.75rem] text-brown mb-3.5 font-serif">{section.title}</h3>
      )}
      {section.type === 'slider' || imgs.length > 1 ? (
        <ImageSlider
          images={imgs}
          alt={section.caption || section.title || serviceName}
          className={`w-full ${imageHeightClass} object-cover border border-line`}
        />
      ) : (
        <div className="overflow-hidden border border-line group bg-sand/20">
          <img
            src={imgs[0]}
            alt={section.caption || section.title || serviceName}
            className={`w-full ${imageHeightClass} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
          />
        </div>
      )}
      {(section.caption || section.body) && (
        <p className="text-muted text-[0.86rem] mt-3 leading-relaxed">
          {section.caption || section.body}
        </p>
      )}
    </FadeContent>
  );
}

function TreatmentNoticeAndCta({
  treatmentNotice,
  align = 'left',
  variant = 'default',
}: {
  treatmentNotice: string;
  align?: 'left' | 'center';
  variant?: 'default' | 'minimal';
}) {
  return (
    <FadeContent
      blur={false}
      duration={600}
      className={align === 'center' ? 'text-center' : ''}
    >
      {treatmentNotice && (
        <div
          className={`${
            variant === 'minimal'
              ? 'bg-cream border border-line border-l-[3px] border-l-gold'
              : 'bg-sand/80 border-l-[3px] border-gold'
          } p-5 text-[0.8rem] text-brown/90 leading-relaxed my-7 text-left`}
        >
          {treatmentNotice}
        </div>
      )}
      <Link
        className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[4px] text-[0.82rem] tracking-[0.4px] font-semibold bg-gold text-white hover:bg-brown transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_25px_rgba(74,35,5,0.18)]"
        href="/contact"
      >
        Book a consultation <span aria-hidden="true">→</span>
      </Link>
    </FadeContent>
  );
}

/**
 * 1. Editorial Template
 * Luxury medical magazine feature: dark-to-warm contrast hero with large image,
 * sticky supporting visual on desktop, and refined editorial typography.
 */
export function EditorialTemplate({ service, treatmentNotice }: TemplateProps) {
  const images = getServiceImages(service);
  const hasHeroImage = images.length > 0;
  const textSections = service.sections.filter(
    (s) => s.type !== 'slider' && s.type !== 'image' && (s.title || s.body)
  );
  const mediaSections = service.sections.filter(
    (s) => (s.type === 'slider' || s.type === 'image') && (s.images?.filter(Boolean).length ?? 0) > 0
  );

  return (
    <div className="bg-cream text-ink">
      {/* Immersive Editorial Hero */}
      <section className="relative bg-deep text-white overflow-hidden">
        {hasHeroImage && (
          <div className="absolute inset-0 opacity-30">
            <img
              src={images[0]}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover scale-105 blur-[2px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/90 to-deep/60" />
          </div>
        )}
        <div className="relative max-w-[1240px] mx-auto px-7 max-md:px-5 py-24 max-md:py-16">
          <div className="flex flex-wrap items-center gap-2 text-[0.7rem] tracking-[2.2px] uppercase font-semibold text-gold2">
            <span>{service.category}</span>
            {service.subcategory && (
              <>
                <span aria-hidden="true" className="text-gold/60">/</span>
                <span>{service.subcategory}</span>
              </>
            )}
          </div>
          <h1 className="text-[4.25rem] max-lg:text-[3.4rem] max-md:text-[2.5rem] mt-4 max-w-[820px] leading-[1.04] break-words">
            <BlurText text={service.name} delay={60} animateBy="words" direction="top" />
          </h1>
          <div className="w-20 h-[2px] bg-gold2 mt-6 animate-line-grow" />
          {service.shortIntro && (
            <p className="max-w-[640px] text-[#eee6dc] mt-6 text-[1.06rem] leading-relaxed font-light">
              {service.shortIntro}
            </p>
          )}
        </div>
      </section>

      {/* Main Editorial Body */}
      <main className="py-20 max-md:py-12">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-[1.02fr_0.98fr] max-[1024px]:grid-cols-1 gap-14 max-md:gap-10 items-start">
          {/* Left Sticky Column */}
          <div className="lg:sticky lg:top-8">
            {hasHeroImage && (
              <FadeContent blur={false} duration={700}>
                <ServiceMedia
                  service={service}
                  className="w-full h-[480px] max-md:h-[280px] object-cover border border-line shadow-[0_20px_50px_rgba(36,18,5,0.08)]"
                />
              </FadeContent>
            )}
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>

          {/* Right Editorial Narrative */}
          <div className="space-y-10">
            {service.description && (
              <FadeContent blur={false} duration={650}>
                <span className="text-[0.7rem] tracking-[2.2px] uppercase text-gold font-bold">
                  A Considered Approach
                </span>
                <h2 className="text-[2.6rem] max-md:text-[2rem] text-brown mt-2.5 mb-4 leading-[1.1]">
                  {service.name}
                </h2>
                <p className="text-muted text-[0.98rem] leading-[1.8]">
                  {service.description}
                </p>
              </FadeContent>
            )}

            {textSections.map((x, idx) => (
              <FadeContent
                key={`${x.title}-${idx}`}
                blur={false}
                delay={Math.min(idx * 60, 240)}
                className="pt-8 border-t border-line"
              >
                <div className="flex items-baseline gap-4 mb-2.5">
                  <span className="text-[0.7rem] tracking-[1.8px] uppercase text-gold font-bold shrink-0">
                    0{idx + 1}
                  </span>
                  {x.title && (
                    <h3 className="text-[1.85rem] max-md:text-[1.5rem] text-brown leading-snug">
                      {x.title}
                    </h3>
                  )}
                </div>
                {x.body && (
                  <p className="text-muted text-[0.94rem] leading-[1.78] pl-8 max-md:pl-0">
                    {x.body}
                  </p>
                )}
              </FadeContent>
            ))}

            {mediaSections.map((x, idx) => (
              <div key={`media-${x.title}-${idx}`} className="pt-8 border-t border-line">
                <DynamicMediaSection section={x} serviceName={service.name} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * 2. Clinical Template
 * Modern, trustworthy, specialist clinical presentation:
 * Refined sand hero, structured overview, numbered clinical pathway, and accordion for detailed sections.
 */
export function ClinicalTemplate({ service, treatmentNotice }: TemplateProps) {
  const images = getServiceImages(service);
  const hasHeroImage = images.length > 0;
  const textSections = service.sections.filter(
    (s) => s.type !== 'slider' && s.type !== 'image' && (s.title || s.body)
  );
  const mediaSections = service.sections.filter(
    (s) => (s.type === 'slider' || s.type === 'image') && (s.images?.filter(Boolean).length ?? 0) > 0
  );

  return (
    <div className="bg-cream text-ink">
      {/* Refined Sand Clinical Header */}
      <section className="bg-sand/70 border-b border-line py-18 max-md:py-12">
        <div
          className={`max-w-[1160px] mx-auto px-7 max-md:px-5 grid ${
            hasHeroImage ? 'grid-cols-[1.15fr_0.85fr] max-md:grid-cols-1' : 'grid-cols-1'
          } gap-12 items-center`}
        >
          <div>
            <span className="inline-block text-[0.68rem] tracking-[2.2px] uppercase font-bold text-gold bg-white/80 border border-line px-3 py-1 rounded-full">
              Clinical Pathway · {service.category}
              {service.subcategory ? ` / ${service.subcategory}` : ''}
            </span>
            <h1 className="text-[3.6rem] max-lg:text-[3rem] max-md:text-[2.4rem] text-brown mt-4 leading-[1.06] break-words">
              <BlurText text={service.name} delay={55} animateBy="words" direction="top" />
            </h1>
            <div className="w-16 h-[2px] bg-gold mt-4 animate-line-grow" />
            {service.shortIntro && (
              <p className="text-muted mt-4 text-[1.02rem] max-w-[560px] leading-relaxed">
                {service.shortIntro}
              </p>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] text-[0.82rem] font-semibold bg-brown text-white hover:bg-gold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                href="/contact"
              >
                Book a consultation <span aria-hidden="true">→</span>
              </Link>
              <a
                href="#clinical-overview"
                className="text-[0.82rem] font-medium text-brown/80 hover:text-gold transition-colors underline underline-offset-4"
              >
                Treatment overview
              </a>
            </div>
          </div>

          {hasHeroImage && (
            <FadeContent blur={false} duration={700}>
              <ServiceMedia
                service={service}
                className="w-full h-[360px] max-md:h-[250px] object-cover border border-line shadow-[0_16px_40px_rgba(74,35,5,0.08)]"
              />
            </FadeContent>
          )}
        </div>
      </section>

      {/* Main Clinical Content */}
      <main id="clinical-overview" className="py-16 max-md:py-12">
        <div className="max-w-[1160px] mx-auto px-7 max-md:px-5 space-y-12">
          {/* Structured Overview */}
          {service.description && (
            <FadeContent
              blur={false}
              className="grid grid-cols-[0.35fr_0.65fr] max-md:grid-cols-1 gap-8 pb-10 border-b border-line items-start"
            >
              <div>
                <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                  Treatment Overview
                </span>
                <h2 className="text-[2.2rem] max-md:text-[1.8rem] text-brown mt-2 leading-tight">
                  What this care involves
                </h2>
              </div>
              <p className="text-muted text-[0.98rem] leading-[1.8]">{service.description}</p>
            </FadeContent>
          )}

          {/* Clinical Sections: 2-column grid for concise scanability */}
          {textSections.length > 0 && (
            <div className="grid grid-cols-2 max-md:grid-cols-1 gap-x-10 gap-y-8">
              {textSections.map((x, idx) => (
                <FadeContent
                  key={`${x.title}-${idx}`}
                  blur={false}
                  delay={Math.min(idx * 60, 240)}
                  className="border-t border-line pt-6"
                >
                  <span className="text-[0.68rem] tracking-[1.8px] uppercase text-gold font-bold">
                    0{idx + 1}
                  </span>
                  {x.title && (
                    <h3 className="text-[1.65rem] text-brown mt-1.5 mb-2.5">{x.title}</h3>
                  )}
                  {x.body && (
                    <p className="text-muted text-[0.92rem] leading-[1.75]">{x.body}</p>
                  )}
                </FadeContent>
              ))}
            </div>
          )}

          {/* Supporting Media Sections */}
          {mediaSections.length > 0 && (
            <div className="space-y-8 pt-4">
              {mediaSections.map((x, idx) => (
                <DynamicMediaSection
                  key={`media-${x.title}-${idx}`}
                  section={x}
                  serviceName={service.name}
                />
              ))}
            </div>
          )}

          {/* Clinical Accordion Summary when 2+ text sections exist */}
          {textSections.length >= 2 && (
            <FadeContent blur={false} className="bg-white border border-line p-8 max-md:p-5">
              <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                Quick Reference
              </span>
              <h3 className="text-[1.8rem] text-brown mt-1 mb-4">Key Treatment Details</h3>
              <Accordion className="w-full">
                {textSections.map((x, idx) => (
                  <AccordionItem key={`acc-${idx}`} value={`item-${idx}`} className="border-line">
                    <AccordionTrigger className="text-brown font-serif text-[1.15rem] hover:text-gold hover:no-underline py-4">
                      {x.title || `Detail ${idx + 1}`}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted text-[0.92rem] leading-relaxed pb-4">
                      {x.body}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </FadeContent>
          )}

          <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
        </div>
      </main>
    </div>
  );
}

/**
 * 3. Gallery Template
 * Image-led showcase page: dramatic centred hero, wide visual compositions,
 * and refined horizontal detail rows.
 */
export function GalleryTemplate({ service, treatmentNotice }: TemplateProps) {
  const images = getServiceImages(service);
  const hasHeroImage = images.length > 0;
  const textSections = service.sections.filter(
    (s) => s.type !== 'slider' && s.type !== 'image' && (s.title || s.body)
  );
  const mediaSections = service.sections.filter(
    (s) => (s.type === 'slider' || s.type === 'image') && (s.images?.filter(Boolean).length ?? 0) > 0
  );

  return (
    <div className="bg-cream text-ink">
      {/* Dramatic Centred Showcase Hero */}
      <section className="bg-deep text-white pt-20 pb-24 max-md:pt-14 max-md:pb-16">
        <div className="max-w-[1140px] mx-auto px-7 max-md:px-5 text-center">
          <span className="text-[0.7rem] tracking-[2.6px] uppercase font-bold text-gold2">
            {service.category}
            {service.subcategory ? ` · ${service.subcategory}` : ''}
          </span>
          <h1 className="text-[4.4rem] max-lg:text-[3.5rem] max-md:text-[2.6rem] mt-4 leading-[1.04] break-words">
            <BlurText text={service.name} delay={60} animateBy="words" direction="top" />
          </h1>
          {service.shortIntro && (
            <p className="max-w-[620px] mx-auto text-[#eee6dc] mt-4 text-[1.02rem] leading-relaxed font-light">
              {service.shortIntro}
            </p>
          )}

          {hasHeroImage && (
            <FadeContent blur={false} duration={750} className="mt-12 max-w-[980px] mx-auto">
              <ServiceMedia
                service={service}
                className="w-full h-[500px] max-md:h-[270px] object-cover border border-gold/30 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
              />
            </FadeContent>
          )}
        </div>
      </section>

      {/* Main Gallery & Detail Rows */}
      <main className="py-20 max-md:py-12">
        <div className="max-w-[980px] mx-auto px-7 max-md:px-5">
          {service.description && (
            <FadeContent blur={false} className="text-center max-w-[740px] mx-auto mb-14">
              <span className="text-[0.7rem] tracking-[2.2px] uppercase text-gold font-bold">
                Precision &amp; Care
              </span>
              <h2 className="text-[2.6rem] max-md:text-[2rem] text-brown mt-2.5 mb-4">
                {service.name}
              </h2>
              <p className="text-muted text-[0.98rem] leading-[1.8]">{service.description}</p>
            </FadeContent>
          )}

          {mediaSections.length > 0 && (
            <div className="space-y-10 mb-14">
              {mediaSections.map((x, idx) => (
                <DynamicMediaSection
                  key={`media-${x.title}-${idx}`}
                  section={x}
                  serviceName={service.name}
                  imageHeightClass="h-[460px] max-md:h-[250px]"
                />
              ))}
            </div>
          )}

          {textSections.length > 0 && (
            <div className="divide-y divide-line border-y border-line">
              {textSections.map((x, idx) => (
                <FadeContent
                  key={`${x.title}-${idx}`}
                  blur={false}
                  delay={Math.min(idx * 60, 240)}
                  className="py-8 grid grid-cols-[220px_1fr] max-md:grid-cols-1 gap-6 items-baseline"
                >
                  <span className="text-[0.74rem] tracking-[1.8px] uppercase text-gold font-bold">
                    {x.title || `Section ${idx + 1}`}
                  </span>
                  <p className="text-muted text-[0.95rem] leading-[1.78] m-0">{x.body}</p>
                </FadeContent>
              ))}
            </div>
          )}

          <div className="mt-10">
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} align="center" />
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * 4. Split Template
 * Contemporary asymmetrical split-layout: 50/50 hero, alternating proportions,
 * and refined 3-column detail grid when content suits it.
 */
export function SplitTemplate({ service, treatmentNotice }: TemplateProps) {
  const images = getServiceImages(service);
  const hasHeroImage = images.length > 0;
  const textSections = service.sections.filter(
    (s) => s.type !== 'slider' && s.type !== 'image' && (s.title || s.body)
  );
  const mediaSections = service.sections.filter(
    (s) => (s.type === 'slider' || s.type === 'image') && (s.images?.filter(Boolean).length ?? 0) > 0
  );

  return (
    <div className="bg-cream text-ink">
      {/* 50/50 Split Hero */}
      <section
        className={`grid ${
          hasHeroImage ? 'grid-cols-2 max-[960px]:grid-cols-1' : 'grid-cols-1'
        } min-h-[520px]`}
      >
        <div className="bg-brown text-white p-14 max-lg:p-10 max-md:p-7 flex flex-col justify-center">
          <div className={`${hasHeroImage ? 'max-w-[520px] ml-auto max-[960px]:ml-0' : 'max-w-[780px] mx-auto'}`}>
            <span className="text-[0.7rem] tracking-[2.2px] uppercase font-bold text-gold2">
              {service.category}
              {service.subcategory ? ` · ${service.subcategory}` : ''}
            </span>
            <h1 className="text-[3.8rem] max-lg:text-[3rem] max-md:text-[2.4rem] mt-3 leading-[1.05] break-words">
              <BlurText text={service.name} delay={55} animateBy="words" direction="top" />
            </h1>
            <div className="w-16 h-[2px] bg-gold2 mt-4 animate-line-grow" />
            {service.shortIntro && (
              <p className="text-[#eee6dc] mt-5 text-[1rem] leading-relaxed font-light">
                {service.shortIntro}
              </p>
            )}
            <div className="mt-8">
              <Link
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[4px] text-[0.82rem] font-semibold bg-gold text-white hover:bg-gold2 hover:text-deep transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                href="/contact"
              >
                Book a consultation <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        {hasHeroImage && (
          <div className="min-h-[340px] max-[960px]:min-h-[280px] relative">
            <ServiceMedia service={service} className="w-full h-full object-cover" />
          </div>
        )}
      </section>

      {/* Asymmetrical Main Content */}
      <main className="py-18 max-md:py-12">
        <div className="max-w-[1160px] mx-auto px-7 max-md:px-5 space-y-14">
          {service.description && (
            <FadeContent
              blur={false}
              className="grid grid-cols-[0.4fr_0.6fr] max-md:grid-cols-1 gap-10 items-start pb-10 border-b border-line"
            >
              <div>
                <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
                  About the Treatment
                </span>
                <h2 className="text-[2.4rem] max-md:text-[1.9rem] text-brown mt-2 leading-tight">
                  Tailored to your assessment
                </h2>
              </div>
              <p className="text-muted text-[0.98rem] leading-[1.8]">{service.description}</p>
            </FadeContent>
          )}

          {textSections.length > 0 && (
            <div
              className={`grid ${
                textSections.length >= 3
                  ? 'grid-cols-3 max-[960px]:grid-cols-1'
                  : textSections.length === 2
                  ? 'grid-cols-2 max-md:grid-cols-1'
                  : 'grid-cols-1 max-w-[760px]'
              } gap-7`}
            >
              {textSections.map((x, idx) => (
                <FadeContent
                  key={`${x.title}-${idx}`}
                  blur={false}
                  delay={Math.min(idx * 70, 250)}
                  className="bg-sand/55 border border-line p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(74,35,5,0.06)]"
                >
                  <div>
                    <span className="text-[0.68rem] tracking-[1.8px] uppercase text-gold font-bold">
                      0{idx + 1}
                    </span>
                    {x.title && (
                      <h3 className="text-[1.6rem] text-brown mt-1.5 mb-3">{x.title}</h3>
                    )}
                    {x.body && (
                      <p className="text-muted text-[0.9rem] leading-[1.75]">{x.body}</p>
                    )}
                  </div>
                </FadeContent>
              ))}
            </div>
          )}

          {mediaSections.length > 0 && (
            <div className="space-y-8">
              {mediaSections.map((x, idx) => (
                <DynamicMediaSection
                  key={`media-${x.title}-${idx}`}
                  section={x}
                  serviceName={service.name}
                />
              ))}
            </div>
          )}

          <div className="max-w-[780px]">
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} />
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * 5. Story Template
 * Narrative-driven, elegant editorial layout for descriptive treatments:
 * Generous readable line lengths, italic lead-in, and serene pacing.
 */
export function StoryTemplate({ service, treatmentNotice }: TemplateProps) {
  const images = getServiceImages(service);
  const hasHeroImage = images.length > 0;
  const textSections = service.sections.filter(
    (s) => s.type !== 'slider' && s.type !== 'image' && (s.title || s.body)
  );
  const mediaSections = service.sections.filter(
    (s) => (s.type === 'slider' || s.type === 'image') && (s.images?.filter(Boolean).length ?? 0) > 0
  );

  return (
    <div className="bg-cream text-ink">
      {/* Serene Editorial Story Header */}
      <section className="bg-cream border-b border-line py-20 max-md:py-12">
        <div className="max-w-[820px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2.2px] uppercase font-bold text-gold">
            {service.category}
            {service.subcategory ? ` · ${service.subcategory}` : ''}
          </span>
          <h1 className="text-[4rem] max-lg:text-[3.2rem] max-md:text-[2.5rem] text-brown mt-3 leading-[1.06] break-words">
            <BlurText text={service.name} delay={55} animateBy="words" direction="top" />
          </h1>
          {service.shortIntro && (
            <p className="font-serif italic text-[1.45rem] max-md:text-[1.2rem] text-muted mt-5 leading-snug">
              {service.shortIntro}
            </p>
          )}
        </div>
      </section>

      {/* Narrative Body */}
      <main className="py-16 max-md:py-10">
        <article className="max-w-[820px] mx-auto px-7 max-md:px-5">
          {hasHeroImage && (
            <FadeContent blur={false} duration={700} className="mb-12">
              <ServiceMedia
                service={service}
                className="w-full h-[420px] max-md:h-[250px] object-cover border border-line"
              />
            </FadeContent>
          )}

          {service.description && (
            <FadeContent blur={false}>
              <p className="text-ink text-[1.05rem] leading-[1.85] max-w-[68ch]">
                {service.description}
              </p>
            </FadeContent>
          )}

          {textSections.map((x, idx) => (
            <FadeContent
              key={`${x.title}-${idx}`}
              blur={false}
              delay={Math.min(idx * 60, 240)}
              className="mt-12 pt-8 border-t border-line/80"
            >
              {x.title && (
                <h2 className="text-[2.1rem] max-md:text-[1.7rem] text-brown mb-3">
                  {x.title}
                </h2>
              )}
              {x.body && (
                <p className="text-muted text-[0.98rem] leading-[1.82] max-w-[68ch]">
                  {x.body}
                </p>
              )}
            </FadeContent>
          ))}

          {mediaSections.map((x, idx) => (
            <div key={`media-${x.title}-${idx}`} className="mt-12">
              <DynamicMediaSection section={x} serviceName={service.name} />
            </div>
          ))}

          <div className="mt-14 pt-8 border-t border-line">
            <TreatmentNoticeAndCta treatmentNotice={treatmentNotice} variant="minimal" />
          </div>
        </article>
      </main>
    </div>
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

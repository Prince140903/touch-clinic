import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteHeader from '../../../components/SiteHeader';
import Footer from '../../../components/Footer';
import { ServiceTemplateRenderer } from '../../../components/ServiceTemplates';
import { publicServices, readSite } from '../../../../lib';

export function generateMetadata({
  params,
}: {
  params: { category: string; slug: string };
}): Metadata {
  const s = publicServices().find(
    (x) => x.category === params.category && x.slug === params.slug
  );
  if (!s) return {};
  return {
    title: s.seoTitle || `${s.name} | Touch Clinic`,
    description: s.seoDescription || s.shortIntro,
  };
}

export default function Service({ params }: { params: { category: string; slug: string } }) {
  const s = publicServices().find(
    (x) => x.category === params.category && x.slug === params.slug
  );
  if (!s) notFound();
  const site = readSite();

  return (
    <>
      <SiteHeader />
      <ServiceTemplateRenderer service={s} treatmentNotice={site.treatmentNotice} />
      <Footer />
    </>
  );
}

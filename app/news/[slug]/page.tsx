import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '../../components/SiteHeader';
import Footer from '../../components/Footer';
import { publicPosts } from '../../../lib';

export function generateStaticParams() {
  return publicPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const post = publicPosts().find((p) => p.slug === params.slug);
  if (!post) return {};
  return {
    title: `${post.title} | Touch Clinic, Kochi`,
    description: post.excerpt,
  };
}

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  const post = publicPosts().find((p) => p.slug === params.slug);
  if (!post) notFound();

  const paragraphs = post.content.split(/\n\s*\n/).filter(Boolean);

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[900px] mx-auto px-7 max-md:px-5">
          <Link
            href="/news"
            className="text-[0.74rem] uppercase tracking-[1.5px] text-gold2 font-bold hover:underline"
          >
            ← Back to News &amp; Blog
          </Link>
          <div className="flex items-center gap-3 text-[0.72rem] tracking-[1.5px] uppercase font-bold text-gold2 mt-6">
            <span>{post.category}</span>
            <span>·</span>
            <span>{post.date}</span>
            <span>·</span>
            <span>{post.author}</span>
          </div>
          <h1 className="text-[3.2rem] max-md:text-[2.4rem] mt-3 leading-tight">
            {post.title}
          </h1>
        </div>
      </section>

      <main className="py-[72px] max-md:py-[50px]">
        <article className="max-w-[900px] mx-auto px-7 max-md:px-5">
          {post.image && (
            <img
              src={post.image}
              alt={post.title}
              className="w-full max-h-[440px] object-cover mb-10 border border-line"
            />
          )}
          <div className="grid gap-5 text-[0.98rem] leading-[1.85] text-ink">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="mt-12 p-6 bg-sand border border-line text-[0.82rem] text-muted">
            The information on this website is general and is not a substitute for medical advice.
            To discuss your specific concerns with a specialist,{' '}
            <Link href="/contact" className="text-brown font-semibold underline">
              book a consultation
            </Link>
            .
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

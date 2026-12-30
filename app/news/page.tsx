import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';
import { publicPosts } from '../../lib';

export const metadata = {
  title: 'News & Blog | Touch Clinic, Thripunithura, Kochi',
  description:
    'Clinic updates, patient education, and specialist insights from Touch Clinic in Vadakkekotta, Thripunithura, Kochi.',
};

export default function NewsPage() {
  const posts = publicPosts();

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            News &amp; Blog
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">
            Insights &amp; <em className="italic text-gold2">updates.</em>
          </h1>
          <p className="max-w-[560px] text-[#f4eee7] text-[0.92rem] mt-3 font-light">
            Patient education, clinic announcements, and clinical perspectives from our specialists
            in Thripunithura, Kochi.
          </p>
        </div>
      </section>

      <main className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          {posts.length === 0 ? (
            <div className="bg-white border border-line p-10 text-center text-muted">
              No articles published yet. Check back soon for updates from Touch Clinic.
            </div>
          ) : (
            <div className="grid grid-cols-3 max-[1100px]:grid-cols-2 max-md:grid-cols-1 gap-6">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-line flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(74,35,5,0.1)]"
                >
                  <div>
                    {post.image && (
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-[210px] object-cover"
                      />
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-3 text-[0.7rem] tracking-[1.5px] uppercase font-bold text-gold mb-2">
                        <span>{post.category}</span>
                        <span className="text-muted font-normal">· {post.date}</span>
                      </div>
                      <h2 className="text-[1.45rem] text-brown leading-snug mb-2">
                        {post.title}
                      </h2>
                      <p className="text-[0.84rem] text-muted leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-line/60">
                    <span className="text-[0.74rem] text-muted">{post.author}</span>
                    <Link
                      href={`/news/${post.slug}`}
                      className="text-gold text-[0.78rem] font-bold hover:text-brown transition-colors"
                    >
                      Read article →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

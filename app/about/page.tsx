import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';

export default function About() {
  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            About The Touch
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">
            Care that sees the <em className="italic text-gold2">whole you.</em>
          </h1>
        </div>
      </section>
      <section className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[850px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
            Our approach
          </span>
          <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">
            Specialist care, thoughtfully brought together.
          </h2>
          <p className="mt-4">
            At The Touch Clinic, dermatology, hair science, cosmetic dentistry, women’s wellness and
            ENT care come together under one roof. We believe advanced care should feel warm, clear
            and reassuring.
          </p>
          <p className="mt-4">
            The information on this website is general and is not a substitute for medical advice.
            Your consultation is where your doctor listens, assesses and explains your options.
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import SiteHeader from "../components/SiteHeader";
import Footer from "../components/Footer";
import { readSite } from "../../lib";

async function sendEmailJS(
  templateId: string,
  templateParams: Record<string, string>,
) {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;

  if (!serviceId || !publicKey || !templateId) {
    throw new Error(
      "EmailJS credentials are not configured in environment variables.",
    );
  }

  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: templateParams,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to send email.");
  }
}

export default function Contact() {
  const s = readSite();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [captcha, setCaptcha] = useState({ a: 3, b: 4 });
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setCaptcha({
      a: Math.floor(Math.random() * 9) + 1,
      b: Math.floor(Math.random() * 9) + 1,
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (parseInt(captchaAnswer.trim(), 10) !== captcha.a + captcha.b) {
      setError(
        "Please answer the arithmetic question correctly before submitting.",
      );
      return;
    }

    setSending(true);
    try {
      const autoReplyTemplate = process.env.EMAILJS_AUTOREPLY_TEMPLATE_ID || "";
      const adminTemplate = process.env.EMAILJS_ADMIN_TEMPLATE_ID || "";

      const params = {
        from_name: name,
        from_phone: phone,
        from_email: email,
        to_email: email,
        service: service || "General Consultation",
        message,
      };

      await Promise.all([
        sendEmailJS(autoReplyTemplate, params),
        sendEmailJS(adminTemplate, params),
      ]);

      setSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setService("");
      setMessage("");
      setCaptchaAnswer("");
      setCaptcha({
        a: Math.floor(Math.random() * 9) + 1,
        b: Math.floor(Math.random() * 9) + 1,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <section className="bg-brown text-white py-20">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <span className="text-[0.7rem] tracking-[2px] uppercase font-bold text-gold2">
            Begin your journey
          </span>
          <h1 className="text-[4rem] max-md:text-[3.2rem] mt-4">
            Book a consultation.
          </h1>
        </div>
      </section>
      <main className="py-[84px] max-md:py-[60px]">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5 grid grid-cols-2 max-md:grid-cols-1 gap-[60px]">
          <div>
            <span className="text-[0.7rem] tracking-[2px] uppercase text-gold font-bold">
              Visit us
            </span>
            <h2 className="text-[3.3rem] max-md:text-[2.8rem] max-md:my-3 text-brown">
              Let’s talk about what you need.
            </h2>
            <p className="text-muted mt-4">{s.address}</p>
            <p className="mt-4">
              <a href="tel:+917356380380">{s.phone}</a>
              <br />
              {s.phone2}
            </p>
            <p className="mt-4">{s.hours}</p>
          </div>
          <form className="grid gap-3 max-w-[600px]" onSubmit={handleSubmit}>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="border border-line p-3 bg-white"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              className="border border-line p-3 bg-white"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="border border-line p-3 bg-white"
            />
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="border border-line p-3 bg-white"
            >
              <option value="" disabled>
                Service or treatment of interest
              </option>
              <option>Skin &amp; Aesthetics</option>
              <option>Hair &amp; Scalp</option>
              <option>Dental Care</option>
              <option>Women&apos;s Wellness</option>
              <option>ENT &amp; Sleep</option>
              <option>Packages</option>
            </select>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="border border-line p-3 bg-white min-h-[120px]"
            />
            <div className="border border-line p-3 bg-sand/50 flex items-center justify-between gap-3">
              <label
                htmlFor="bot-check"
                className="text-[0.82rem] font-medium text-brown"
              >
                Quick check: What is {captcha.a} + {captcha.b}?
              </label>
              <input
                id="bot-check"
                required
                type="number"
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                placeholder="Answer"
                className="border border-line px-3 py-1.5 bg-white w-24 text-[0.85rem]"
              />
            </div>
            <label className="text-[0.75rem]">
              <input type="checkbox" required /> I agree to be contacted about
              my enquiry.
            </label>
            {error && <p className="text-[0.8rem] text-red-700">{error}</p>}
            {sent && (
              <p className="text-[0.82rem] text-green-800 font-medium">
                Thank you! Your enquiry has been sent and a confirmation email
                is on its way.
              </p>
            )}
            <button
              disabled={sending}
              className="inline-flex items-center justify-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white border-0 cursor-pointer disabled:opacity-60"
              type="submit"
            >
              {sending ? "Sending..." : "Send enquiry →"}
            </button>
            <small className="text-[0.7rem] text-muted">{s.consent}</small>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}

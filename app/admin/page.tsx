'use client';

import { useState } from 'react';
import { readServices, readDrafts } from '../../lib';

export default function Admin() {
  const published = readServices();
  const drafts = readDrafts();
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'skin',
    subcategory: 'anti-aging',
    template: 'editorial',
    shortIntro: '',
    description: '',
  });

  async function save(publish = false) {
    const service = {
      ...form,
      id: form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      status: publish ? 'published' : 'draft',
      active: publish,
      sections: [],
      image:
        'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85',
      alt: form.name,
    };
    const all = [...drafts, service];
    const r = await fetch(publish ? '/api/admin/publish' : '/api/admin/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: publish ? undefined : JSON.stringify({ services: all }),
    });
    const data = await r.json();
    setMessage(data.message || data.error || 'Request failed');
  }

  return (
    <div className="min-h-screen bg-[#f6f1e8]">
      <div className="bg-deep text-white p-5">
        <div className="max-w-[1240px] mx-auto px-7 max-md:px-5">
          <b>
            the<span className="text-gold2">touch</span>
          </b>{' '}
          · CMS
        </div>
      </div>
      <main className="max-w-[1180px] mx-auto px-6 py-[35px]">
        <h1>Content dashboard</h1>
        <p className="text-muted">
          Authenticated admin workspace · drafts stay separate until you publish.
        </p>
        <div className="grid grid-cols-4 max-md:grid-cols-2 gap-[14px] mt-4">
          <div className="bg-white border border-line p-5">
            <strong className="block font-serif text-[2.3rem] text-brown">
              {published.length}
            </strong>
            Published services
          </div>
          <div className="bg-white border border-line p-5">
            <strong className="block font-serif text-[2.3rem] text-brown">{drafts.length}</strong>
            Draft services
          </div>
          <div className="bg-white border border-line p-5">
            <strong className="block font-serif text-[2.3rem] text-brown">
              {published.filter((s) => !s.active).length}
            </strong>
            Inactive services
          </div>
          <div className="bg-white border border-line p-5">
            <strong className="block font-serif text-[2.3rem] text-brown">5</strong>
            Templates available
          </div>
        </div>
        <div className="grid grid-cols-2 max-md:grid-cols-1 gap-6 mt-[30px]">
          <section>
            <h2>Add service</h2>
            <div className="bg-white border border-line p-6 max-w-[760px] grid gap-3 mt-3">
              {[
                ['name', 'Service name'],
                ['slug', 'URL slug'],
                ['shortIntro', 'Short introduction'],
                ['description', 'Main description'],
              ].map(([k, l]) => (
                <label key={k} className="text-[0.76rem] font-bold text-brown grid gap-1">
                  {l}
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={(form as Record<string, string>)[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </label>
              ))}
              <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                Category
                <select
                  className="border border-line p-2.5 bg-white font-normal text-ink"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>skin</option>
                  <option>hair</option>
                  <option>dental</option>
                  <option>womens-wellness</option>
                  <option>beauty</option>
                  <option>ent-sleep</option>
                </select>
              </label>
              <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                Template
                <select
                  className="border border-line p-2.5 bg-white font-normal text-ink"
                  value={form.template}
                  onChange={(e) => setForm({ ...form, template: e.target.value })}
                >
                  <option>editorial</option>
                  <option>clinical</option>
                  <option>gallery</option>
                  <option>split</option>
                  <option>story</option>
                </select>
              </label>
              <div className="flex gap-3 flex-wrap mt-7">
                <button
                  className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-sand text-brown"
                  onClick={() => save(false)}
                >
                  Save draft
                </button>
                <button
                  className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white"
                  onClick={() => save(true)}
                >
                  Publish
                </button>
              </div>
              {message && <p>{message}</p>}
            </div>
          </section>
          <section>
            <h2>Published services</h2>
            <table className="mt-7 bg-white border border-line w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-[13px] border-b border-line text-left text-[0.8rem]">Name</th>
                  <th className="p-[13px] border-b border-line text-left text-[0.8rem]">
                    Category
                  </th>
                  <th className="p-[13px] border-b border-line text-left text-[0.8rem]">Status</th>
                </tr>
              </thead>
              <tbody>
                {published.map((s) => (
                  <tr key={s.id}>
                    <td className="p-[13px] border-b border-line text-left text-[0.8rem]">
                      {s.name}
                    </td>
                    <td className="p-[13px] border-b border-line text-left text-[0.8rem]">
                      {s.category}
                    </td>
                    <td className="p-[13px] border-b border-line text-left text-[0.8rem]">
                      {s.active ? 'Published' : 'Inactive'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </main>
    </div>
  );
}

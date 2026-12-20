'use client';

import { useState } from 'react';
import Link from 'next/link';
import { readServices, readDrafts, readSite, type Service } from '../../lib';
import { ServiceTemplateRenderer } from '../components/ServiceTemplates';

const TEMPLATES = [
  { value: 'editorial', label: 'Editorial — Dark hero, sticky image & structured sections' },
  { value: 'clinical', label: 'Clinical — Sand header, overview card & 2-col section grid' },
  { value: 'gallery', label: 'Gallery — Centered showcase hero & wide-label rows' },
  { value: 'split', label: 'Split — 50/50 split hero & 3-column detail cards' },
  { value: 'story', label: 'Story — Single-column narrative with italic pull-quote' },
];

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85';

type NavTab = 'overview' | 'services' | 'add-service' | 'home' | 'doctors' | 'site-info';

const NAV_ITEMS: { id: NavTab; label: string; badge?: string }[] = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'services', label: 'All Services' },
  { id: 'add-service', label: '+ Add Service' },
  { id: 'home', label: 'Home Page', badge: 'Soon' },
  { id: 'doctors', label: 'Doctors', badge: 'Soon' },
  { id: 'site-info', label: 'Site Info', badge: 'Soon' },
];

export default function Admin() {
  const initialPublished = readServices();
  const initialDrafts = readDrafts();
  const site = readSite();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [showPreview, setShowPreview] = useState(false);
  const [services, setServices] = useState<Service[]>(
    initialDrafts.length > 0 ? initialDrafts : initialPublished
  );
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [gallery, setGallery] = useState<string[]>([]);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'skin',
    subcategory: 'anti-aging',
    template: 'editorial',
    active: true,
    shortIntro: '',
    description: '',
    image: DEFAULT_IMAGE,
    alt: '',
    seoTitle: '',
    seoDescription: '',
  });

  const [sections, setSections] = useState<{ title: string; body: string }[]>([
    { title: 'Who it helps', body: '' },
    { title: 'What to expect', body: '' },
  ]);

  const computedSlug =
    form.slug.trim() ||
    form.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') ||
    'preview-service';

  const previewService: Service = {
    id: computedSlug,
    name: form.name.trim() || 'Untitled Service',
    slug: computedSlug,
    category: form.category,
    subcategory: form.subcategory.trim() || form.category,
    template: form.template,
    status: 'draft',
    active: form.active,
    shortIntro:
      form.shortIntro.trim() ||
      'A considered approach to your care, tailored following a clinical consultation.',
    description:
      form.description.trim() ||
      'Your doctor will assess your concerns, explain the benefits, risks and alternatives, and recommend an appropriate plan.',
    sections: sections.filter((s) => s.title.trim() || s.body.trim()),
    image: form.image.trim() || DEFAULT_IMAGE,
    gallery: gallery.length > 0 ? gallery : undefined,
    alt: form.alt.trim() || form.name.trim() || 'Touch Clinic service',
    seoTitle: form.seoTitle.trim() || `${form.name.trim() || 'Service'} | Touch Clinic`,
    seoDescription: form.seoDescription.trim() || form.shortIntro.trim(),
  };

  function addSection() {
    setSections([...sections, { title: '', body: '' }]);
  }

  function updateSection(index: number, field: 'title' | 'body', value: string) {
    const next = [...sections];
    next[index] = { ...next[index], [field]: value };
    setSections(next);
  }

  function removeSection(index: number) {
    setSections(sections.filter((_, i) => i !== index));
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    const maxBytes = 2 * 1024 * 1024;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Only JPG, PNG, and WebP images are allowed.');
      return null;
    }
    if (file.size > maxBytes) {
      setMessage(`"${file.name}" exceeds the 2 MB size limit.`);
      return null;
    }
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || 'Image upload failed');
      return null;
    }
    return data.url as string;
  }

  async function handleSingleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const url = await uploadImageFile(file);
      if (url) {
        setForm((prev) => ({ ...prev, image: url }));
        setMessage('Main image uploaded.');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setMessage('');
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadImageFile(file);
        if (url) uploaded.push(url);
      }
      if (uploaded.length > 0) {
        setGallery((prev) => [...prev, ...uploaded]);
        setMessage(`Uploaded ${uploaded.length} slider image(s).`);
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function persistDrafts(nextServices: Service[], publishAfter = false) {
    setSaving(true);
    setMessage('');
    try {
      const saveRes = await fetch('/api/admin/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ services: nextServices }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        setMessage(saveData.error || 'Failed to save draft');
        return;
      }

      if (publishAfter) {
        const pubRes = await fetch('/api/admin/publish', {
          method: 'POST',
          credentials: 'include',
        });
        const pubData = await pubRes.json();
        setMessage(pubData.message || pubData.error || 'Publish failed');
      } else {
        setMessage(saveData.message || 'Draft saved');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(publish = false) {
    if (!form.name.trim()) {
      setMessage('Please enter a service name.');
      return;
    }

    const newService: Service = {
      ...previewService,
      status: publish ? 'published' : 'draft',
    };

    const nextServices = [...services, newService];
    setServices(nextServices);
    await persistDrafts(nextServices, publish);
  }

  async function toggleActive(id: string) {
    const nextServices = services.map((s) =>
      s.id === id ? { ...s, active: !s.active } : s
    );
    setServices(nextServices);
    await persistDrafts(nextServices, true);
  }

  return (
    <div className="min-h-screen bg-[#f6f1e8] flex flex-col">
      {/* Top Bar */}
      <header className="bg-deep text-white px-6 py-4 border-b border-gold/20">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-serif text-[1.4rem]">
              touch<span className="text-gold2">clinic</span>
            </span>
            <span className="text-[0.72rem] uppercase tracking-[1.5px] text-gold2/80 border-l border-white/20 pl-3">
              CMS Workspace
            </span>
          </div>
          <Link href="/" className="text-[0.8rem] text-gold2 hover:underline">
            View website →
          </Link>
        </div>
      </header>

      {/* Main Layout with Sidebar */}
      <div className="flex-1 max-w-[1360px] w-full mx-auto flex max-md:flex-col">
        {/* Sidebar Menu */}
        <aside className="w-[240px] max-md:w-full bg-white border-r max-md:border-r-0 max-md:border-b border-line p-4 shrink-0">
          <div className="text-[0.68rem] uppercase tracking-[1.5px] text-muted font-bold px-3 mb-2">
            Navigation
          </div>
          <nav className="flex flex-col max-md:flex-row max-md:flex-wrap gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMessage('');
                  }}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-[4px] text-[0.82rem] font-medium text-left transition-colors ${
                    isActive
                      ? 'bg-brown text-white'
                      : 'text-ink hover:bg-sand/70 hover:text-brown'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[0.65rem] px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-gold text-white' : 'bg-sand text-muted'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-7 max-md:p-5 overflow-x-hidden">
          {activeTab === 'overview' && (
            <div>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-[2.2rem] text-brown">Dashboard</h1>
                  <p className="text-muted text-[0.88rem] mt-1">
                    Manage your clinic services, templates, and site content.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('add-service')}
                  className="px-[18px] py-[11px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white hover:bg-brown transition-colors"
                >
                  + Add new service
                </button>
              </div>

              <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[14px] mt-6">
                <div className="bg-white border border-line p-5">
                  <strong className="block font-serif text-[2.3rem] text-brown">
                    {services.filter((s) => s.active).length}
                  </strong>
                  <span className="text-[0.8rem] text-muted">Active services</span>
                </div>
                <div className="bg-white border border-line p-5">
                  <strong className="block font-serif text-[2.3rem] text-brown">
                    {services.filter((s) => !s.active).length}
                  </strong>
                  <span className="text-[0.8rem] text-muted">Inactive services</span>
                </div>
                <div className="bg-white border border-line p-5">
                  <strong className="block font-serif text-[2.3rem] text-brown">
                    {services.length}
                  </strong>
                  <span className="text-[0.8rem] text-muted">Total services</span>
                </div>
                <div className="bg-white border border-line p-5">
                  <strong className="block font-serif text-[2.3rem] text-brown">5</strong>
                  <span className="text-[0.8rem] text-muted">Templates available</span>
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'overview' || activeTab === 'services') && (
            <section className={activeTab === 'overview' ? 'mt-8' : ''}>
              <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                <h2 className="text-[1.8rem] text-brown">All Services</h2>
                {activeTab === 'services' && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('add-service')}
                    className="px-[16px] py-[10px] rounded-[4px] text-[0.78rem] font-semibold bg-gold text-white hover:bg-brown transition-colors"
                  >
                    + Add new service
                  </button>
                )}
              </div>
              <div className="bg-white border border-line overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-cream">
                      <th className="p-[13px] border-b border-line text-left text-[0.76rem] text-brown">
                        Service
                      </th>
                      <th className="p-[13px] border-b border-line text-left text-[0.76rem] text-brown">
                        Category
                      </th>
                      <th className="p-[13px] border-b border-line text-left text-[0.76rem] text-brown">
                        Template
                      </th>
                      <th className="p-[13px] border-b border-line text-left text-[0.76rem] text-brown">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((s) => (
                      <tr key={s.id} className="hover:bg-cream/50">
                        <td className="p-[13px] border-b border-line text-left text-[0.82rem]">
                          <div className="font-semibold text-brown">{s.name}</div>
                          <div className="text-[0.72rem] text-muted">/{s.category}/{s.slug}</div>
                          {s.active && (
                            <Link
                              href={`/services/${s.category}/${s.slug}`}
                              className="text-[0.72rem] text-gold hover:underline"
                            >
                              View live page →
                            </Link>
                          )}
                        </td>
                        <td className="p-[13px] border-b border-line text-left text-[0.8rem] text-muted">
                          {s.category}
                        </td>
                        <td className="p-[13px] border-b border-line text-left text-[0.8rem] capitalize">
                          {s.template}
                        </td>
                        <td className="p-[13px] border-b border-line text-left text-[0.8rem]">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => toggleActive(s.id)}
                            className={`px-2.5 py-1 rounded text-[0.72rem] font-semibold cursor-pointer ${
                              s.active
                                ? 'bg-sand text-brown border border-gold/40'
                                : 'bg-gray-100 text-muted border border-line'
                            }`}
                          >
                            {s.active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'add-service' && (
            <section>
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <div>
                  <h1 className="text-[2.2rem] text-brown">Add Service</h1>
                  <p className="text-muted text-[0.86rem]">
                    Choose a template, fill in the details, and preview before publishing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="px-[18px] py-[11px] rounded-[4px] text-[0.8rem] font-semibold border border-brown text-brown bg-white hover:bg-sand transition-colors"
                >
                  {showPreview ? 'Hide Preview' : 'Preview Page'}
                </button>
              </div>

              <div className="bg-white border border-line p-6 grid gap-3.5 max-w-[860px]">
                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3">
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Service name *
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="e.g. Laser Facelift"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </label>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    URL slug (optional)
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="auto-generated if blank"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3">
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Category
                    <select
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      <option value="skin">skin</option>
                      <option value="hair">hair</option>
                      <option value="dental">dental</option>
                      <option value="womens-wellness">womens-wellness</option>
                      <option value="ent-sleep">ent-sleep</option>
                      <option value="packages">packages</option>
                      <option value="beauty">beauty</option>
                    </select>
                  </label>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Subcategory
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="e.g. anti-aging, pigmentation"
                      value={form.subcategory}
                      onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    />
                  </label>
                </div>

                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Page Template (5 designs)
                  <select
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={form.template}
                    onChange={(e) => setForm({ ...form, template: e.target.value })}
                  >
                    {TEMPLATES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2.5 text-[0.82rem] font-bold text-brown py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="w-4 h-4 accent-gold"
                  />
                  Active (visible on website when published)
                </label>

                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Short introduction
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    placeholder="One-line summary shown in the hero"
                    value={form.shortIntro}
                    onChange={(e) => setForm({ ...form, shortIntro: e.target.value })}
                  />
                </label>

                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Main description
                  <textarea
                    rows={3}
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    placeholder="Detailed overview of the treatment"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </label>

                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3 border-t border-line pt-3">
                  <div className="grid gap-1.5">
                    <span className="text-[0.76rem] font-bold text-brown">
                      Main Image (Max 2 MB · JPG/PNG/WebP)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploading}
                      onChange={handleSingleImageUpload}
                      className="text-[0.76rem] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-sand file:text-brown file:font-semibold hover:file:bg-gold hover:file:text-white cursor-pointer"
                    />
                    {form.image && (
                      <img
                        src={form.image}
                        alt="Main preview"
                        className="w-full h-24 object-cover border border-line mt-1"
                      />
                    )}
                  </div>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1 content-start">
                    Image alt text
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="Describe the image"
                      value={form.alt}
                      onChange={(e) => setForm({ ...form, alt: e.target.value })}
                    />
                  </label>
                </div>

                <div className="border-t border-line pt-3 grid gap-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[0.76rem] font-bold text-brown">
                      Image Slider / Gallery (Optional · Max 2 MB each)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploading}
                      onChange={handleGalleryUpload}
                      className="text-[0.76rem] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-sand file:text-brown file:font-semibold hover:file:bg-gold hover:file:text-white cursor-pointer"
                    />
                  </div>
                  {gallery.length > 0 && (
                    <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-2 mt-1">
                      {gallery.map((url, idx) => (
                        <div key={`${url}-${idx}`} className="relative border border-line bg-cream">
                          <img src={url} alt={`Slide ${idx + 1}`} className="w-full h-20 object-cover" />
                          <button
                            type="button"
                            onClick={() => setGallery(gallery.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 bg-deep/80 text-white text-[0.65rem] px-1.5 py-0.5 rounded"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3">
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    SEO Title
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="Optional custom page title"
                      value={form.seoTitle}
                      onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                    />
                  </label>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    SEO Meta Description
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="Optional meta description"
                      value={form.seoDescription}
                      onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                    />
                  </label>
                </div>

                <div className="border-t border-line pt-3 mt-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[0.76rem] font-bold text-brown">Content sections</span>
                    <button
                      type="button"
                      onClick={addSection}
                      className="text-[0.74rem] font-semibold text-gold hover:text-brown"
                    >
                      + Add section
                    </button>
                  </div>
                  <div className="grid gap-3">
                    {sections.map((sec, idx) => (
                      <div key={idx} className="bg-cream border border-line p-3 grid gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            className="border border-line p-2 bg-white text-[0.82rem] font-semibold text-brown flex-1"
                            placeholder="Section heading (e.g. Who it helps)"
                            value={sec.title}
                            onChange={(e) => updateSection(idx, 'title', e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => removeSection(idx)}
                            className="text-[0.72rem] text-muted hover:text-brown px-2"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          className="border border-line p-2 bg-white text-[0.82rem] text-ink"
                          placeholder="Section body text"
                          value={sec.body}
                          onChange={(e) => updateSection(idx, 'body', e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap mt-3">
                  <button
                    type="button"
                    onClick={() => setShowPreview(true)}
                    className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold border border-brown text-brown bg-white hover:bg-sand"
                  >
                    Preview Page
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-sand text-brown disabled:opacity-50"
                    onClick={() => handleSave(false)}
                  >
                    Save draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white disabled:opacity-50"
                    onClick={() => handleSave(true)}
                  >
                    Save & Publish
                  </button>
                </div>
                {message && <p className="text-[0.82rem] text-brown font-medium mt-1">{message}</p>}
              </div>

              {/* Live Preview Modal */}
              {showPreview && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                  <div className="bg-cream w-full max-w-[1180px] max-h-[90vh] overflow-y-auto border border-line shadow-2xl">
                    <div className="sticky top-0 z-10 bg-deep text-white px-6 py-3 flex items-center justify-between">
                      <div className="text-[0.82rem]">
                        <span className="text-gold2 font-semibold uppercase tracking-wider mr-2">
                          Live Preview
                        </span>
                        Template: <strong className="capitalize">{form.template}</strong> · Status:{' '}
                        <strong>{form.active ? 'Active' : 'Inactive'}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPreview(false)}
                        className="px-3 py-1 rounded bg-gold text-white text-[0.76rem] font-semibold"
                      >
                        Close Preview ✕
                      </button>
                    </div>
                    <ServiceTemplateRenderer
                      service={previewService}
                      treatmentNotice={site.treatmentNotice}
                    />
                  </div>
                </div>
              )}
            </section>
          )}

          {(activeTab === 'home' || activeTab === 'doctors' || activeTab === 'site-info') && (
            <section className="bg-white border border-line p-8 max-w-[720px]">
              <span className="text-[0.7rem] uppercase tracking-[2px] text-gold font-bold">
                Coming Soon
              </span>
              <h1 className="text-[2rem] text-brown mt-2">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label} Management
              </h1>
              <p className="text-muted text-[0.9rem] mt-2">
                This CMS section is ready to be connected to your dynamic{' '}
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label.toLowerCase()} data.
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

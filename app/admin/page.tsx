'use client';

import { useState } from 'react';
import Link from 'next/link';
import { readServices, readDrafts, readSite, readDoctors, readPosts, type Service, type ServiceSection, type Doctor, type Post } from '../../lib';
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

type NavTab = 'overview' | 'services' | 'add-service' | 'home' | 'doctors' | 'posts' | 'site-info';

const NAV_ITEMS: { id: NavTab; label: string; badge?: string }[] = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'services', label: 'All Services' },
  { id: 'add-service', label: '+ Add Service' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'posts', label: 'News & Blog' },
  { id: 'home', label: 'Home Page' },
  { id: 'site-info', label: 'Site Info' },
];

export default function Admin() {
  const initialPublished = readServices();
  const initialDrafts = readDrafts();
  const site = readSite();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [showPreview, setShowPreview] = useState(false);
  const [services, setServices] = useState<Service[]>(() => {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem('touchclinic_draft_services');
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          // ignore invalid stored draft
        }
      }
    }
    return initialDrafts.length > 0 ? initialDrafts : initialPublished;
  });
  const [doctors, setDoctors] = useState<Doctor[]>(readDoctors());
  const [posts, setPosts] = useState<Post[]>(readPosts());
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState<Omit<Post, 'id'>>({
    title: '',
    slug: '',
    category: 'Blog',
    date: new Date().toISOString().slice(0, 10),
    author: 'Touch Clinic Editorial',
    excerpt: '',
    content: '',
    image: '',
    published: true,
  });
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [doctorForm, setDoctorForm] = useState<Omit<Doctor, 'id'>>({
    name: '',
    department: 'Dermatology',
    qualifications: '',
    role: '',
    bio: '',
    registrationNumber: '',
    council: '',
    image: '',
    active: true,
  });
  const [siteForm, setSiteForm] = useState(site);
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

  const [sections, setSections] = useState<ServiceSection[]>([
    { type: 'text', title: 'Who it helps', body: '' },
    { type: 'text', title: 'What to expect', body: '' },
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
    sections: sections.filter((s) =>
      s.type === 'slider' || s.type === 'image'
        ? (s.images && s.images.length > 0) || s.title.trim() || s.body.trim()
        : s.title.trim() || s.body.trim()
    ),
    image: form.image.trim() || DEFAULT_IMAGE,
    gallery: gallery.length > 0 ? gallery : undefined,
    alt: form.alt.trim() || form.name.trim() || 'Touch Clinic service',
    seoTitle: form.seoTitle.trim() || `${form.name.trim() || 'Service'} | Touch Clinic`,
    seoDescription: form.seoDescription.trim() || form.shortIntro.trim(),
  };

  function addSection(type: 'text' | 'slider' | 'image' = 'text') {
    setSections([
      ...sections,
      { type, title: '', body: '', ...(type !== 'text' ? { images: [], caption: '' } : {}) },
    ]);
  }

  function updateSection(index: number, field: 'title' | 'body' | 'caption', value: string) {
    const next = [...sections];
    next[index] = { ...next[index], [field]: value };
    setSections(next);
  }

  function moveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setSections(next);
  }

  function removeSection(index: number) {
    setSections(sections.filter((_, i) => i !== index));
  }

  async function handleSectionImageUpload(
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
    multiple: boolean
  ) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadImageFile(file);
        if (url) uploaded.push(url);
      }
      if (uploaded.length > 0) {
        setSections((prev) =>
          prev.map((sec, i) => {
            if (i !== index) return sec;
            const current = sec.images || [];
            return {
              ...sec,
              images: multiple ? [...current, ...uploaded] : [uploaded[0]],
            };
          })
        );
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeSectionImage(sectionIndex: number, imgIndex: number) {
    setSections((prev) =>
      prev.map((sec, i) =>
        i === sectionIndex
          ? { ...sec, images: (sec.images || []).filter((_, idx) => idx !== imgIndex) }
          : sec
      )
    );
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
      if (!publishAfter) {
        window.localStorage.setItem('touchclinic_draft_services', JSON.stringify(nextServices));
        setMessage('Draft saved');
        return;
      }

      const pubRes = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ services: nextServices }),
      });
      const pubData = await pubRes.json();
      if (pubRes.ok) {
        window.localStorage.removeItem('touchclinic_draft_services');
        setServices(nextServices);
        setMessage(pubData.message || 'Published');
      } else {
        setMessage(pubData.error || 'Publish failed');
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

  async function savePostsList(nextPosts: Post[], successMsg = 'Posts updated') {
    setSaving(true);
    setMessage('');
    const res = await fetch('/api/admin/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ posts: nextPosts }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setPosts(nextPosts);
      setMessage(successMsg);
    } else {
      setMessage(data.error || 'Could not save posts');
    }
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    if (!postForm.title.trim()) {
      setMessage('Please enter a post title.');
      return;
    }
    const slug =
      postForm.slug.trim() ||
      postForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    if (editingPostId) {
      const next = posts.map((p) =>
        p.id === editingPostId ? { ...postForm, slug, id: editingPostId } : p
      );
      await savePostsList(next, 'Post updated.');
    } else {
      const newPost: Post = { ...postForm, slug, id: `${slug}-${Date.now()}` };
      await savePostsList([newPost, ...posts], 'Post added.');
    }
    setEditingPostId(null);
    setPostForm({
      title: '',
      slug: '',
      category: 'Blog',
      date: new Date().toISOString().slice(0, 10),
      author: 'Touch Clinic Editorial',
      excerpt: '',
      content: '',
      image: '',
      published: true,
    });
  }

  async function handleDeletePost(id: string) {
    const next = posts.filter((p) => p.id !== id);
    await savePostsList(next, 'Post removed.');
  }

  async function saveDoctorsList(nextDoctors: Doctor[], successMsg = 'Doctors updated') {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ doctors: nextDoctors }),
      });
      const data = await res.json();
      setMessage(res.ok ? successMsg : data.error || 'Failed to save doctors');
    } finally {
      setSaving(false);
    }
  }

  async function handleDoctorSubmit() {
    if (!doctorForm.name.trim()) {
      setMessage('Please enter the doctor name.');
      return;
    }
    const id =
      editingDoctorId ||
      doctorForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const entry: Doctor = { ...doctorForm, id, name: doctorForm.name.trim() };
    const nextDoctors = editingDoctorId
      ? doctors.map((d) => (d.id === editingDoctorId ? entry : d))
      : [...doctors, entry];

    setDoctors(nextDoctors);
    await saveDoctorsList(
      nextDoctors,
      editingDoctorId ? 'Doctor updated.' : 'Doctor added.'
    );
    setEditingDoctorId(null);
    setDoctorForm({
      name: '',
      department: 'Dermatology',
      qualifications: '',
      role: '',
      bio: '',
      registrationNumber: '',
      council: '',
      image: '',
      active: true,
    });
  }

  function startEditDoctor(d: Doctor) {
    setEditingDoctorId(d.id);
    setDoctorForm({
      name: d.name,
      department: d.department,
      qualifications: d.qualifications,
      role: d.role,
      bio: d.bio,
      registrationNumber: d.registrationNumber || '',
      council: d.council || '',
      image: d.image || '',
      active: d.active,
    });
    setMessage('');
  }

  async function toggleDoctorActive(id: string) {
    const nextDoctors = doctors.map((d) =>
      d.id === id ? { ...d, active: !d.active } : d
    );
    setDoctors(nextDoctors);
    await saveDoctorsList(nextDoctors, 'Doctor status updated.');
  }

  async function deleteDoctor(id: string) {
    const nextDoctors = doctors.filter((d) => d.id !== id);
    setDoctors(nextDoctors);
    await saveDoctorsList(nextDoctors, 'Doctor removed.');
  }

  async function handleDoctorPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const url = await uploadImageFile(file);
      if (url) {
        setDoctorForm((prev) => ({ ...prev, image: url }));
        setMessage('Doctor photo uploaded.');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function saveSiteInfo() {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ site: siteForm }),
      });
      const data = await res.json();
      setMessage(res.ok ? 'Site information saved.' : data.error || 'Failed to save site info');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f1e8] flex flex-col">
      {/* Top Bar */}
      <header className="bg-deep text-white px-6 max-md:px-4 py-4 max-md:py-3 border-b border-gold/20">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-serif text-[1.4rem]">
              touch<span className="text-gold2">clinic</span>
            </span>
            <span className="text-[0.72rem] uppercase tracking-[1.5px] text-gold2/80 border-l border-white/20 pl-3 max-sm:hidden">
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
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 max-md:px-2.5 max-md:py-1.5 rounded-[4px] text-[0.82rem] max-md:text-[0.76rem] font-medium text-left whitespace-nowrap transition-colors ${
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

              <div className="bg-white border border-line p-6 max-sm:p-4 grid gap-3.5 max-w-[860px]">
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
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
                    <span className="text-[0.76rem] font-bold text-brown">
                      Content sections (drag-free reorderable)
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => addSection('text')}
                        className="text-[0.72rem] font-semibold px-2.5 py-1 border border-line bg-white text-brown hover:border-gold hover:text-gold transition-colors"
                      >
                        + Text Section
                      </button>
                      <button
                        type="button"
                        onClick={() => addSection('slider')}
                        className="text-[0.72rem] font-semibold px-2.5 py-1 border border-line bg-white text-brown hover:border-gold hover:text-gold transition-colors"
                      >
                        + Image Slider
                      </button>
                      <button
                        type="button"
                        onClick={() => addSection('image')}
                        className="text-[0.72rem] font-semibold px-2.5 py-1 border border-line bg-white text-brown hover:border-gold hover:text-gold transition-colors"
                      >
                        + Single Image
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-3">
                    {sections.map((sec, idx) => {
                      const secType = sec.type || 'text';
                      return (
                        <div key={idx} className="bg-cream border border-line p-3 grid gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[0.65rem] uppercase tracking-[1.2px] font-bold px-2 py-0.5 bg-sand text-brown border border-line">
                              {secType === 'slider'
                                ? 'Image Slider'
                                : secType === 'image'
                                  ? 'Single Image'
                                  : 'Text'}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveSection(idx, -1)}
                                title="Move up"
                                className="text-[0.75rem] px-2 py-0.5 border border-line bg-white text-brown disabled:opacity-35 hover:border-gold"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === sections.length - 1}
                                onClick={() => moveSection(idx, 1)}
                                title="Move down"
                                className="text-[0.75rem] px-2 py-0.5 border border-line bg-white text-brown disabled:opacity-35 hover:border-gold"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSection(idx)}
                                className="text-[0.72rem] text-muted hover:text-brown px-2"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <input
                            className="border border-line p-2 bg-white text-[0.82rem] font-semibold text-brown w-full"
                            placeholder={
                              secType === 'text'
                                ? 'Section heading (e.g. Who it helps)'
                                : 'Optional section heading'
                            }
                            value={sec.title}
                            onChange={(e) => updateSection(idx, 'title', e.target.value)}
                          />

                          {secType === 'text' ? (
                            <textarea
                              rows={2}
                              className="border border-line p-2 bg-white text-[0.82rem] text-ink"
                              placeholder="Section body text"
                              value={sec.body}
                              onChange={(e) => updateSection(idx, 'body', e.target.value)}
                            />
                          ) : (
                            <div className="grid gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <label className="text-[0.74rem] font-semibold px-3 py-1.5 bg-white border border-line text-brown hover:border-gold cursor-pointer">
                                  {secType === 'slider' ? 'Upload slider images' : 'Upload image'}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple={secType === 'slider'}
                                    onChange={(e) =>
                                      handleSectionImageUpload(idx, e, secType === 'slider')
                                    }
                                    className="hidden"
                                  />
                                </label>
                                <span className="text-[0.7rem] text-muted">
                                  {secType === 'slider'
                                    ? `${(sec.images || []).length} image(s) added`
                                    : (sec.images || []).length > 0
                                      ? '1 image selected'
                                      : 'No image selected'}
                                </span>
                              </div>
                              {(sec.images || []).length > 0 && (
                                <div className="flex gap-2 flex-wrap">
                                  {(sec.images || []).map((imgUrl, imgIdx) => (
                                    <div key={imgIdx} className="relative group">
                                      <img
                                        src={imgUrl}
                                        alt=""
                                        className="w-16 h-16 object-cover border border-line"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => removeSectionImage(idx, imgIdx)}
                                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-deep text-white text-[0.65rem] flex items-center justify-center"
                                        title="Remove image"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <input
                                className="border border-line p-2 bg-white text-[0.78rem] text-ink"
                                placeholder="Optional caption"
                                value={sec.caption || ''}
                                onChange={(e) => updateSection(idx, 'caption', e.target.value)}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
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

          {activeTab === 'doctors' && (
            <section className="grid grid-cols-[1fr_1.1fr] max-[1050px]:grid-cols-1 gap-6 items-start">
              <div>
                <h1 className="text-[2rem] text-brown">
                  {editingDoctorId ? 'Edit Doctor' : 'Add Doctor'}
                </h1>
                <p className="text-muted text-[0.84rem] mb-3">
                  Manage specialists shown on the Our Doctors page.
                </p>
                <div className="bg-white border border-line p-5 grid gap-3">
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Doctor Name *
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="e.g. Dr. Ligi Raju"
                      value={doctorForm.name}
                      onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                    />
                  </label>
                  <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3">
                    <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                      Department
                      <select
                        className="border border-line p-2.5 bg-white font-normal text-ink"
                        value={doctorForm.department}
                        onChange={(e) => setDoctorForm({ ...doctorForm, department: e.target.value })}
                      >
                        <option value="Dermatology">Dermatology</option>
                        <option value="Dental">Dental</option>
                        <option value="Women's Health">Women&apos;s Health</option>
                        <option value="ENT & Sleep">ENT &amp; Sleep</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                      Role / Specialty
                      <input
                        className="border border-line p-2.5 bg-white font-normal text-ink"
                        placeholder="e.g. Consultant Dermatologist"
                        value={doctorForm.role}
                        onChange={(e) => setDoctorForm({ ...doctorForm, role: e.target.value })}
                      />
                    </label>
                  </div>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Qualifications
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      placeholder="e.g. MBBS, MDS, MRCOG"
                      value={doctorForm.qualifications}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, qualifications: e.target.value })
                      }
                    />
                  </label>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Bio / Experience
                    <textarea
                      rows={3}
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      value={doctorForm.bio}
                      onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
                    />
                  </label>
                  <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3">
                    <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                      Registration No.
                      <input
                        className="border border-line p-2.5 bg-white font-normal text-ink"
                        value={doctorForm.registrationNumber || ''}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, registrationNumber: e.target.value })
                        }
                      />
                    </label>
                    <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                      Registering Council
                      <input
                        className="border border-line p-2.5 bg-white font-normal text-ink"
                        value={doctorForm.council || ''}
                        onChange={(e) => setDoctorForm({ ...doctorForm, council: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="grid gap-1.5">
                    <span className="text-[0.76rem] font-bold text-brown">
                      Doctor Photo (Max 2 MB · JPG/PNG/WebP)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploading}
                      onChange={handleDoctorPhotoUpload}
                      className="text-[0.76rem] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-sand file:text-brown file:font-semibold cursor-pointer"
                    />
                    {doctorForm.image && (
                      <img
                        src={doctorForm.image}
                        alt="Doctor preview"
                        className="w-20 h-20 object-cover border border-line mt-1"
                      />
                    )}
                  </div>
                  <label className="flex items-center gap-2 text-[0.8rem] font-bold text-brown cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doctorForm.active}
                      onChange={(e) => setDoctorForm({ ...doctorForm, active: e.target.checked })}
                      className="w-4 h-4 accent-gold"
                    />
                    Active
                  </label>
                  <div className="flex gap-2 flex-wrap mt-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDoctorSubmit}
                      className="px-[18px] py-[11px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white disabled:opacity-50"
                    >
                      {editingDoctorId ? 'Update Doctor' : 'Add Doctor'}
                    </button>
                    {editingDoctorId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDoctorId(null);
                          setDoctorForm({
                            name: '',
                            department: 'Dermatology',
                            qualifications: '',
                            role: '',
                            bio: '',
                            registrationNumber: '',
                            council: '',
                            image: '',
                            active: true,
                          });
                        }}
                        className="px-[16px] py-[11px] rounded-[4px] text-[0.8rem] font-semibold bg-sand text-brown"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  {message && <p className="text-[0.82rem] text-brown font-medium">{message}</p>}
                </div>
              </div>

              <div>
                <h2 className="text-[1.8rem] text-brown mb-3">Doctors ({doctors.length})</h2>
                <div className="bg-white border border-line overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-cream">
                        <th className="p-3 border-b border-line text-left text-[0.76rem] text-brown">
                          Doctor
                        </th>
                        <th className="p-3 border-b border-line text-left text-[0.76rem] text-brown">
                          Department
                        </th>
                        <th className="p-3 border-b border-line text-left text-[0.76rem] text-brown">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {doctors.map((d) => (
                        <tr key={d.id} className="hover:bg-cream/50">
                          <td className="p-3 border-b border-line text-[0.8rem]">
                            <div className="font-semibold text-brown">{d.name}</div>
                            <div className="text-[0.72rem] text-muted">{d.qualifications}</div>
                          </td>
                          <td className="p-3 border-b border-line text-[0.78rem] text-muted">
                            {d.department}
                          </td>
                          <td className="p-3 border-b border-line text-[0.74rem]">
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => toggleDoctorActive(d.id)}
                                className={`px-2 py-0.5 rounded font-semibold ${
                                  d.active ? 'bg-sand text-brown' : 'bg-gray-100 text-muted'
                                }`}
                              >
                                {d.active ? 'Active' : 'Inactive'}
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditDoctor(d)}
                                className="text-gold font-semibold hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteDoctor(d.id)}
                                className="text-muted hover:text-brown"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'home' && (
            <section className="max-w-[760px]">
              <h1 className="text-[2.2rem] text-brown">Home Page Content</h1>
              <p className="text-muted text-[0.86rem] mb-4">
                Update clinic branding, tagline, and header hours.
              </p>
              <div className="bg-white border border-line p-6 grid gap-3.5">
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Business Name
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.businessName}
                    onChange={(e) => setSiteForm({ ...siteForm, businessName: e.target.value })}
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Tagline
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.tagline}
                    onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Location Strip
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.location}
                    onChange={(e) => setSiteForm({ ...siteForm, location: e.target.value })}
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Clinic Hours
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.hours}
                    onChange={(e) => setSiteForm({ ...siteForm, hours: e.target.value })}
                  />
                </label>
                <div className="mt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveSiteInfo}
                    className="px-[20px] py-[12px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white disabled:opacity-50"
                  >
                    Save Home Content
                  </button>
                </div>
                {message && <p className="text-[0.82rem] text-brown font-medium">{message}</p>}
              </div>
            </section>
          )}

          {activeTab === 'posts' && (
            <div className="grid gap-6">
              <div className="bg-white border border-line p-6 rounded-[4px]">
                <h2 className="text-[1.4rem] text-brown mb-4">
                  {editingPostId ? 'Edit News / Blog Post' : 'Add News / Blog Post'}
                </h2>
                <form onSubmit={handleSavePost} className="grid gap-4">
                  <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
                    <div>
                      <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                        Title *
                      </label>
                      <input
                        className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                        value={postForm.title}
                        onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                        placeholder="e.g. Understanding PCOS-Related Skin Changes"
                      />
                    </div>
                    <div>
                      <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                        URL Slug (optional)
                      </label>
                      <input
                        className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                        value={postForm.slug}
                        onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                        placeholder="auto-generated-from-title"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 max-md:grid-cols-1 gap-4">
                    <div>
                      <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                        Category
                      </label>
                      <select
                        className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px] bg-white"
                        value={postForm.category}
                        onChange={(e) =>
                          setPostForm({
                            ...postForm,
                            category: e.target.value as 'News' | 'Blog',
                          })
                        }
                      >
                        <option value="Blog">Blog</option>
                        <option value="News">News</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                        value={postForm.date}
                        onChange={(e) => setPostForm({ ...postForm, date: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                        Author
                      </label>
                      <input
                        className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                        value={postForm.author}
                        onChange={(e) => setPostForm({ ...postForm, author: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                      Image URL (optional)
                    </label>
                    <input
                      className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                      value={postForm.image || ''}
                      onChange={(e) => setPostForm({ ...postForm, image: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                      Short Excerpt
                    </label>
                    <textarea
                      rows={2}
                      className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                      value={postForm.excerpt}
                      onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })}
                      placeholder="Brief summary shown on the News & Blog listing page..."
                    />
                  </div>

                  <div>
                    <label className="block text-[0.75rem] font-semibold text-brown mb-1">
                      Article Content (separate paragraphs with a blank line)
                    </label>
                    <textarea
                      rows={6}
                      className="w-full border border-line px-3 py-2 text-[0.85rem] rounded-[4px]"
                      value={postForm.content}
                      onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <label className="flex items-center gap-2 text-[0.84rem] text-brown">
                      <input
                        type="checkbox"
                        checked={postForm.published}
                        onChange={(e) =>
                          setPostForm({ ...postForm, published: e.target.checked })
                        }
                      />
                      Published (visible on website)
                    </label>
                    <div className="flex gap-2">
                      {editingPostId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(null);
                            setPostForm({
                              title: '',
                              slug: '',
                              category: 'Blog',
                              date: new Date().toISOString().slice(0, 10),
                              author: 'Touch Clinic Editorial',
                              excerpt: '',
                              content: '',
                              image: '',
                              published: true,
                            });
                          }}
                          className="px-4 py-2 border border-line text-[0.8rem] rounded-[4px]"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 bg-gold text-white text-[0.8rem] font-semibold rounded-[4px] hover:bg-brown transition-colors"
                      >
                        {editingPostId ? 'Update Post' : 'Save Post'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              <div className="bg-white border border-line p-6 rounded-[4px]">
                <h3 className="text-[1.2rem] text-brown mb-4">
                  All News &amp; Blog Posts ({posts.length})
                </h3>
                <div className="grid gap-3">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="border border-line p-4 flex items-center justify-between gap-4 max-md:flex-col max-md:items-start"
                    >
                      <div>
                        <div className="text-[0.7rem] uppercase tracking-[1.2px] font-bold text-gold">
                          {post.category} · {post.date} ·{' '}
                          {post.published ? 'Published' : 'Draft'}
                        </div>
                        <div className="font-semibold text-brown text-[0.95rem]">
                          {post.title}
                        </div>
                        <div className="text-[0.8rem] text-muted">{post.excerpt}</div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(post.id);
                            setPostForm({
                              title: post.title,
                              slug: post.slug,
                              category: post.category,
                              date: post.date,
                              author: post.author,
                              excerpt: post.excerpt,
                              content: post.content,
                              image: post.image || '',
                              published: post.published,
                            });
                          }}
                          className="px-3 py-1.5 border border-line text-[0.76rem] rounded-[4px] hover:bg-sand"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          className="px-3 py-1.5 border border-red-200 text-red-700 text-[0.76rem] rounded-[4px] hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'site-info' && (
            <section className="max-w-[760px]">
              <h1 className="text-[2.2rem] text-brown">Site Info &amp; Notices</h1>
              <p className="text-muted text-[0.86rem] mb-4">
                Update contact numbers, address, registration, and standard compliance notices.
              </p>
              <div className="bg-white border border-line p-6 grid gap-3.5">
                <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-3">
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Primary Phone
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      value={siteForm.phone}
                      onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })}
                    />
                  </label>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    Secondary Phone
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      value={siteForm.phone2}
                      onChange={(e) => setSiteForm({ ...siteForm, phone2: e.target.value })}
                    />
                  </label>
                  <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                    WhatsApp Number
                    <input
                      className="border border-line p-2.5 bg-white font-normal text-ink"
                      value={siteForm.whatsapp}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsapp: e.target.value })}
                    />
                  </label>
                </div>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Clinic Address
                  <textarea
                    rows={2}
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.address}
                    onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Clinical Establishment Registration No.
                  <input
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.registration}
                    onChange={(e) => setSiteForm({ ...siteForm, registration: e.target.value })}
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Standard Treatment Notice
                  <textarea
                    rows={3}
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.treatmentNotice}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, treatmentNotice: e.target.value })
                    }
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Footer Notice
                  <textarea
                    rows={2}
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.footerNotice}
                    onChange={(e) => setSiteForm({ ...siteForm, footerNotice: e.target.value })}
                  />
                </label>
                <label className="text-[0.76rem] font-bold text-brown grid gap-1">
                  Form Consent Line
                  <textarea
                    rows={2}
                    className="border border-line p-2.5 bg-white font-normal text-ink"
                    value={siteForm.consent}
                    onChange={(e) => setSiteForm({ ...siteForm, consent: e.target.value })}
                  />
                </label>
                <div className="mt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveSiteInfo}
                    className="px-[20px] py-[12px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white disabled:opacity-50"
                  >
                    Save Site Info
                  </button>
                </div>
                {message && <p className="text-[0.82rem] text-brown font-medium">{message}</p>}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

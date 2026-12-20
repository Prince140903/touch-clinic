'use client';

import { useState } from 'react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    if (r.ok) location.href = '/admin';
    else setError((await r.json()).error || 'Unable to sign in');
  }

  return (
    <main className="min-h-screen bg-[#f6f1e8] grid place-items-center p-6">
      <form
        className="bg-white border border-line p-6 max-w-[760px] w-full grid gap-3"
        onSubmit={submit}
      >
        <h1>Admin sign in</h1>
        <p className="text-muted text-[0.82rem]">The Touch Clinic content management</p>
        <label className="text-[0.76rem] font-bold text-brown grid gap-1">
          Email
          <input
            type="email"
            required
            className="border border-line p-2.5 bg-white font-normal text-ink"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="text-[0.76rem] font-bold text-brown grid gap-1">
          Password
          <input
            type="password"
            required
            className="border border-line p-2.5 bg-white font-normal text-ink"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button
          className="inline-flex items-center justify-center gap-2 px-[18px] py-[13px] rounded-[4px] text-[0.8rem] font-semibold bg-gold text-white"
          type="submit"
        >
          Sign in
        </button>
        {error && <p className="text-[#9b2b2b]">{error}</p>}
      </form>
    </main>
  );
}

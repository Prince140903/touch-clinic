import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import { verifyAdminToken } from '../../../../lib/auth';

export async function POST(req: Request) {
  if (!verifyAdminToken(cookies().get('admin_session')?.value)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const filePath = path.join(process.cwd(), 'data/site.json');
  const current = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const updated = { ...current, ...(body.site || {}) };
  fs.writeFileSync(filePath, JSON.stringify(updated, null, 2));
  return NextResponse.json({ ok: true, message: 'Site info updated' });
}

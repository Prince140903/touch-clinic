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
  fs.writeFileSync(
    path.join(process.cwd(), 'data/doctors.json'),
    JSON.stringify({ doctors: body.doctors || [] }, null, 2)
  );
  return NextResponse.json({ ok: true, message: 'Doctors saved' });
}

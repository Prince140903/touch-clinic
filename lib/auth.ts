import crypto from 'crypto';

const secret=process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_KEY||'development-only-secret';

export function createAdminToken(email:string){
  const payload=Buffer.from(JSON.stringify({email,exp:Date.now()+8*60*60*1000})).toString('base64url');
  const signature=crypto.createHmac('sha256',secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifyAdminToken(token?:string){
  if(!token) return false;
  const [payload,signature]=token.split('.');
  if(!payload||!signature) return false;
  const expected=crypto.createHmac('sha256',secret).update(payload).digest('base64url');
  if(!crypto.timingSafeEqual(Buffer.from(signature),Buffer.from(expected))) return false;
  try{const data=JSON.parse(Buffer.from(payload,'base64url').toString());return Boolean(data.email&&data.exp>Date.now())}catch{return false}
}

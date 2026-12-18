import {NextResponse} from 'next/server';
import {createAdminToken} from '../../../../lib/auth';

export async function POST(req:Request){
  const {email,password}=await req.json();
  if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD||email!==process.env.ADMIN_EMAIL||password!==process.env.ADMIN_PASSWORD){
    return NextResponse.json({error:'Invalid administrator credentials'},{status:401});
  }
  const response=NextResponse.json({ok:true});
  response.cookies.set('admin_session',createAdminToken(email),{httpOnly:true,secure:true,sameSite:'none',path:'/',maxAge:8*60*60});
  return response;
}

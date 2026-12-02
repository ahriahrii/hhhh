const crypto = require('node:crypto');
const digest = v => crypto.createHash('sha256').update(v).digest();
module.exports = async (req,res) => {
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 const pw=process.env.ADMIN_PASSWORD, url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SECRET_KEY;
 if(!pw||pw.length<16||!url||!key) return res.status(503).json({error:'서버 설정을 확인하세요.'});
 let body=req.body; try{if(typeof body==='string')body=JSON.parse(body)}catch{return res.status(400).end()}
 if(typeof body?.password!=='string'||body.password.length>1024||!crypto.timingSafeEqual(digest(body.password),digest(pw)))return res.status(401).json({error:'인증 실패'});
 try{
 const headers={apikey:key,Prefer:'count=exact',Range:'0-0'};if(!key.startsWith('sb_secret_'))headers.Authorization=`Bearer ${key}`;
 const endpoint=new URL('/rest/v1/gift_survey_v2',url);endpoint.searchParams.set('select','id');
 const now=new Date(Date.now()+9*3600000);const today=now.toISOString().slice(0,10)+'T00:00:00+09:00';
 async function count(since){const u=new URL(endpoint);if(since)u.searchParams.set('created_at','gte.'+since);const r=await fetch(u,{method:'HEAD',headers,signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();const n=Number(r.headers.get('content-range')?.split('/').pop());if(!Number.isSafeInteger(n))throw Error();return n;}
 const [total,daily]=await Promise.all([count(),count(today)]);return res.json({total,daily});
 }catch{return res.status(502).json({error:'DB 조회 실패'})}
};

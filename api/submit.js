const fields = ["좋아하는 영어", "좋아하는 영어두번째", "닉네임", "사랑합니다", "좋아하는캐릭터", "좋아하는숫자", "천사숫자", "쓰는곳", "휴대폰번호"];
module.exports = async (req,res) => {
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 if(!req.headers['content-type']?.startsWith('application/json')) return res.status(415).json({error:'JSON required'});
 let body=req.body; try{if(typeof body==='string')body=JSON.parse(body)}catch{return res.status(400).json({error:'Invalid JSON'})}
 if(!body||typeof body!=='object'||Object.keys(body).some(k=>!fields.includes(k)&&k!=='consent'))return res.status(400).json({error:'Invalid fields'});
 if(body.consent!==true)return res.status(400).json({error:'Consent required'});
 const row={}; for(const k of fields){if(typeof body[k]!=='string'||body[k].length>200)return res.status(400).json({error:'Invalid answer'});row[k]=body[k].trim()}
 if(!['좋아하는 영어','좋아하는 영어두번째','닉네임','좋아하는숫자','천사숫자'].every(k=>row[k])||!/^\d+$/.test(row['천사숫자'])||(row['휴대폰번호']&&!/^010\d{8}$/.test(row['휴대폰번호'])))return res.status(400).json({error:'Invalid answer'});
 row.guardian_consent=true;
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)return res.status(503).json({error:'Not configured'});
 try{const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'};if(!key.startsWith('sb_secret_'))headers.Authorization=`Bearer ${key}`;const r=await fetch(`${url.replace(/\/$/,'')}/rest/v1/gift_survey_v2`,{method:'POST',headers,body:JSON.stringify(row),signal:AbortSignal.timeout(10000)});if(!r.ok)return res.status(502).json({error:'Storage unavailable'});return res.status(201).json({ok:true})}catch{return res.status(502).json({error:'Storage unavailable'})}
};

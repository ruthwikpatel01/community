// ASSET_TABLE is replaced by the deterministic build.
const assets = __ASSET_TABLE__;
const allowedKey=k=>/^(listings|enquiries|requests|accounts|community|language|profile(?:-[a-zA-Z0-9-]{1,100})?)$/.test(k);
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {async fetch(request,env){
 const {pathname,origin}=new URL(request.url);
 if(pathname==='/api/state'){
  const visitor=request.headers.get('oai-authenticated-user-id');
  if(!visitor)return json({error:'Signed-in visitor required'},401);
  if(!env.DB)return json({error:'Storage unavailable'},503);
  try{
   if(request.method==='GET'){const {results}=await env.DB.prepare('SELECT item_key, payload FROM visitor_state WHERE visitor_id = ?').bind(visitor).all();const state={};for(const row of results)if(allowedKey(row.item_key))state[row.item_key]=JSON.parse(row.payload);return json({state});}
   if(request.method!=='PUT')return json({error:'Method not allowed'},405);
   if(request.headers.get('origin')!==origin)return json({error:'Cross-origin requests are not permitted'},403);
   const raw=await request.text();if(raw.length>1800000)return json({error:'State is too large'},413);
   const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid body'},400);
   const entries=Object.entries(body);if(entries.length>50||entries.some(([k])=>!allowedKey(k)))return json({error:'Invalid data keys'},400);
   if(entries.length)await env.DB.batch(entries.map(([k,v])=>env.DB.prepare('INSERT INTO visitor_state(visitor_id,item_key,payload) VALUES (?,?,?) ON CONFLICT(visitor_id,item_key) DO UPDATE SET payload=excluded.payload,updated_at=CURRENT_TIMESTAMP').bind(visitor,k,JSON.stringify(v))));
   return json({saved:true});
  }catch(e){console.error('Cloud data error',e?.message);return json({error:'Storage request failed'},500)}
 }
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 const versioned=/^\/release-[a-f0-9]{12}\//.test(pathname);
 const path=pathname==='/'?'/index.html':pathname.replace(/^\/release-[a-f0-9]{12}\//,'/');
 const asset=assets[path];if(!asset)return new Response('Not found',{status:404});
 const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
 return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':asset.type,'Cache-Control':versioned&&path.startsWith('/assets/')?'public,max-age=86400,immutable':'no-store','X-Content-Type-Options':'nosniff'}});
}};

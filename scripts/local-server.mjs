// Local development adapter for the same worker used by the hosted Site.
// Runs on loopback only. A local SQLite file replaces the hosted D1 binding.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import worker from '../dist/server/index.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=Number(process.env.PORT||3000);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be a valid port number.');
const host='127.0.0.1',origin='http://'+host+':'+port;
const dataDir=path.join(root,'data');
fs.mkdirSync(dataDir,{recursive:true});
const db=new DatabaseSync(path.join(dataDir,'farmconnect.sqlite'));
for(const file of fs.readdirSync(path.join(root,'drizzle')).filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync(path.join(root,'drizzle',file),'utf8'));
const DB={
 prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {async all(){return {results:stmt.all(...args)}},run(){return stmt.run(...args)}}}}},
 async batch(stmts){db.exec('BEGIN');try{const out=stmts.map(s=>s.run());db.exec('COMMIT');return out}catch(err){db.exec('ROLLBACK');throw err}}
};
const server=http.createServer(async(req,res)=>{
 try {
  const method=req.method||'GET';
  const allowedHosts=new Set([host+':'+port,'localhost:'+port]);
  if(!allowedHosts.has(req.headers.host)){res.writeHead(403);res.end('Local host only');return;}
  const url=new URL(req.url||'/', 'http://'+req.headers.host);
  const headers=new Headers();for(const [name,value] of Object.entries(req.headers)){if(value!==undefined)headers.set(name,Array.isArray(value)?value.join(', '):String(value))}
  // Always overwrite any incoming identity with a fixed local demo identity.
  headers.set('oai-authenticated-user-id','local-farmconnect-demo');
  let body;
  if(!['GET','HEAD'].includes(method)){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>2000000){res.writeHead(413);res.end('Request too large');return;}chunks.push(chunk)}body=Buffer.concat(chunks)}
  const response=await worker.fetch(new Request(url,{method,headers,body}),{DB});
  const responseHeaders=Object.fromEntries(response.headers.entries());res.writeHead(response.status,responseHeaders);
  res.end(method==='HEAD'?undefined:Buffer.from(await response.arrayBuffer()));
 }catch(error){console.error(error.message);if(!res.headersSent)res.writeHead(500,{'Content-Type':'text/plain'});res.end('Local server error')}
});
server.listen(port,host,()=>console.log('\nFarmConnect is running at '+origin+'\nOpen the address in Chrome or Safari. Press Control+C to stop.\n'));
const close=()=>server.close(()=>{db.close();process.exit(0)});process.on('SIGINT',close);process.on('SIGTERM',close);

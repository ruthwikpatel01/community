// Node-only equivalent of the hosted build, so no Python is needed locally.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(root);
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)])}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const files=walk('web').filter(f=>types[path.extname(f)]).sort();
const hash=createHash('sha256');
for(const file of files){hash.update(file.replaceAll('\\','/'));hash.update(readFileSync(file))}
const revision=hash.digest('hex').slice(0,12),assets={};
for(const file of files){let ext=path.extname(file),data=readFileSync(file);if(['.html','.js','.css'].includes(ext))data=Buffer.from(data.toString('utf8').replaceAll('__FC_ASSET_REVISION__',revision));assets['/'+path.relative('web',file).replaceAll('\\','/')]={type:types[ext],data:data.toString('base64')}}
rmSync('dist',{recursive:true,force:true});rmSync('public',{recursive:true,force:true});mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
const publicRoot=path.resolve('public'),releaseRoot=path.join(publicRoot,'release-'+revision);
for(const file of files){const ext=path.extname(file),relative=path.relative('web',file);let data=readFileSync(file);if(['.html','.js','.css'].includes(ext))data=Buffer.from(data.toString('utf8').replaceAll('__FC_ASSET_REVISION__',revision));const target=path.join(releaseRoot,relative);mkdirSync(path.dirname(target),{recursive:true});writeFileSync(target,data);if(relative==='index.html')writeFileSync(path.join(publicRoot,'index.html'),data);if(relative.startsWith('assets'+path.sep)){const unversioned=path.join(publicRoot,relative);mkdirSync(path.dirname(unversioned),{recursive:true});writeFileSync(unversioned,data)}}
writeFileSync('dist/server/index.js',readFileSync('worker/index.js','utf8').replace('__ASSET_TABLE__',JSON.stringify(assets)));
cpSync('.openai/hosting.json','dist/.openai/hosting.json');cpSync('drizzle','dist/drizzle',{recursive:true});
console.log('FarmConnect built. Asset revision:',revision);

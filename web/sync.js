// Owner-scoped cloud persistence. Site dispatch supplies authenticated visitor identity.
const cloudKeys=['listings','enquiries','requests','accounts','community','profile','language'];
const cloudPrefix='farmconnect-v1-';
let cloudReady=false,cloudPending=new Map(),cloudChain=Promise.resolve(),syncTimer;
function syncStatus(text){let el=document.querySelector('#syncStatus');if(el)el.textContent=text}
function allowedSync(k){return cloudKeys.includes(k)||k.startsWith('profile-')}
function queueCloudSync(k,v){if(!allowedSync(k))return;cloudPending.set(k,v);if(cloudReady){clearTimeout(syncTimer);syncTimer=setTimeout(flushCloud,500)}}
async function flushCloud(){if(!cloudReady||!cloudPending.size)return;let batch=Object.fromEntries(cloudPending);cloudPending.clear();cloudChain=cloudChain.then(async()=>{try{syncStatus('Saving to cloud…');let r=await fetch('/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(batch)});if(!r.ok)throw Error();syncStatus('Saved to cloud')}catch{for(let [k,v] of Object.entries(batch))if(!cloudPending.has(k))cloudPending.set(k,v);syncStatus('Cloud save unavailable · local copy retained')}});await cloudChain}
(async()=>{let footer=document.querySelector('footer');footer.insertAdjacentHTML('beforeend','<span id="syncStatus" role="status">Connecting to cloud…</span>');try{let r=await fetch('/api/state',{cache:'no-store'});if(!r.ok)throw Error();let {state}=await r.json(),changed=false;
for(let [k,v] of Object.entries(state)){if(!allowedSync(k)||cloudPending.has(k))continue;let str=JSON.stringify(v);if(localStorage.getItem(cloudPrefix+k)!==str){localStorage.setItem(cloudPrefix+k,str);changed=true}}
cloudReady=true;for(let i=0;i<localStorage.length;i++){let key=localStorage.key(i);if(!key?.startsWith(cloudPrefix))continue;let k=key.slice(cloudPrefix.length);if(allowedSync(k)&&!(k in state)&&!cloudPending.has(k)){try{cloudPending.set(k,JSON.parse(localStorage.getItem(key)))}catch{}}}
if(cloudPending.size)await flushCloud();if(changed){location.reload();return}syncStatus('Cloud storage connected')}catch{syncStatus('Local demo storage · cloud unavailable')}})();

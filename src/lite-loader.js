const manifest = MANIFEST;
const hashed={};
const packs=new Map(), totals={}, received={}, groups={}, waiting=[], decoding=[];
const gate=(queue,max)=>{let active=0;return task=>new Promise((ok,bad)=>{
  function run(){active++;Promise.resolve().then(task).then(ok,bad).finally(()=>{active--;if(queue.length)queue.shift()()})}
  if(active<max)run();else queue.push(run);
})};
const network=gate(waiting,5), decode=gate(decoding,2);
for(const [src,[w,h,id,offset,n,hash]] of Object.entries(manifest)){
 hashed[id]=hash;totals[id]=Math.max(totals[id]||0,offset+n);
 groups[src.split('/').pop().split('.')[0]]=id.split('-')[0];
}
const panel=document.getElementById('loading'),msg=document.getElementById('msg'),bar=document.getElementById('amount'),again=document.getElementById('again');
const tasks=new Map(), faults=new Map(), demoCrow=new URLSearchParams(location.search).has('qua');
async function getPack(id){
 if(window.gameData){
  const saved=window.gameData[hashed[id]];
  if(saved instanceof Blob)return saved;
  const binary=atob(saved),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  received[id]=bytes.length;return window.gameData[hashed[id]]=new Blob([bytes]);
 }
 for(let attempt=0;;attempt++){
  const controller=new AbortController();
  let timer;
  function reset(){clearTimeout(timer);timer=setTimeout(()=>controller.abort(),18000)}
  reset(); received[id]=0;
  try {
   const r=await fetch('packs/'+hashed[id]+'.bin',{signal:controller.signal,cache:attempt?'reload':'default'});
   if(!r.ok)throw Error('HTTP '+r.status);
   let blob;
   if(r.body && r.body.getReader){
    const reader=r.body.getReader(), chunks=[];
    while(true){const step=await reader.read();if(step.done)break;
     reset();chunks.push(step.value);received[id]+=step.value.byteLength}
    blob=new Blob(chunks);
   }else blob=await r.blob();
   if(blob.size!==totals[id])throw Error('Thiếu dữ liệu');
   received[id]=blob.size;return blob;
  } catch(err) {
   if(attempt>=2)throw Error('Mạng bị gián đoạn. Bạn có thể tải tiếp từ gói còn thiếu.');
   await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
  } finally{clearTimeout(timer)}
 }
}
// Pin the bridge guard and Nam's frequently changing poses on Chromium.
 // Otherwise a change of animation can force synchronous decoding of 35–45 MiB.
const desktop58=/Chrome|Chromium|Edg/.test(navigator.userAgent)&&!/Android|iPhone|iPad/.test(navigator.userAgent)&&
 (navigator.deviceMemory||4)>=4&&typeof createImageBitmap==='function';
const vivid58=new Set(['hero','quang','namair','namstride','nam55','nampain','qguard48','qcombo','quang55','carry']);
async function loadImg(src){
 const [w,h,id,offset,n]=manifest[src];
 if(!packs.has(id))packs.set(id,network(()=>getPack(id)).catch(e=>{packs.delete(id);throw e}));
 const blob=await packs.get(id);
 const nm=src.split('/').pop().split('.')[0];
 if(desktop58&&(vivid58.has(nm)||nm.startsWith('giant63p')||nm==='bigbi'||nm==='chu')){
  const img=await decode(async()=>{
   try{
     const b=await createImageBitmap(blob.slice(offset,offset+n,'image/webp'));
     if(b.width===w&&b.height===h)return b;
     b.close()
   }catch{}
   return null
  });
  if(img){ready56.add(img);return img}
 }
 if(tones54[nm]&&!["duel44","strike52","nlink50"].includes(nm)){
  const page=Number(src.match(/\.a(\d+)\./)?.[1]||0),part=blob.slice(offset,offset+n,'image/webp');
  if(nm==='troop55')troopSource56={blob:part,w,h};
  const img=await page56(nm,page,part,w,h);
  if(img){ready56.add(img);return img}
 }
 return decode(()=>imageAsset58(blob.slice(offset,offset+n,'image/webp'),w,h,src));
}
// Loading a WebP may finish before the first frame has been decoded.
// Limit advance decoding to the next playable set, under the existing two-job
// gate. Keep the original image as a fallback if WebKit declines decode().
const safari60=/iPhone|iPad|iPod/.test(navigator.userAgent)||/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent);
const priority60=new Set(['carry','namstride','hero','nam55','quang','quang55','qguard48']);
async function imageAsset58(data,w,h,name){
 const url=URL.createObjectURL(data),img=new Image();
 try{
  img.decoding='async';
  await new Promise((ok,bad)=>{img.onload=ok;img.onerror=()=>bad(Error('Không đọc được ảnh '+name));img.src=url});
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Ảnh trống '+name);
  if(img.naturalWidth!==w||img.naturalHeight!==h){img.rx=img.naturalWidth/w;img.ry=img.naturalHeight/h}
  img.width=w;img.height=h;
  if(safari60 && img.decode && (name.startsWith('assets/giant63p')||priority60.has(name.split('/').pop().split('.')[0]))){
    try{await img.decode()}catch{}
  }
  return img;
 }finally{img.onload=img.onerror=null;URL.revokeObjectURL(url)}
}
function paint(g,img,a,b,c,d,e,f,u,v){
 if(e!==undefined){
  if(img.rx){a*=img.rx;c*=img.rx;b*=img.ry;d*=img.ry}
  g.drawImage(img,a,b,c,d,e,f,u,v);
 }else if(c!==undefined)g.drawImage(img,a,b,c,d);
 else if(img.rx)g.drawImage(img,a,b,img.width,img.height);
 else g.drawImage(img,a,b);
}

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
 const nm=src.split('/').pop().split('.')[0],page=Number(src.match(/\.a(\d+)\./)?.[1]||0),part=blob.slice(offset,offset+n,'image/webp');
 const cells=room99>0&&cells99(nm,page,w,h);
 if(cells){
  const img=await decode(()=>imageAsset58(part,w,h,src,true));
  if(!img.rx){stock99({blob:part,w,h,cells,img,nm,page,group:id.split('-')[0]});return img}
 }
 if(desktop58&&(vivid58.has(nm)||nm.startsWith('giant63p')||nm==='bigbi'||nm==='chu')){
  const img=await decode(async()=>{
   try{
     const b=await createImageBitmap(part);
     if(b.width===w&&b.height===h)return b;
     b.close()
   }catch{}
   return null
  });
  if(img){ready56.add(img);return img}
 }
 if(tones54[nm]&&!["duel44","strike52","nlink50"].includes(nm)){
  const img=await page56(nm,page,part,w,h);
  if(img){ready56.add(img);return img}
 }
 const img=await decode(()=>imageAsset58(part,w,h,src));
 img.part99=part;
 return img
}
// Loading a WebP may finish before the first frame has been decoded.
// Limit advance decoding to the next playable set, under the existing two-job
// gate. Keep the original image as a fallback if WebKit declines decode().
const safari60=/iPhone|iPad|iPod/.test(navigator.userAgent)||/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent);
const priority60=new Set(['carry','namstride','hero','nam55','quang','quang55','qguard48']);
async function imageAsset58(data,w,h,name,lazy){
 const url=URL.createObjectURL(data),img=new Image();
 try{
  img.decoding='async';
  await new Promise((ok,bad)=>{img.onload=ok;img.onerror=()=>bad(Error('Không đọc được ảnh '+name));img.src=url});
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Ảnh trống '+name);
  if(img.naturalWidth!==w||img.naturalHeight!==h){img.rx=img.naturalWidth/w;img.ry=img.naturalHeight/h}
  img.width=w;img.height=h;
  if(safari60 && !lazy && img.decode && (name.startsWith('assets/giant63p')||priority60.has(name.split('/').pop().split('.')[0]))){
    try{await img.decode()}catch{}
  }
  return img;
 }finally{img.onload=img.onerror=null;URL.revokeObjectURL(url)}
}
/* ---- Kho ô hình 99 ----
 Trình duyệt chỉ giải nén một tấm ảnh lớn đúng lúc vẽ nó lần đầu (khựng 50–250 ms giữa trận), rồi tự vứt phần đã
 giải nén khi thiếu chỗ và lại khựng lần sau. Kho này giải nén trước trong luồng phụ, cắt tấm ảnh thành từng ô hình,
 chỉ giữ các điểm có màu (đúng từng điểm ảnh gốc, bỏ phần trong suốt). Lúc vẽ, ô cần dùng được trải ra một canvas nhỏ
 và dùng lại. Tấm chưa kịp vào kho vẫn vẽ được theo cách cũ. ?kho=0 tắt kho để so sánh, ?kho=300 đặt cỡ kho (MB). */
const room99=(()=>{   // số byte điểm ảnh được giữ; iPhone không cho biết RAM nên chia theo cỡ màn hình
 const own=new URLSearchParams(location.search).get('kho'),gb=navigator.deviceMemory;
 if(own!==null)return +own*1e6;
 if(gb)return (gb>=8?1200:gb>=4?640:gb>=2?320:180)*1e6;
 if(!mobileWK60)return (/Android/.test(navigator.userAgent)?440:1200)*1e6;
 const a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height);
 return (b<800?240:a>=390?600:440)*1e6
})();
const kho99={used:0,held:0,miss:0,asked:[],wait:[],late:new Set(),all:new Set(),crew:[],lone:null,
 solo:typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||typeof createImageBitmap!=='function'};
let time99=0;   // giờ của khung hình đang vẽ
// Thứ tự nạp: tấm nào thường được dùng sớm nhất, đo từ 161 ván máy chơi trên sáu màn. Số sau dấu hai chấm (hệ 16) đánh dấu
// theo màn: bit 0–5 = màn 1–6 cần tấm đó ngay trong 4 giây đầu (chờ ở bảng tải), bit 6–11 = hay cần trong 13 giây đầu (làm kế tiếp).
const order99=new Map('namair:3f quang.0:2 cokhom:4 leaves:4 cnAkeo:8 cnBkeo:8 cnrope:8 crocraft:8 krtied:8 rivfront:108 bi66p1:30 room66:30 run70:10 bigbi.3:20 chu.0:420 cnCkeo.0:8 fxwsmall3:108 namwf:c fxwsmall4:108 fxgwind:20 fxfoamS2:108 fxwsmall2:108 fxfoamS1:c carry:3f cnCkeo.1:8 fxwsmall:c nam15:3f fxwmid3:c fxwmid1:c fxwwake:108 fxfoamV2:c namstride:3f fxfoamV3:c fxwmid2:c fxdsmall2:37 krink:8 fxdsmall3:37 fxwfall2:108 fxwmid5:c fxraftlap:c fxwmid4:c namstop:c bigbi.2:20 krnoj:8 fxfoamV1:c namriver:c bigbi.0:20 hero.0:3f fxfoamN3:108 krnol:8 pcharge:3f fxfoamN2:8 nam55:3f blooddrop:b52 fxfoamM1:c fxfoamN1:108 namcuts:c hero.1:3f quang.1:2 fxfoamN4:108 bi66p0:20 namgo:c fxblood:b52 namspray:c stage81:30 giant63p3:20 quang.2:2 bloodsplat:852 fxblood2:b52 cnAcut:8 cnBcut:8 cnCcut:8 swim:c low52:3f fxwring2:c cling:108 fxwbig4:c fxgdust:20 fxwfall:108 krfree:8 chu62p4:10 fxfoamM2:c hall67:20 cnAlan:8 cnClan:8 roar89:200 fxwfall3:108 stride72:20 cnBlan:200 giant63p6:20 fxwbig3:108 fxfoamM3:c fxwbig:108 giant63p1:800 fxwjump3:108 fxwbig2:108 fxwjump:108 namwj:c namrear:480 fxwjump2:108 krleap:200 chu62p2:10 qguard48:2 fxwstroke:108 giant63p0:800 ncrouch:3f qclash48:12 fxdmid1:e0 fxwspray2:200 qcombo:2 fxfoamT2:108 namfall:c00 surge92:200 fxfoamT1:108 krnoi:200 krswim:200 krnok:200 fxstompw2 noiq:2 fxstompw3:200 chu.1:800 fxstompw quang55:80 krbite:200 tail77 fxdmid2:c0 guard94.0:800 krstop:200 namprone:800 krgo:200 krtread:200 qfx46:2 back48:c00 krturn:200 bigbi.1:800 fxseal quang.3:2 bi krbite2:200 chu62p3:400 proll.0:3f proll.1:3f noit:3f fxstrike:37 chu62p0:10 fxsmash:37 prone48:800 nampain:90 giant63p2 chu62p1:10 gwalk:4 guard94.1 ward89:108 fxwstrike:4 namwj2:108 wndeath4 wndeath3 namslip wndeath2 krhurt:200 rush94 chu62p6:400 fxdbig1 bi57 krbite3:200 fxland:37 qfall fxjump:37 fxjump2:37 fxjump3:37 black52:40 wninja:100 troop55 nngo:100 ninja.0:40 nnstop:100 ankle88 blackmoves:40 nnturn fxstomp fxdbig2 noir ninja.1 ninja.2 namwhit soc:4 qpush rear85 prturn:3f front94 pivot97 ride68 cast101 swat94 noin qturn:80 krnon leg85 krdive.0 qua:2 giant63p4 catch96 counter93 giant63p5 longqua:80 drink80 cqua duel44 qhit69 krdeath fxbloodwater thit69 jaw78 guard74 krdive.1 pin76 krnom:200 guard94:800 roof94 raft'.split(' ').map((k,i)=>{const [n,b]=k.split(':');return [n,[i,b?parseInt(b,16):0]]}));
const soon99=j=>(j.maps>>mapSel&1)===1,turn99=j=>j.rank<0?-1:soon99(j)?j.rank/1000:(j.maps>>mapSel+6&1)?1+j.rank/1000:2+j.rank;
const own99={'nam-qthrow40':[[0,416,352]],'nam-qjump36':[[0,384,352]],'nam-qidle':[[0,384,352]],'nam-qfx':[[0,216,216,4,4],[864,384,144,3,4],[1440,384,96,3,4]]};
function cells99(nm,page,w,h){   // các ô của một trang: [x, y, rộng, cao, tông vải], xếp từ trên xuống
 const m=S[nm.replace('_soft','')],tone=tones54[nm],base=(m?.ph||0)*page,all=new Map();
 const add=(x,y,cw,ch,mid)=>{const k=y*8192+x,q=all.get(k);if(q){q[2]=Math.max(q[2],cw);q[3]=Math.max(q[3],ch)}else all.set(k,[x,y,cw,ch,mid||0])};
 const grid=(top,cw,ch,cols=Math.floor(w/cw),rows=Math.floor((h-top)/ch))=>{for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)add(i*cw,top+j*ch,cw,ch,0)};
 if(own99[nm])for(const g of own99[nm])grid(...g);
 else if(m?.fr)for(const i in m.fr){
  const r=m.fr[i],y=r?r[1]-base:-1;
  if(y>=0&&y<h&&r[0]<w)add(r[0],y,Math.min(r[2],w-r[0]),Math.min(r[3],h-y),tone?.[i])
 }else if(m?.cols&&m.cell>1)grid(0,m.cell,m.cellH||m.cell);
 return all.size?[...all.values()].sort((a,b)=>a[1]-b[1]||a[0]-b[0]):null
}
// Chạy trong luồng phụ; trình duyệt chặn luồng phụ thì chạy từng miếng nhỏ trên luồng chính (có rest).
// Mỗi dải cho ra: px = các điểm có màu nối liền nhau, runs = vị trí*4096 + độ dài từng đoạn, tab = với mỗi ô [đoạn đầu, số đoạn, điểm đầu].
async function cut99({blob,w,h,cells},src,rest){
 const own=!src,bank=[],bands=[];
 if(own)src=await createImageBitmap(blob);
 try{
  if((src.naturalWidth||src.width)!==w||(src.naturalHeight||src.height)!==h)throw Error('size');
  let wide=1,tall=1,sum=0;
  const most=rest?250e3:w*600;
  for(let at=0;at<cells.length;){
   const [x,top,cw,ch]=cells[at];let left=x,right=x+cw,end=top+ch,to=at+1;
   for(;to<cells.length;to++){
    const [x,y,cw,ch]=cells[to],l=Math.min(left,x),r=Math.max(right,x+cw),b=Math.max(end,y+ch);
    if((r-l)*(b-top)>most)break;
    left=l;right=r;end=b
   }
   bands.push([at,to,left,top,right-left,end-top]);wide=Math.max(wide,right-left);tall=Math.max(tall,end-top);at=to
  }
  const board=typeof OffscreenCanvas==='function'?new OffscreenCanvas(wide,tall):Object.assign(document.createElement('canvas'),{width:wide,height:tall});
  const g=board.getContext('2d',{willReadFrequently:true});
  if(!g)throw Error('2d');
  for(const [at,to,left,top,bw,bh] of bands){
   g.clearRect(0,0,bw,bh);
   g["drawImage"](src,left,top,bw,bh,0,0,bw,bh);
   const p=g.getImageData(0,0,bw,bh).data,d=new Uint32Array(p.buffer,p.byteOffset,bw*bh),runs=[],tab=[];
   let count=0;
   for(let n=at;n<to;n++){
    const [x,y,cw,ch,mid]=cells[n],first=runs.length;
    if(cw>4095||cw*ch>1048575)throw Error('cell');
    tab.push(first,0,count);
    for(let r=0;r<ch;r++){
     const row=(y-top+r)*bw+x-left,e=row+cw;let i=row;
     if(mid)shade54(p.subarray(row*4,e*4),mid);
     while(i<e){
      while(i<e&&d[i]<16777216)i++;
      if(i===e)break;
      const s=i;let last=i++;
      while(i<e&&i-last<9){if(d[i]>=16777216)last=i;i++}
      i=last+1;runs.push((r*cw+s-row)*4096+i-s);count+=i-s
     }
    }
    tab[tab.length-2]=runs.length-first
   }
   const px=new Uint32Array(count);let q=0;
   for(let n=at,k=0;n<to;n++,k+=3){
    const [x,y,cw]=cells[n];
    for(let i=tab[k],e=i+tab[k+1];i<e;i++){
     const off=Math.floor(runs[i]/4096),len=runs[i]%4096,s=(y-top+Math.floor(off/cw))*bw+x-left+off%cw;
     px.set(d.subarray(s,s+len),q);q+=len
    }
   }
   sum+=count;bank.push({at,to,px,runs:Uint32Array.from(runs),tab});
   if(rest)await rest()
  }
  board.width=board.height=1;
  if(!sum)throw Error('blank')
 }finally{if(own)src.close()}
 return bank
}
function stock99(job){
 [job.rank,job.maps]=order99.get(job.nm+'.'+job.page)||order99.get(job.nm)||[900,0];
 job.size=job.cells.reduce((s,c)=>s+c[2]*c[3],0)*2.3;
 job.img.job99=job;kho99.wait.push(job);feed99()
}
function want99(job){   // sắp dùng, hoặc đang vẽ mà chưa có trong kho: làm trước
 if(!job||job.gone||job.rank<0||job.img.o99)return;
 job.rank=-1;kho99.asked.push(job.nm+'.'+job.page);
 if(kho99.late.delete(job))kho99.wait.push(job);
 feed99()
}
function busy99(groups){   // hình của những giây đầu còn đang làm?
 const on=j=>j&&!j.gone&&soon99(j)&&groups.includes(j.group);
 return kho99.wait.some(on)||kho99.crew.some(w=>on(w.job))||on(kho99.lone)
}
function lay99(job,bank){
 const box=new Map();let bytes=0;
 for(const b of bank){
  bytes+=b.px.byteLength+b.runs.byteLength;
  for(let n=b.at,k=0;n<b.to;n++,k+=3){const [x,y,w,h]=job.cells[n];box.set(y*8192+x,{x,y,w,h,b,r:b.tab[k],n:b.tab[k+1],p:b.tab[k+2],m:null})}
 }
 // Chrome vẽ <img> thu nhỏ quá nửa qua một bản trung gian nên mịn hơn vẽ từ canvas: giữ đúng đường cũ cho những lần vẽ đó.
 // (Những tấm trước đây đã ghim thành ImageBitmap thì vốn không qua bản trung gian.)
 const nm=job.nm,pinned=desktop58&&(vivid58.has(nm)||nm.startsWith('giant63p')||nm==='bigbi'||nm==='chu')||tones54[nm]&&!["duel44","strike52","nlink50"].includes(nm);
 box.mip=!safari60&&!pinned;
 box.bytes=bytes;box.t=time99;kho99.used+=bytes;kho99.all.add(job.img);job.img.o99=box
}
function shed99(img){
 const box=img.o99;if(!box)return;
 for(const q of box.values())if(q.m){q.m.q=null;q.m.t=0;q.m=null}
 kho99.used-=box.bytes;kho99.all.delete(img);img.o99=undefined
}
function drop99(img){   // tấm ảnh không dùng nữa: trả chỗ trong kho, làm tiếp những tấm đang chờ chỗ
 const job=img.job99;if(!job)return;
 job.gone=true;img.job99=undefined;kho99.late.delete(job);shed99(img);
 if(kho99.late.size){kho99.wait.push(...kho99.late);kho99.late.clear();feed99()}
}
function fits99(job){   // hết chỗ thì bỏ tấm lâu không dùng nhất; tấm chỉ nạp phòng xa không được chiếm chỗ của cùng nhóm
 while(kho99.used+kho99.held+job.size>room99){
  let old=null;
  for(const im of kho99.all)if((job.rank<0||im.job99.group!==job.group)&&(!old||im.o99.t<old.o99.t))old=im;
  if(!old||time99-old.o99.t<(job.rank<0?5000:20000))return false;
  shed99(old);old.job99.rank=900;kho99.late.add(old.job99)
 }
 return true
}
function hire99(){
 const url=URL.createObjectURL(new Blob([[shade54,cut99].join('\n')+
  '\nonmessage=e=>cut99(e.data).then(b=>postMessage(b,b.flatMap(q=>[q.px.buffer,q.runs.buffer])),()=>postMessage(null))'],{type:'text/javascript'}));
 try{const w=new Worker(url);w.free=true;kho99.crew.push(w);return w}
 catch{kho99.solo=true;return null}
 finally{setTimeout(()=>URL.revokeObjectURL(url),8000)}
}
function fire99(w){clearTimeout(w.rest);w.terminate();const i=kho99.crew.indexOf(w);if(i>=0)kho99.crew.splice(i,1)}
function feed99(){
 for(;;){
  let job=null;
  for(const j of kho99.wait)if(!job||turn99(j)<turn99(job))job=j;
  if(!job||kho99.solo&&kho99.lone)return;
  const take=()=>kho99.wait.splice(kho99.wait.indexOf(job),1);
  if(job.gone){take();continue}
  // Đang đánh thì nhường máy cho trận đấu; lúc tải hoặc ở màn hình đầu thì làm hết sức.
  const fight=state==='play'&&panel.hidden,most=kho99.solo?1:Math.max(1,Math.min(fight?turn99(job)<60?2:1:mobileWK60?2:3,(navigator.hardwareConcurrency||4)-1));
  let w=kho99.solo?null:kho99.crew.find(w=>w.free);
  if(!kho99.solo&&(kho99.crew.filter(w=>!w.free).length>=most))return;
  if(!fits99(job)){take();kho99.late.add(job);continue}   // hết chỗ: vẽ thẳng từ ảnh như cũ
  if(kho99.solo){take();kho99.lone=job;kho99.held+=job.size;alone99(job);return}
  if(!(w||=hire99()))continue;
  take();w.free=false;kho99.held+=job.size;clearTimeout(w.rest);
  const over=(bank,broken)=>{
   if(w.job!==job)return;
   clearTimeout(timer);w.job=null;kho99.held-=job.size;
   if(broken){fire99(w);if(!w.good)kho99.solo=true;kho99.wait.push(job)}
   else{
    w.good=w.free=true;if(bank&&!job.gone)lay99(job,bank);
    w.rest=setTimeout(()=>{if(kho99.crew.length>1)fire99(w)},6000)   // rảnh thì bớt người, chỉ giữ một: tạo lại giữa trận mất tới 20 ms
   }
   feed99()
  };
  const timer=setTimeout(()=>over(null,true),15000);
  w.job=job;w.onmessage=e=>over(e.data);w.onerror=e=>{e.preventDefault();over(null,true)};
  const {blob,w:wide,h,cells}=job;w.postMessage({blob,w:wide,h,cells})
 }
}
async function alone99(job){   // không có luồng phụ: mỗi khung chỉ làm vài phần nghìn giây
 let src=null,bank=null,t=0;
 try{
  if(!soft99&&typeof createImageBitmap==='function')src=await createImageBitmap(job.blob);
  else await job.img.decode();
  t=performance.now();
  bank=await cut99(job,src||job.img,async()=>{
   if(performance.now()-t<(state==='play'&&panel.hidden?3:14))return;
   await new Promise(ok=>setTimeout(()=>requestAnimationFrame(()=>setTimeout(ok,0)),0));t=performance.now()
  })
 }catch{}
 src?.close();kho99.held-=job.size;kho99.lone=null;
 if(bank&&!job.gone)lay99(job,bank);
 feed99()
}
// Ảnh nền / phòng / bè: bản đã giải nén, chép dần nhiều khung để không khựng. .raw99 giữ ảnh gốc để thay lại khi đi xa.
async function solid99(img){
 let c;
 if(!soft99&&typeof createImageBitmap==='function')c=await createImageBitmap(img.part99);
 else{
  await img.decode();
  const w=img.naturalWidth,h=img.naturalHeight,n=Math.ceil(h/Math.max(1,Math.round(w*h/160e3))),[cv,g]=mk(w,h);
  for(let y=0;y<h;y+=n){const q=Math.min(n,h-y);g["drawImage"](img,0,y,w,q,0,y,w,q);if(y+q<h)await new Promise(ok=>setTimeout(ok,4))}
  c=cv
 }
 if(img.rx){c.rx=img.rx;c.ry=img.ry}
 c.raw99=img;return c
}
function thin99(c){if(c?.close)c.close();else if(c)c.width=c.height=1}
function cell99(img,x,y){return img?.o99?.get(y*8192+x)}
// Mặt vẽ: mỗi ô đang dùng nằm trên một canvas nhỏ, viền trong suốt 1 điểm; ô lâu không dùng nhất nhường chỗ.
const mats99=[];
let MAT99=mobileWK60?72e6:110e6,mat99=0,beat99=0,pad99=new Uint32Array(1<<18);
function seat99(w,h){
 const W=w+17&~15,H=h+17&~15;
 let m=null;
 if(mat99+W*H*4>MAT99){
  for(const s of mats99)if(s.w>=w+2&&s.h>=h+2&&s.w*s.h<=W*H*1.6&&(!m||s.t<m.t))m=s;
  if(m&&m.t&&beat99-m.t<600)m=null;
  while(!m&&mat99+W*H*4>MAT99&&mats99.length){
   let o=0;for(let i=1;i<mats99.length;i++)if(mats99[i].t<mats99[o].t)o=i;
   const s=mats99[o];mats99[o]=mats99[mats99.length-1];mats99.pop();mat99-=s.w*s.h*4;
   if(s.q)s.q.m=null;s.cv.width=s.cv.height=1
  }
 }
 if(m){if(m.q)m.q.m=null;m.g.clearRect(0,0,w+2,h+2);return m}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 m={cv,g:cv.getContext('2d',{willReadFrequently:true}),w:W,h:H,q:null,t:0};
 if(!m.g){   // máy hết hạn mức canvas: dùng lại mặt vẽ cũ đủ rộng, không có thì vẽ thẳng từ ảnh
  cv.width=cv.height=1;MAT99=mat99;m=null;
  for(const s of mats99)if(s.w>=w+2&&s.h>=h+2&&(!m||s.t<m.t))m=s;
  if(m){if(m.q)m.q.m=null;m.q=null;m.g.clearRect(0,0,w+2,h+2)}
  return m
 }
 mats99.push(m);mat99+=W*H*4;return m
}
function open99(q){
 let m=q.m;
 if(m){m.t=++beat99;return m.cv}
 const {w,h,b:{px,runs}}=q,n=w*h;
 if(pad99.length<n)pad99=new Uint32Array(n);
 pad99.fill(0,0,n);
 for(let i=q.r,e=i+q.n,p=q.p;i<e;i++){const v=runs[i],len=v&4095;pad99.set(px.subarray(p,p+len),v>>>12);p+=len}
 m=seat99(w,h);if(!m)return null;
 m.g.putImageData(new ImageData(new Uint8ClampedArray(pad99.buffer,0,n*4),w,h),1,1);
 m.q=q;q.m=m;m.t=++beat99;return m.cv
}
function part99(box,x,y,w,h){   // lệnh vẽ chỉ lấy một phần của ô
 for(const q of box.values())if(q.x<=x&&q.y<=y&&q.x+q.w>=x+w&&q.y+q.h>=y+h)return q
}
function tiny99(g,c,d,u,v){
 const m=g.getTransform();
 return Math.hypot(m.a,m.b)*Math.abs(u)<=c*.6&&Math.hypot(m.c,m.d)*Math.abs(v)<=d*.6
}
function paint(g,img,a,b,c,d,e,f,u,v){
 if(e!==undefined){
  const box=img.o99;
  if(box!==undefined&&!(box.mip&&tiny99(g,c,d,u,v))){
   box.t=time99;
   let q=box.get(b*8192+a);
   if(q===undefined||c>q.w||d>q.h)q=part99(box,a,b,c,d);
   const s=q!==undefined&&open99(q);
   if(s){g.drawImage(s,a-q.x+1,b-q.y+1,c,d,e,f,u,v);return}
   kho99.miss++
  }else if(box===undefined&&img.job99!==undefined&&img.job99.rank>=0)want99(img.job99);
  if(img.rx){a*=img.rx;c*=img.rx;b*=img.ry;d*=img.ry}
  g.drawImage(img,a,b,c,d,e,f,u,v);
 }else if(c!==undefined)g.drawImage(img,a,b,c,d);
 else if(img.rx)g.drawImage(img,a,b,img.width,img.height);
 else g.drawImage(img,a,b);
}

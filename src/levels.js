// The combined pierce and old transition atlases have no active clips.
groups.qclash48='spark62';
const sheetNames=Object.keys(S).filter(n=>S[n].cell&&n!=='npierce'&&n!=='nlink50');
function near58(e,pad=0){
 return !e.still58||e.carried||e===P.carryE||e.x>=camX-1050-pad&&e.x<=camX+W+1050+pad
}
const loadExtra=async nm=>{if(IMG[nm])return;const im=await loadImg('assets/'+(S[nm]?.img || nm+'.webp'));IMG[nm]=nm==='room66'||soft99&&nm!=='hall'?await solid99(im).catch(()=>im):im};
async function fetchGroup(group){
 const list=sheetNames.filter(n=>groups[n]===group && (!IMG[n] || n==='cqua' && (!IMG[n].toss || !IMG[n].wind || !IMG[n].jump || !IMG[n].stand)));
 const work=list.map(n=>loadSheet(n));
 for(const [key,arr] of [['tiles',S.bg4.tiles],['water',S.bg4.water]])arr.forEach(([file],idx)=>{
  if(manifest['assets/'+file][2].startsWith(group+'-') && !BG[key][idx])
    work.push(loadImg('assets/'+file).then(im=>BG[key][idx]=im));
 });
 if(group==='base')work.push(loadImg('assets/portrait.png').then(im=>IMG.portrait=im),loadExtra('leaves'));
 if(group==='crow')work.push(loadExtra('longqua'));
 if(group==='river')work.push(...['rivfront','raft','raftbits'].map(loadExtra));
 if(group==='croc')work.push(...['crocraft','cnrope'].map(loadExtra));
 if(group==='hall')work.push(loadExtra('hall'),loadExtra('room66'));
 const results=await Promise.allSettled(work),failure=results.find(v=>v.status==='rejected');
 if(failure)throw failure.reason;
 if(group==='base'){initGrass();initLeaves()}
 if(group==='river')initKhom();
 if(group==='hall'){for(const n of ['bi','bigbi'])buildGsh(n)}
 for(const n of ['hero','ninja','cqua','chu','bi','bigbi'])if(groups[n]===group)buildFoot(n);
 for(const id of Object.keys(totals))if(id.startsWith(group+'-')){
  packs.delete(id);
 }
 LATE[group]=true;
 if(group==='croc')prepareCroc82(CROC?.sheet||'krtied');
 // Optional follow-ups use the same backing images and never hold up the
 // level. Stop queuing if a group is evicted or we leave for the hall.
 if(safari60 && (group==='bridge'||group==='moves') && LATE.bridge && LATE.moves)
   readyBridge60();


}
// One speculative decode at a time, on the original page, with no raster copy.
// Replacing the plan cancels stale work, e.g. when hit during a turn.
const swim98=['krswim','krtread','krstop','krgo','krink','krnoi','krnok'];   // các tấm dùng để nối giữa hai động tác
const likely82={
 krtied:['krink','krnoj','krnol','krfree'],krfree:['krnoj','krnol','roar89','krleap','surge92','krswim'],krleap:['krnoj','krnol','fxwfall2','fxwspray2','fxwbig','fxwbig4','surge92',...swim98],
 krswim:[...swim98,'krdive'],krstop:[...swim98,'krturn'],
 onset90:['tug89','snatch91','krnor'],tug89:['snatch91','krnor','onset90'],pull89:['snatch91','krnor','onset90','tug89'],krtread:['onset90','tug89','snatch91','krnor',...swim98,'krturn'],krturn:swim98,krgo:swim98,
 krbite:['leg85','krnon','ankle88',...swim98],krbite2:['leg85','krnon','ankle88',...swim98],krbite3:['leg85','krnon','ankle88',...swim98],krdive:[...swim98,'krsmash'],krhurt:swim98,
 krxe:['krnoj','krnop',...swim98],krngam:['krnoj','krnop',...swim98],krcang:['krnoj','krnoq',...swim98],krcand:['krnoj','krnoq',...swim98],krnuot:['krnoj','krnoq',...swim98],krsmash:['krnoj','krnom',...swim98],krdeath:['krnoj','krnol'],krram:swim98
};
let plan82=0;
const hot82=new WeakMap();
async function prepareCroc82(sh){
 if(!LATE.croc||scene==='hall')return;
 const id=++plan82;
 for(const nm of [sh,...(likely82[sh]||['krink','krtread'])]){
  const art=IMG[nm];
  for(const im of art?.pg||[art?.img]){
   if(id!==plan82||!LATE.croc||scene==='hall')return;
   if(im?.job99){want99(im.job99);continue}
   if(!im?.decode||performance.now()-(hot82.get(im)??-Infinity)<4500)continue;
   try{await decode(async()=>{
    if(id!==plan82||!LATE.croc||IMG[nm]!==art)return;
    await im.decode();hot82.set(im,performance.now())
   })}catch{}
  }
 }
}

let run60=0;
async function readyBridge60(){
 const turn=++run60;
 for(const nm of ['namair','qcombo','back48','namfall','namrear','nampain']){
  if(turn!==run60||!LATE.moves||!LATE.bridge||scene==='hall')return;
  const art=IMG[nm],img=art?.pg?.[0]||art?.img;
  if(!img?.decode||img.job99)continue;
  try{await decode(()=>img.decode())}catch{}
 }
}
function requestGroup(group){
 if(group==='bridge'||group==='hall')requestGroup('spark62');
 if(group==='fight')requestGroup('troop');
 if(tasks.has(group)||LATE[group]||faults.has(group))return;
 tasks.set(group,fetchGroup(group).catch(err=>{faults.set(group,err);console.warn(group,err.message)}).finally(()=>tasks.delete(group)));
}
function needed(){
 if(view82)return gallery85?['croc','river']:['croc'];
 // carry.t6 and carry.t7 supply the regular start and stop poses on every map.
 const a=['menu','base','stance'];
 if(mapSel||P.x>710||enemies.length||demoCrow||haulDemo||P.qc||P.carryE||P.face<0||keys.left||keys.attack||keys.block||keys.down||keys.jump||pressed.jump||pressed.attack||pressed.down||pressed.block||P.dashReq||P.state!=='idle'&&P.state!=='run')a.push('moves');
 if(scene==='hall'||HALL_PEND){
  const hall=['base','moves','hall','stance','spark62'];
  if(view63||MAPS[mapSel].giant||enemies.some(e=>e.sheet==='bigbi'||e.chu&&e.state==='angry'))hall.push('giant');
  else if(enemies.some(e=>e.chu&&e.hp<=13))requestGroup('giant');
  return hall
 }
 if(demoCrow && !mapSel || P.qc || P.x>=2940 && P.x<9500)a.push('crow');
 if(P.x>=1010 && P.x<11800 || camX+W>=1940 && camX<4180 || enemies.some(e=>e.sheet==='ninja'&&near58(e)))a.push('fight');
 if(camX+W>=3620 && camX<10400 || bridgeGuard && Math.abs(bridgeGuard.x-P.x)<2000)a.push('bridge');
 if(camX+W>=10000 || P.wet)a.push('river');
 if(camX>=15500 || CROC)a.push('croc');
 if(trans)a.push('hall');
 if(P.carryE)a.push(haulKey(P.carryE));
 for(const e of enemies){
  if(e.wn&&!a.includes("river"))a.push("river");
  if(e.state==='dead'&&!e.eaten&&!e.fade&&(e.wn||e.sheet==='ninja')){
    if(Math.abs(e.x-P.x)>740&&e!==P.carryE)continue;
    requestGroup(haulKey(e));
    if(pressed.carry||keys.carry)a.push(haulKey(e));
   }
 }
 if(wave)for(const q of wave.queue)if(!q.done&&q.at<=wave.t+.15)a.push(TYPES[q.type].water?'river':'fight');
 if(a.includes('fight'))a.push('troop');
 if(a.includes('bridge')||a.includes('hall'))a.push('spark62');
 return [...new Set(a)];
}
// Keep scenery across map edges. Release sheets only outside their prefetch range.
function trimScenes(required){
 const hall=scene==='hall';
 function drop(g,extra=[]){
  if(!LATE[g]||tasks.has(g)||required.includes(g))return;
  for(const n of sheetNames)if(groups[n]===g)freePage56(n);
  for(const n of extra){if(IMG[n]?.raw99)thin99(IMG[n]);delete IMG[n]}
  if(g==='fight'||g==='troop')releaseInk54();
  LATE[g]=false;
 }
 if(hall||P.x>=11800||P.x<1020){
  if(hall||!bridgeGuard||bridgeGuard.state==='dead')drop('bridge');
  if(hall||(P.x<310||P.x>=11800)&&!enemies.some(e=>e.sheet==='ninja'&&near58(e,540))){drop('fight');drop('haulblack')}
 }
 for(const group of ['haulblack','haulwater']){
  if(LATE[group]&&!(group==='haulwater'&&CROC&&!hall)&&!enemies.some(e=>e.state==='dead'&&(e===P.carryE||Math.abs(e.x-P.x)<1600)&&haulKey(e)===group))drop(group)
 }
 if(!LATE.fight&&!tasks.has('fight'))drop('troop');
 if(hall||P.x<7100&&!CROC&&!P.wet&&!enemies.some(e=>e.wn)){
  drop('river',['rivfront','raft','raftbits']);drop('haulwater');
 }
 if(hall||P.x<12800&&!CROC)drop('croc',['crocraft','cnrope']);
 if(!P.qc&&!demoCrow&&(hall||P.x>11800&&!CROWS.some(c=>Math.abs(c.x-P.x)<1800)))drop('crow',['longqua']);
 if(!hall&&!HALL_PEND&&!trans&&P.x<17900){drop('hall',['hall','room66']);drop('giant')}
}
// Native images retain their source for re-decoding. A detached bitmap
// has no dimensions. Hold the last good scene while reacquiring its sheet.
const watched58=[...new Set(Object.values(src63)),...Object.keys(src62).map(k=>src62[k]).filter((x,i,a)=>a.indexOf(x)===i),'ninja','blackmoves','black52','troop55','strike52','duel44','wninja','wninja2'];
watched58.push(...Object.keys(krReels),'krink','krnoi','krnoj','krnok','krnol','krnom','krnon','krnop','krnoq','krnor','leg85','rear85','ankle88','roar89',"swat94","rush94","guard94","roof94","pivot97","front94","rear94",'catch96','counter93','surge92','ward89','tug89','onset90','snatch91');
if(desktop58)watched58.push(...vivid58);
function missingPage58(im){return !im||!im.width||!im.height||im.naturalWidth===0}
function checkArt58(){
 let renew;for(const name of watched58){
   const group=groups[name];if(!group||!LATE[group])continue;
   const layer=IMG[name];
   if(layer&&(layer.pg?(!krReels[name]&&name!=="krink"||layer.pg.length===S[name].pages)&&!layer.pg.includes(undefined)&&!layer.pg.some(missingPage58):!missingPage58(layer.img)))continue;
   freePage56(name);(renew??=new Set()).add(group)
 }
 if(renew)for(const g of renew){LATE[g]=false;requestGroup(g)}
}
// Tấm nền sắp vào khung hình được giải nén trước; tấm đã đi xa trả bộ nhớ.
function scenery99(){   // trả về true khi còn tấm đang hiện mà chưa xong
 let wait=false;
 if(scene==='world')for(const [key,arr] of [['tiles',S.bg4.tiles],['water',S.bg4.water]])for(let k=0;k<arr.length;k++){
  const im=BG[key][k];if(!im)continue;
  const gap=Math.max(arr[k][1]-camX-W,camX-arr[k][1]-arr[k][2]);
  if(im.raw99){if(gap>2600){BG[key][k]=im.raw99;im.raw99.busy99=0;thin99(im)}}
  else if(im.part99&&gap<1500){
   if(!im.busy99){im.busy99=1;solid99(im).then(c=>{if(BG[key][k]===im&&im.busy99)BG[key][k]=c;else thin99(c)}).catch(()=>{im.busy99=2})}
   if(gap<0&&im.busy99===1)wait=true
  }
 }
 return wait
}
let tail99=0;
function prepareLevel(){
 checkArt58();
 const required=needed();
 trimScenes(required);
 for(const g of required)requestGroup(g);
 const missing=required.filter(g=>!LATE[g]);
 if(missing.length){
  panel.hidden=false;
  const broken=missing.find(g=>faults.has(g));
  again.hidden=!broken;
  let size=0,done=0;
  for(const [id,n] of Object.entries(totals))if(required.includes(id.split('-')[0])){size+=n;done+=received[id]||0}
  bar.value=done/size;
  const desc=broken?faults.get(broken).message:done===size?'Đang chuẩn bị hình…':
   'Đang tải '+MAPS[mapSel].name+' · '+(done/1e6).toFixed(1)+' / '+(size/1e6).toFixed(1)+' MB';
  if(msg.textContent!==desc)msg.textContent=desc;
  if(broken)again.onclick=()=>{for(const g of missing)faults.delete(g);again.hidden=true};
  return false;
 }
 const raw=scenery99();
 if(!panel.hidden){   // vừa tải xong: chờ thêm tối đa 2,5 giây cho hình đầu trận vào kho
  tail99||=performance.now();
  if(performance.now()-tail99<2500&&(raw||busy99(required))){
   bar.value=1;if(msg.textContent!=='Đang chuẩn bị hình…')msg.textContent='Đang chuẩn bị hình…';
   return false
  }
  tail99=0;panel.hidden=true
 }
 if(!view82&&scene==='world'&&!HALL_PEND){
  for(const e of enemies)if(e.still58&&near58(e,480))requestGroup('fight');
  requestGroup('moves');
  if(P.x>=340&&P.x<10500)requestGroup('fight');
  if(P.x>1100&&P.x<9500)requestGroup('crow');
  if(P.x>1600&&P.x<10400)requestGroup('bridge');
  if(P.x>8300)requestGroup('river');
  if(P.x>13600)requestGroup('croc');
  if(P.x>19400)requestGroup('hall');
 }
 return true;
}
function lateWait(){return state!=='title'&&(HALL_PEND||needed().some(g=>!LATE[g]))}
let lastTitle=-1e3;
function titleFrame(ts,dt){
 clock+=dt;
 if(ts-lastTitle<65)return;
 lastTitle=ts;
 if(LATE.menu&&LATE.base&&LATE.stance)requestGroup('moves');   // màn nào cũng cần: tải sẵn lúc đang ở màn hình đầu
 camX=0;
 if(BG.tiles[0]){paint(ctx,BG.tiles[0],0,0,W,H,0,0,W,H);drawPetals(dt*4)}
 else {ctx.fillStyle='#143529';ctx.fillRect(0,0,W,H)}
 renderTop(dt);
}
BG.tiles=[];BG.water=[];
initPetals();newGame();
if(!view82){requestGroup('menu');requestGroup('base');requestGroup('stance')}
if(!view82&&(mapSel||demoCrow||haulDemo))requestGroup('moves');
if(mapSel===1)requestGroup('bridge');
if(!view82&&(mapSel===2||mapSel===3))requestGroup('river');
if(mapSel===3)requestGroup('croc');
if(demoCrow)requestGroup('crow');
BOOTED=true;panel.hidden=true;
requestAnimationFrame(frame);
}

// Measure in a shared, fixed screen rectangle, one actor per transparent pass.
// The square root of alpha area estimates overall scale separately from pose height.
const assert=require('node:assert/strict')
function measure(ctx,xStart,floor,direction){
 const W=660,H=368
 const p=ctx.getImageData(xStart-W/2,floor-H+8,W,H).data
 let l=W,r=-1,t=H,b=0,n=0,mx=0,my=0
 const sole=[]
 for(let i=3;i<p.length;i+=4){
  if(p[i]<128)continue
  const j=i>>2,x=j%W,y=j/W|0
  t=Math.min(t,y);b=Math.max(b,y);l=Math.min(l,x);r=Math.max(r,x)
  n++;mx+=x;my+=y
  if(y>=H-16)sole.push(direction*(x-W/2))
 }
 assert(n>0&&r<W-1&&l>0&&b<H-1&&t>0,'Empty or clipped actor')
 const edge=Math.max(...sole)
 const paw=sole.filter(x=>x>=edge-54)
 return {x:xStart-W/2+mx/n,y:my/n,width:r-l+1,height:b-t+1,size:Math.sqrt(n),bottom:b-H+8,
   paw:paw.length?direction*xStart+(edge+Math.min(...paw))/2:null}
}
function check(a,b,limits,label){
 const diff={width:Math.abs(b.width-a.width),height:Math.abs(b.height-a.height),size:Math.abs(1-b.size/a.size),x:Math.abs(b.x-a.x),y:Math.abs(b.y-a.y),bottom:Math.abs(b.bottom-a.bottom)}
 if(limits.paw!==undefined){
  assert(a.paw!==null&&b.paw!==null,label+' ground contact missing')
  diff.paw=Math.abs(b.paw-a.paw)
 }
 for(const [key,bound] of Object.entries(limits))assert(Number.isFinite(diff[key])&&diff[key]<=bound,label+' '+key+' '+diff[key]+' > '+bound)
 return diff
}
module.exports={measure,check}

// World coordinates, y grows downward. Each sample represents a unique exposure.
// Use rendered marks, not a character's collision origin, to find bad sheet cuts.
const assert=require('node:assert/strict')
module.exports=function inspect(samples,{fps=30,drift=2,lift=3,maxStep=31}={}){
 const stats={poses:samples.length,maxDrift:0,maxLift:0,maxStep:0,maxDuration:0}
 let pivot=null,prev
 for(const s of samples){
  let label='Pose '+s.index+' '
  if(s.planted){
   pivot??=s.foot
   stats.maxDrift=Math.max(stats.maxDrift,Math.abs(s.foot-pivot))
   assert(stats.maxDrift<=drift,label+'planted paw drifts')
  }else pivot=null
  stats.maxDuration=Math.max(stats.maxDuration,s.duration)
  assert(s.duration>0&&(s.holdReason||s.duration<=1/fps+1e-6),label+'unexplained hold')
  if(prev){
   assert(s.index===prev.index+1,label+'missing or reordered frame')
   assert(s.holdReason||s.digest!==prev.digest,label+'repeated image')
   if(s.down&&prev.down){
    stats.maxLift=Math.max(stats.maxLift,prev.headY-s.headY)
    stats.maxStep=Math.max(stats.maxStep,Math.abs(prev.headY-s.headY))
    assert(stats.maxLift<=lift,label+'head reverses')
    assert(Math.abs(prev.headY-s.headY)<=(s.maxStep??maxStep),label+'head jumps')
   }
  }
  prev=s
 }
 return stats
}

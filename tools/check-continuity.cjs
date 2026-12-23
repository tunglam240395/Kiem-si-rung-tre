// Negative controls, so a broken detector cannot silently approve a change.
const assert=require('node:assert/strict'),inspect=require('./continuity.cjs')
const samples=[0,1,2,3,4].map(i=>({index:i,duration:1/30,digest:'sprite'+i,headY:i*10,foot:127,planted:true,down:true}))
assert.equal(inspect(samples).maxLift,0)
function expectFault(change,match){
 const test=samples.map(o=>({...o}))
 Object.assign(test[2],change)
 assert.throws(()=>inspect(test),match)
}
expectFault({duration:.09},/hold/)
expectFault({digest:'sprite1'},/repeated/)
expectFault({foot:133},/drifts/)
expectFault({headY:-40},/reverses/)
expectFault({headY:70},/jumps/)
expectFault({index:4},/missing/)
console.log('Detected all six injected errors.')
const seam=require('./seam.cjs')
const a={width:175,height:149,x:446,y:61,size:131,bottom:0,paw:845}
const bounds={width:27,height:24,x:21,y:12,size:.075,paw:3,bottom:3}
seam.check(a,{...a,width:190,height:142,x:431,y:55,size:129},bounds,'forward')
for(const change of [{x:473},{size:150},{height:184},{paw:852},{bottom:-5}]){
 assert.throws(()=>seam.check(a,{...a,...change},bounds,'bad transition'))
}
console.log('Detected changes of position, scale, height, paw and floor at a cut.')

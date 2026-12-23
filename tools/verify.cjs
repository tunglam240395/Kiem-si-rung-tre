process.chdir(__dirname);process.env.TEST||='verify.body';process.env.ROUTE||='?bikhonglo'
global.Path2D=require('@napi-rs/canvas').Path2D;
require('@napi-rs/canvas').GlobalFonts.registerFromPath('../public/fonts/vi0.ttf','sans-serif')
const {createCanvas,loadImage,Image}=require('@napi-rs/canvas'),fs=require('fs'),assert=require('node:assert');
const cv=createCanvas(1280,720),noop=()=>{},el={style:{},classList:{toggle:noop,add:noop,remove:noop},addEventListener:noop,setAttribute:noop};
Object.assign(global,{window:global,matchMedia:()=>({matches:false}),location:{search:process.env.ROUTE||'?casau'},localStorage:{getItem:noop,setItem:noop},document:{querySelector:()=>el,querySelectorAll:()=>[],addEventListener:noop,getElementById:k=>k==='game'?cv:el,createElement:()=>createCanvas(8,8)},requestAnimationFrame:noop,addEventListener:noop,compact:true});
cv.focus=noop;cv.addEventListener=noop;
let js=fs.readFileSync(process.env.SRC||'../public/mobile/play.js','utf8');
js=js.slice(0,js.lastIndexOf('initPetals();newGame();'));
js=js.slice(0,js.indexOf('async function loadImg(src)'))+`async function loadImg(src){const [w,h,id,off,n,hsh]=manifest[src];const im=await loadImage(fs.readFileSync('../public/packs/'+hsh+'.bin').subarray(off,off+n));if(im.width!==w||im.height!==h){im.rx=im.width/w;im.ry=im.height/h}im.width=w;im.height=h;return im}\n`+js.slice(js.indexOf('// Loading a WebP'));
js=js.replace('clip93.pick+.5)/15:Math.random()','clip93.pick+.5)/15:(++globalThis.rolls,globalThis.choice)')
js+=fs.readFileSync(process.env.TEST||'demo.body','utf8')+'\n}';
new Function('createCanvas','fs','loadImage','assert','save','require',js)(createCanvas,fs,loadImage,assert,k=>fs.writeFileSync('frame'+k+'.jpg',cv.toBuffer('image/jpeg',74)),require);

from pathlib import Path
import re,json
base=Path(__file__).resolve().parent.parent/'src'
web=base.parent/'public'
for folder in ('mobile','high'): (web/folder).mkdir(parents=True,exist_ok=True)
script=(base/'game.js').read_text()
script=re.sub(r'\b(ctx|g|tg)\.drawImage\(',r'paint(\1,',script)
idx=script.index('function loadImg(')
script=script[:idx]+(base/'lite-loader.js').read_text().replace("const priority60=new Set([","const priority60=new Set(['cast101','ride68','namfall',").replace('MANIFEST',(base/'map.json').read_text())+script[script.index('\n',idx):]
script=re.sub(r'const WEBKIT = .*?;\n','const WEBKIT = true;\n',script)

script=script[:script.index('const decodeImgs =')]+(base/'levels.js').read_text()
script=script.replace("groups.qclash48='spark62';","groups.qclash48='spark62';if(view62)groups.hall67='hall';")
script=script.replace('get idle() { return LATE.hall && !WARMQ.length; }','get idle() { return BOOTED && !lateWait(); }')
script=script.replace('  if (HALL_PEND && LATE.hall)', '''  if(state==='title' || !prepareLevel()){
    resume60=false;
    if(state==='title'){titleFrame(ts,dt);for(const k in pressed)pressed[k]=false;}
    requestAnimationFrame(frame);return;
  }
  if (HALL_PEND && LATE.hall)''')
script=script.replace("const lw = state === 'play' && lateWait();","const lw=false;")
script=script.replace('  render(dt); if (lw) loadingNote();','  render(dt);')
script=script.replace('    ctx.fillText(\'A / D di chuyển','    ctx.fillText(TOUCH ? \'Chạm vào tên màn để chơi\' : \'A / D di chuyển')
script=script.replace('ctx.fillText(`Chọn màn:', 'if (!TOUCH) ctx.fillText(`Chọn màn:')
script=script.replace('if (Math.floor(clock * 1.6) % 2 === 0)', 'if (!TOUCH && Math.floor(clock * 1.6) % 2 === 0)')
script=script.replace('700 19px ${FONT_U}', '700 24px ${FONT_U}')
script=script.replace("const lw = state === 'play' && lateWait();","const lw=false;")

html=(base/'index-base.html').read_text().replace('backdrop-filter:blur(3px);','').replace('</style>','canvas#game{transform:translateZ(0)}.touch{isolation:isolate}</style>')
html=html.replace('</style>','''
#loading:not([hidden]){position:absolute;inset:0;z-index:4;background:linear-gradient(#061e1bcc,#041a16e6),#092621;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:12px;color:#fff3dc;gap:10px;font-size:clamp(13px,2.5vw,20px)}
#loading strong{font:900 clamp(21px,5vw,54px) "Noto Serif",serif}
#msg{color:#ffdfa4;font-variant-numeric:tabular-nums}#amount{width:min(72%,340px);height:10px;accent-color:#ffcd77}#amount::-webkit-progress-bar{background:#365249;border-radius:6px}#amount::-webkit-progress-value{background:#ffcd77;border-radius:6px}
#again{border:0;border-radius:8px;padding:10px 20px;background:#ffcf8a;color:#29170e;font:inherit;cursor:pointer}
</style>''')
html=html.replace('</canvas>','''</canvas><div id="loading" hidden><strong>Kiếm Sĩ Rừng Tre</strong><span role="status" id="msg">Đang chuẩn bị…</span><progress id="amount" max="1" aria-label="Tiến độ tải"></progress><button id="again" onclick="location.reload()" hidden>Thử lại</button></div>''')
html=html[:html.index('<script>window.GV')]+'''<script>
const params=new URLSearchParams(location.search);
const compact=params.has('lite') || (!params.has('hd') && (/iPhone|iPad|iPod|Android/.test(navigator.userAgent) || /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent) || navigator.maxTouchPoints>1));
window.GV=compact?'lite-104':'1797218521';
const loading=document.getElementById('loading');
window.showLoadError=function(e){
  loading.hidden=false;
  document.getElementById('msg').textContent=e.message || 'Không tải được game. Vui lòng thử lại.';
  document.getElementById('again').hidden=false;
};
if(compact) {
 loading.hidden=false;


}
function addScript(path,ok) {
 const s=document.createElement('script');
 s.src=path+'?v='+window.GV;
 s.onerror=()=>showLoadError(Error('Không tải được game. Hãy kiểm tra kết nối.'));
 if(ok)s.onload=ok;
 document.body.appendChild(s);
}
addScript(compact?'mobile/play.js':'high/play.js');
</script></body></html>'''
html=re.sub(r'fonts/([0125])\.ttf',r'fonts/vi\1.ttf',html)
lite=(base/'sprites.js').read_text()+';\n'+script
full=(base/'sprites.js').read_text()+';\n'+script.replace((base/'map.json').read_text(),(base/'hd.json').read_text())
# Số phiên bản theo nội dung: có thay đổi là trình duyệt tải lại, không giữ bản cũ trong bộ nhớ đệm.
import hashlib
version=lambda t:hashlib.sha256(t.encode()).hexdigest()[:10]
html=html.replace("'lite-104':'1797218521'",f"'lite-{version(lite)}':'{version(full)}'")
assert version(lite) in html
(web/'index.html').write_text(html)
(web/'mobile/play.js').write_text(lite)
(web/'high/play.js').write_text(full)

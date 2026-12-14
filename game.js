'use strict';
{
const W = 1280, H = 720, GROUND = 540, LW = 2560;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d', { alpha: false });   // canvas luôn phủ kín -> trình duyệt khỏi trộn với nền trang
const S = window.SPRITES;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const FONT_T = '"Noto Serif", Georgia, serif', FONT_U = '"Be Vietnam Pro", system-ui, sans-serif';

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

/* ============================================================ sprites */
const IMG = {};
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = window.GV ? src + (src.includes('?') ? '&' : '?') + 'v=' + window.GV : src; }); }   // GV (index.html): tránh ảnh cũ trong cache
// khói: phủ nhẹ màu ánh sáng rừng cho hoà vào cảnh
function tintFx(img) { const [t, tg] = mk(img.width, img.height); tg.drawImage(img, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(52,86,92,0.12)'; tg.fillRect(0, 0, t.width, t.height); return t; }

// sheet nhân vật rất cao (tới 12204px) vượt giới hạn texture GPU và làm Safari/iPhone giải mã ảnh khổng lồ -> giật, sập.
// tools/split_pages.py cắt sẵn thành file <nm>.p0.webp, p1... cao <= 4096px (nguyên hàng khung); game nạp thẳng từng trang
// dưới dạng ảnh, không tạo canvas copy nào (Safari giới hạn tổng bộ nhớ canvas rất chặt).
// Sheet đã xếp gọn (tools/pack_sheets.py, có m.fr): trang <nm>.a0.webp, a1... chỉ chứa phần có hình của từng khung (xem cellBlit).
// vẽ 1 vùng khung (toạ độ theo sheet gốc) từ đúng trang; white: bóng trắng của khung đó, tạo tức thì trên canvas nháp
// (không giữ sẵn bản trắng của cả sheet -> bớt ~200MB bộ nhớ đồ hoạ)
const [WCV, WG] = mk(8, 8);
function blit(g, im, white, sx, sy, sw, sh, dx, dy, dw, dh) {
  if (white) {
    if (WCV.width < sw || WCV.height < sh) { WCV.width = Math.max(WCV.width, sw); WCV.height = Math.max(WCV.height, sh); }
    WG.globalCompositeOperation = 'source-over'; WG.clearRect(0, 0, sw, sh); blit(WG, im, false, sx, sy, sw, sh, 0, 0, sw, sh);
    WG.globalCompositeOperation = 'source-in'; WG.fillStyle = '#fff'; WG.fillRect(0, 0, sw, sh);
    g.drawImage(WCV, 0, 0, sw, sh, dx, dy, dw, dh); return;
  }
  if (!im.pg) { g.drawImage(im.img, sx, sy, sw, sh, dx, dy, dw, dh); return; }   // sheet không cắt trang (vd bụi cỏ)
  const k = Math.min(im.pg.length - 1, Math.floor(sy / im.ph)), y = sy - k * im.ph;
  g.drawImage(im.pg[k], sx, y, sw, sh, dx, dy, dw, dh);
}
// giải mã sẵn ảnh (vẽ thử 1 lần) để lần vẽ thật đầu tiên không khựng; sheet chỉ dùng ở đại sảnh để dành tới lúc vào sảnh
// (iPhone: không giải mã ~900MB ảnh cùng lúc)
const HALL_ONLY = new Set(['chu', 'bi', 'bigbi', 'nbite', 'npull', 'ncatch', 'nleg']), WARM = new Set();
// Chrome/Android: đổi trang sheet sang ImageBitmap (giải mã 1 lần, giữ luôn) -> không bị giải mã lại giữa trận gây khựng.
// Safari/iPhone (WebKit): giữ ảnh thường - WebKit tự giữ ảnh đã giải mã khi còn RAM, và không bị tính vào giới hạn canvas.
const WEBKIT = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|CriOS|Android/.test(navigator.userAgent) || /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function warm(ok) {
  for (const [nm, im] of Object.entries(IMG)) {
    if (!im || WARM.has(nm) || !ok(nm)) continue; WARM.add(nm);
    if (im.pg && !WEBKIT && window.createImageBitmap) im.pg.forEach((c, k) => { if (!(c instanceof ImageBitmap)) createImageBitmap(c).then((b) => { im.pg[k] = b; }).catch(() => {}); });
    for (const c of im.pg ? im.pg : im.width ? [im] : [im.img, im.soft]) if (c) ctx.drawImage(c, 0, 0, 2, 2, 0, 0, 2, 2);
  }
}
function drawSprite(name, anim, frame, x, y, face, scale, flash, alpha, tf) {
  const m = S[name], a = m.anims[anim], cw = m.cell, chh = m.cellH || m.cell;
  const f = Math.min(frame, a.count - 1);
  const ns = S.namScale && S.namScale[name] && S.namScale[name][anim]; if (ns) scale *= ns[f] || 1;   // chuẩn hoá cỡ Nam giữa các anim (tools/nam_scale.py), co giãn quanh điểm neo
  const idx = a.frames ? a.frames[f] : a.start + f;
  ctx.save(); ctx.translate(x, y); ctx.scale(face * scale, scale); ctx.globalAlpha = alpha;
  if (tf) { ctx.translate(tf.dx || 0, 0); ctx.rotate(((tf.rot || 0) * Math.PI) / 180); ctx.scale(tf.sx || 1, tf.sy || 1); }
  cellBlit(ctx, name, idx, false, -m.anchor[0], -m.anchor[1]);
  if (flash > 0) { ctx.globalAlpha = alpha * Math.min(1, flash); cellBlit(ctx, name, idx, true, -m.anchor[0], -m.anchor[1]); }
  ctx.restore();
}
// vẽ nguyên 1 ô khung idx của sheet, góc trên-trái ô đặt tại (dx, dy). Sheet đã xếp gọn (tools/pack_sheets.py, có m.fr):
// mỗi khung chỉ lưu phần có hình, fr[idx] = [x, y, w, h, ox, oy] (y ảo = trang*ph + y; ox, oy = vị trí trong ô cũ) -> vẽ phần đó tại (dx+ox, dy+oy)
function cellBlit(g, nm, i, white, dx, dy) {
  const m = S[nm], im = IMG[nm];
  if (m.fr) { const r = m.fr[i]; if (r) blit(g, im, white, r[0], r[1], r[2], r[3], dx + r[4], dy + r[5], r[2], r[3]); return; }   // không có = ô trống
  const cw = m.cell, ch = m.cellH || m.cell;
  blit(g, im, white, (i % m.cols) * cw, Math.floor(i / m.cols) * ch, cw, ch, dx, dy, cw, ch);
}
// động tác tạm cho nhân vật 2D (chưa có khung vẽ riêng): nghiêng (độ), dịch ngang, co giãn
const HERO_FX = {};
function heroTf(e) {
  const fx = HERO_FX[e.anim];
  if (!fx) return null;
  const f = e.frame, g = (k) => (fx[k] ? fx[k][Math.min(f, fx[k].length - 1)] : undefined);
  return { rot: g('rot'), dx: g('dx'), sy: g('sy') };
}

// thời lượng từng frame (giây)
const ANIM = {
  glide: { glide: { fps: 14, loop: 1 } },
  gslash: { gslash: { fps: 22 } },
  pcharge: { charge: { fps: 20 }, strike: { fps: 22 } },
  cqua: { qpick: { fps: 20 }, qidle: { fps: 10, loop: 1 }, qrun: { fps: 25, loop: 1 }, qthrow: { fps: 22 } },   // Nam cầm xác quạ
  namqw: { a: { fps: 20 } }, namqh: { a: { fps: 12, loop: 1 } }, namqt: { a: { fps: 24 } },   // ném quạ kiểu giữ nút: giơ lấy đà / gồng giữ / ném (build_nam_qua.py)
  chu: { idle: { fps: 12, loop: 1 }, walk: { fps: 13, loop: 1 },
    slash: { d: [.05, .05, .05, .06, .06, .06, .07, .08, .035, .03, .03, .04, .04, .05, .06, .06, .06, .06, .06, .06] },
    slash2: { d: [.05, .05, .05, .06, .06, .06, .07, .08, .035, .03, .03, .04, .04, .05, .06, .06, .06, .06, .06, .06] },
    block: { d: [.02, .025, .025, .03, .03, .035, .08, .08, .08, .08, .08, .08] }, blockhit: { fps: 26 }, hurt: { d: [.02, .03, .035, .04, .045, .045, .045, .045, .04, .04, .04, .04] },
    summon: { fps: 16 }, command: { fps: 16 }, drink: { fps: 12 }, angry: { fps: 12 }, dodge1: { fps: 22 }, dodge2: { fps: 20 }, dodge3: { fps: 22 }, walkb: { fps: 12, loop: 1 }, turn: { fps: 22 }, cmdrun: { fps: 14, loopFrom: 10 }, cmdatk: { fps: 20 }, cmddodge: { fps: 24 } },
  bi: { grow: { fps: 14 }, giant: { fps: 8, loop: 1 }, walk: { fps: 12, loop: 1 }, roar: { fps: 14 }, pounce: { fps: 16 }, gturn: { fps: 16 }, idle: { fps: 12, loop: 1 }, appear: { fps: 14 }, run: { fps: 18, loop: 1 }, bite: { fps: 20 }, bite2: { fps: 20 }, bite3: { fps: 20 }, bite4: { fps: 20 }, turn: { fps: 24 }, turn2: { fps: 24 }, turn3: { fps: 24 }, turn4: { fps: 24 }, hurt: { fps: 18 }, rturn: { fps: 24 }, run2: { fps: 18, loop: 1 }, run3: { fps: 18, loop: 1 }, run4: { fps: 18, loop: 1 }, rest: { fps: 12, loop: 1 }, dodge1: { fps: 20 }, dodge2: { fps: 20 }, dodge3: { fps: 20 }, jbark: { fps: 16 }, knock: { fps: 16 }, tired: { fps: 10, loopFrom: 8 } },
  qua: { idle: { fps: 10, loop: 1 }, idle2: { fps: 12, loop: 1 }, fly: { fps: 20, loop: 1 } },   // quạ tự đếm khung (updCrows), không dùng adv
  cling: { cgrab: { fps: 18 }, cling: { fps: 12, loop: 1 }, cpush: { fps: 20, loop: 1 } },
  swim: { swim: { fps: 16, loop: 1 }, idle: { fps: 13, loop: 1 }, turn: { fps: 34 }, turn2: { fps: 34 },
    slash: { d: [...Array(7).fill(.035), .028, .028, .028, .03, ...Array(13).fill(.038)] } },   // chém khi bơi: 3-6 nắm chuôi, 7-10 rút kiếm chém ngang, 15-20 tra kiếm
  wninja: { idle: { fps: 13, loop: 1 }, swim: { fps: 18, loop: 1 }, rise: { fps: 20 }, hurt: { fps: 26 },
    attack: { d: [...Array(8).fill(.055), .03, .03, .03, .035, .04, ...Array(11).fill(.045)] },   // 4-8 thu kiếm lấy đà, 9-12 trồi lên chém ngang
    death: { d: [...Array(18).fill(.06), ...Array(6).fill(.15)] } },   // 11+ nổi xác úp mặt
  wninja2: { idle: { fps: 13, loop: 1 }, run: { fps: 24, loop: 1 }, hurt: { fps: 26 },   // ninja nước khi lên bè
    attack: { d: [...Array(8).fill(.05), .03, .03, .035, .04, ...Array(12).fill(.045)] },   // 2-7 giơ kiếm, 8-11 lao tới chém chéo
    death: { d: [...Array(10).fill(.06), ...Array(14).fill(.045)] },   // 0-9 trúng đòn loạng choạng lùi, 10+ văng khỏi bè
    jumpup: { d: [...Array(4).fill(.06), ...Array(14).fill(.04), ...Array(6).fill(.055)] } },   // 0-3 lấy đà dưới nước, 4-17 bật lên lộn nhào, 18-23 đáp xuống bè
  soc: { idle: { fps: 10, loop: 1 }, eat: { fps: 12, loop: 1 }, run: { fps: 24, loop: 1 }, walk: { fps: 14, loop: 1 }, flee: { fps: 22, loop: 1 } },
  carry: { cpick: { fps: 22 }, cidle: { fps: 8, loop: 1 }, cwalk: { fps: 11, loop: 1 }, cdrop: { fps: 21 }, t1: { fps: 16 }, t2: { fps: 16 }, t3: { fps: 18 }, t4: { fps: 24 }, t5: { fps: 16 }, t6: { fps: 18 }, t7: { fps: 18 }, t8: { fps: 15 }, t9: { fps: 17 } },
  hero: { idle: { fps: 15, loop: 1 }, run: { fps: 17, loop: 1 }, jump: { fps: 0 }, land: { d: [.03, .03, .03, .035, .035, .04] }, block: { fps: 0 },
    slashd: { d: [.03, .028, .026, .026, .026, .026, .024, .024, .026, .028, .032, .04, .04, .042, .045, .05, .05, .05, .05, .05] }, slashh: { d: [.03, .028, .026, .026, .026, .026, .024, .024, .026, .028, .032, .04, .04, .042, .045, .05, .05, .05, .05, .05] }, slashu: { d: [.03, .028, .026, .026, .026, .026, .024, .024, .026, .028, .032, .04, .04, .042, .045, .05, .05, .05, .05, .05] },
    jattack: { d: [...Array(6).fill(.018), ...Array(6).fill(.026), ...Array(6).fill(.024), ...Array(6).fill(.03), ...Array(6).fill(.032)] },
    hurt: { fps: 38 }, hurt2: { fps: 38 }, hurt3: { fps: 38 }, turnf: { fps: 50 }, turnb: { fps: 54 },
    death: { d: [...Array(24).fill(.055), ...Array(6).fill(.2)] } },
  samurai: { idle: { fps: 7, loop: 1 }, run: { fps: 15, loop: 1 }, jump: { fps: 0 }, block: { fps: 1, loop: 1 },
    attack1: { d: [.05, .05, .035, .05, .07, .08] }, attack2: { d: [.045, .04, .035, .05, .07, .08] },
    attack3: { d: [.08, .11, .05, .05, .09, .1, .08, .08] }, hurt: { d: [.12, .18] }, death: { fps: 9 } },
  ninja: { idle: { fps: 12, loop: 1 }, run: { fps: 20, loop: 1 },
    attack: { windN: 8, d: [...Array(8).fill(.05), .035, .035, .04, ...Array(9).fill(.045)] },
    throw: { d: [...Array(8).fill(.055), .035, .035, ...Array(6).fill(.05)] }, hurt: { fps: 32 }, leap: { fps: 0 },
    death: { d: [...Array(19).fill(.05), .12, .12, .12, .3] },
    die1: { d: [...Array(20).fill(.05), .1, .1, .1, .3] }, die2: { d: [...Array(20).fill(.05), .1, .1, .1, .3] },
    die3: { d: [...Array(20).fill(.065), .1, .1, .1, .3] }, die4: { d: [...Array(20).fill(.065), .1, .1, .1, .3] }, die5: { d: [...Array(20).fill(.07), .1, .1, .1, .3] },
    die6: { d: [...Array(20).fill(.055), .1, .1, .1, .3] }, die7: { d: [...Array(20).fill(.06), .1, .1, .1, .3] },
    back: { fps: 14, loop: 1 }, back2: { fps: 16, loop: 1 }, back3: { fps: 14, loop: 1 }, deathstar: { d: [...Array(10).fill(.055), ...Array(17).fill(.09), 1] } },
};
// độ dời gốc (px) trong sprite ở frame đầu / cuối — để nối animation không bị giật
const ROOT = { carry: {}, hero: { jattack: [0, 0] }, samurai: { attack1: [0, 10], attack2: [14, 12], attack3: [0, 30] }, ninja: { attack: [0, 0], throw: [0, 0] } };

function setAnim(e, a) { if ((e.chu || e.bi) && !(S[e.sheet].anims[a])) a = 'idle'; if (e.anim === a) return; e.anim = a; e.frame = 0; e.ft = 0; e.done = false; }
function adv(e, dt) {
  const def = ANIM[e.tab][e.anim]; const n = S[e.sheet].anims[e.anim].count;
  if (!def.d && !def.fps) return;
  e.ft += dt;
  for (;;) {
    let dur = def.d ? def.d[e.frame] : 1 / def.fps;
    if (def.d && e.frame < (def.windN || 2) && e.wind) dur *= e.wind;
    if (e.ft < dur) break;
    e.ft -= dur; e.frame++;
    if (e.frame >= n) { if (def.loopFrom != null) e.frame = def.loopFrom; else if (def.loop) e.frame = 0; else { e.frame = n - 1; e.done = true; e.ft = 0; break; } }
  }
}

/* ============================================================ audio */
const AU = { a: null, muted: false };
function audioInit() {
  if (AU.a) return;
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    const b = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    AU.a = a; AU.noise = b;
  } catch (e) { AU.a = null; }
}
function env(g, t, peak, att, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec); }
function sfx(type) {
  const a = AU.a; if (!a || AU.muted) return;
  const t = a.currentTime, out = a.createGain(); out.gain.value = 0.55; out.connect(a.destination);
  const noise = (f0, f1, q, peak, att, dec, kind = 'bandpass') => {
    const s = a.createBufferSource(); s.buffer = AU.noise; const f = a.createBiquadFilter(); f.type = kind; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + att + dec);
    const g = a.createGain(); env(g, t, peak, att, dec); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + att + dec + 0.05);
  };
  const tone = (type, f0, f1, peak, att, dec, delay = 0) => {
    const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t + delay); o.frequency.exponentialRampToValueAtTime(f1, t + delay + att + dec);
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); env(g, t + delay, peak, att, dec); o.connect(g).connect(out); o.start(t); o.stop(t + delay + att + dec + 0.05);
  };
  if (type === 'swoosh') noise(500, 3200, 1.4, 0.5, 0.03, 0.13);
  else if (type === 'heavy') { noise(300, 2400, 1, 0.6, 0.05, 0.22); tone('sine', 90, 50, 0.3, 0.02, 0.2); }
  else if (type === 'hit') { noise(2600, 500, 0.8, 0.7, 0.003, 0.12, 'lowpass'); tone('square', 160, 50, 0.22, 0.003, 0.1); }
  else if (type === 'clang') { tone('triangle', 1250, 1190, 0.25, 0.002, 0.35); tone('sine', 1870, 1800, 0.18, 0.002, 0.3); tone('sine', 2950, 2900, 0.1, 0.002, 0.2); noise(4000, 2000, 2, 0.3, 0.002, 0.06); }
  else if (type === 'parry') { tone('triangle', 1500, 1450, 0.3, 0.002, 0.6); tone('sine', 2250, 2200, 0.22, 0.002, 0.5); tone('sine', 750, 740, 0.15, 0.002, 0.5); }
  else if (type === 'throw') noise(2500, 5000, 3, 0.25, 0.01, 0.08);
  else if (type === 'hurt') { tone('sawtooth', 220, 70, 0.25, 0.005, 0.22); noise(1200, 300, 0.7, 0.4, 0.003, 0.15, 'lowpass'); }
  else if (type === 'death') { tone('sawtooth', 300, 40, 0.25, 0.01, 0.6); }
  else if (type === 'jump') noise(400, 900, 0.8, 0.2, 0.01, 0.08, 'lowpass');
  else if (type === 'gong') { tone('sine', 110, 100, 0.4, 0.01, 1.6); tone('sine', 220, 205, 0.2, 0.01, 1.2); tone('sine', 331, 320, 0.1, 0.01, 0.9); }
}

/* ============================================================ background */
// Ảnh nền gốc 1672x941 -> 1279x720. Cảnh xa trôi chậm (lật gương nối dài); dải đường + vách đá
// giữ nguyên đoạn đầu rồi lặp gương đoạn giữa (x 560-1360 ảnh gốc) để liền mạch.
function buildBG2(far, band) {
  const k = 720 / 941;
  let [c, g] = mk(far.width * 2, H);
  g.drawImage(far, 0, 0); g.save(); g.translate(far.width * 2, 0); g.scale(-1, 1); g.drawImage(far, 0, 0); g.restore();
  BG.far = c;
  const total = WORLD_END + W + 40, a = 560 * k, b = 1360 * k, tw = b - a;
  [c, g] = mk(Math.ceil(total), band.height);
  g.drawImage(band, 0, 0, b, band.height, 0, 0, b, band.height);
  let x = b, n = 0;
  while (x < total) {
    if (n % 2 === 0) { g.save(); g.translate(x + tw, 0); g.scale(-1, 1); g.drawImage(band, a, 0, tw, band.height, 0, 0, tw, band.height); g.restore(); }
    else g.drawImage(band, a, 0, tw, band.height, x, 0, tw, band.height);
    x += tw; n++;
  }
  BG.band = c; BG.bandY = Math.round(672 * k);
}
// nền dài nối liền 2 mép: lớp xa trôi chậm (parallax), dải đường + vách đá trôi theo nhân vật
function buildBG3(img, base) {
  BG.far = img; BG.tw = img.width;
  const y0 = 452, fe = 14; img = base || img;
  const [c, g] = mk(img.width, H - y0 + fe);
  g.drawImage(img, 0, y0 - fe, img.width, H - y0 + fe, 0, 0, img.width, H - y0 + fe);
  g.globalCompositeOperation = 'destination-in';
  const gr = g.createLinearGradient(0, 0, 0, fe); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, 0, img.width, fe); g.fillStyle = '#000'; g.fillRect(0, fe, img.width, c.height);
  BG.band = c; BG.bandY = y0 - fe;
}
// nền v4 (build_bg4.py): các cảnh vẽ sẵn nối liền, cắt ô 2048px, cuộn 1:1 theo camera
function drawTiles(g, y0, y1) {
  for (let k = 0; k < S.bg4.tiles.length; k++) {
    const [, tx, tw] = S.bg4.tiles[k], sx = tx - camX; if (sx > W || sx + tw < 0) continue;
    const a = Math.max(0, -sx), b = Math.min(tw, W - sx); g.drawImage(BG.tiles[k], a, y0, b - a, y1 - y0, Math.round(sx + a), y0, b - a, y1 - y0);
  }
}
// mặt nước: lớp nước tách sẵn (giữ nguyên nét vẽ) được vẽ lại theo từng dải ngang lệch nhẹ -> gợn sóng dập dềnh;
// gần chân trời gần như đứng yên, càng gần người xem càng gợn rõ
function drawWater(g, yMin) {
  if (!BG.water) return;
  const t = clock;
  for (let k = 0; k < S.bg4.water.length; k++) {
    const [, tx, tw, y0] = S.bg4.water[k], sx = tx - camX; if (sx > W || sx + tw < 0) continue;
    const im = BG.water[k], a = Math.max(0, -sx), b = Math.min(tw, W - sx);
    for (let y = Math.max(y0, yMin || 0); y < H; y += 3) {
      const d = clamp((y - 400) / 320, 0, 1), amp = 0.5 + 3.2 * d;
      const dx = amp * (Math.sin(y * 0.13 - t * 2.1) + 0.45 * Math.sin(y * 0.051 + t * 1.3));
      const sy = y - y0, h = Math.min(3, H - y);
      g.drawImage(im, a, sy, b - a, h, Math.round(sx + a + dx), y + Math.round(Math.sin(y * 0.07 + t * 1.7) * d * 0.8), b - a, h);
    }
  }
}
// lớp che phía trước của cầu (cột gỗ + lan can thấp mép gần người xem), vẽ đè lên nhân vật
function drawFront() {
  if (!BG.front) return;
  const [, fx, fy] = S.bg4.front, sx = fx - camX;
  if (sx > W || sx + BG.front.width < 0) return;
  ctx.drawImage(BG.front, Math.round(sx), fy);
}
function drawBG4() { drawTiles(ctx, 0, H); drawWater(ctx); drawRiverFront(); }
// ---- đoạn sông có bè (build_river.py): mặt nước lặp, bè nổi dập dềnh, bờ bên kia
const RV = S.river || null;
function raftAt(x) { if (!RV) return null; for (const r of RV.rafts) if (x >= r.x + 55 && x <= r.x + r.w - 55) return r; return null; }
function solidAt(x) { return !RV || x < RV.pierEnd - 12 || x >= RV.bank.solid || !!raftAt(x); }
// độ hạ mặt bè so với mặt đường (bè nổi sát mặt nước); null = nước
function dropAt(x) { if (!RV || x < RV.pierEnd - 12 || x >= RV.bank.solid) return bridgeDrop(x); const r = raftAt(x); return r ? rDrop(r) : null; }
const rDrop = (r) => (RV.raftDrop || 0) - ((r && r.lift) || 0);   // mặt bè thấp hơn mặt đường bao nhiêu (bè cá sấu cao, nổi hơn: lift)
// trên cầu: đi giữa mặt ván (thấp hơn mặt đường một chút) để lan can phía trước che chân; dốc nối 60px ở hai đầu cầu
function bridgeDrop(x) { const B = S.bg4 && S.bg4.bridge, d = (S.bg4 && S.bg4.bridgeDrop) || 0; if (!B || !d) return 0; const t = Math.min(x - B[0], B[1] - x); return t <= 0 ? 0 : d * Math.min(1, t / 60); }
const hz = (e) => e.z - (e.base || 0);       // độ cao thật so với mặt đường
// bè có chút vật lý: lò xo dọc (người nhảy lên -> bè chìm xuống rồi nhấp nhô tắt dần), nghiêng theo chỗ người đứng
function bobOf(r) { return r ? Math.sin(clock * 1.6 + (r.x0 ?? r.x) * 0.0013) * 4.5 + (r.dy || 0) : 0; }
function bobAt(x) { const r = raftAt(x); return r ? bobOf(r) + (r.tilt || 0) * (x - r.x - r.w / 2) : 0; }
// lực dồn xuống bè (nhảy lên / đáp xuống / dậm): bè chìm xuống, nghiêng về phía chỗ dẫm (càng xa giữa bè càng nghiêng), nước dưới bè té ra
function raftKick(x, vz) {
  const r = raftAt(x); if (!r) return;
  const lv = clamp((x - r.x - r.w / 2) / (r.w / 2), -1, 1), s = clamp(-vz / ST_V, 0.15, 1);
  r.vy = (r.vy || 0) + Math.min(240, -vz * 0.14);
  r.vt = (r.vt || 0) + lv * Math.min(1.7, -vz * 0.001);   // dậm mạnh ở mép: nghiêng ~5°, rồi lắc qua lại tắt dần
  raftBurst(r, s, lv);
}
// ===== SÓNG GHÉP THEO CHUYỂN ĐỘNG =====
// Không làm sóng riêng cho từng động tác: vật nào trong nước chuyển động thì phát ra các mảnh sóng một lần (sinh ra rồi tan, nằm lại tại chỗ),
// to/nhỏ và dày/thưa theo cường độ chuyển động I (0..1). Đứng yên (I < MIN) thì không có sóng.
// 3 tầng sóng: nhỏ / vừa / to, mỗi tầng nhiều biến thể -> chọn ngẫu nhiên cho tự nhiên. I chọn tầng (có xê dịch ngẫu nhiên giữa 2 tầng kề) và cỡ trong tầng.
// back: mảnh sóng chạy ra xa chỗ sinh bao nhiêu (px trong sheet) -> tâm ô lệch theo hướng sóng chạy. Thêm biến thể: chỉ cần thêm dòng vào tầng.
const WV = {
  tiers: [
    // cỡ (sc) canh theo chiều cao thật của từng sheet để các biến thể cùng tầng cao ngang nhau
    [{ nm: 'fxwsmall', sc: [0.35, 0.75] }, { nm: 'fxwsmall2', sc: [0.35, 0.72] }, { nm: 'fxwsmall3', sc: [0.25, 0.5] }, { nm: 'fxwwake', sc: [0.3, 0.6] }, { nm: 'fxwsmall4', sc: [0.3, 0.6] }],   // nhỏ: gợn, lăn tăn, vệt bọt, đuôi sóng
    [{ nm: 'fxwmid1', sc: [0.55, 0.9] }, { nm: 'fxwmid2', sc: [0.5, 0.85] }, { nm: 'fxwmid3', sc: [0.65, 1.05] }, { nm: 'fxraftlap', sc: [0.5, 0.85], back: 110 }, { nm: 'fxwmid4', sc: [0.5, 0.85] }, { nm: 'fxwmid5', sc: [0.5, 0.85] }],   // vừa: sóng lăn, tràn bọt, hai ngọn, sóng vỗ
    [{ nm: 'fxwbig', sc: [0.38, 0.78] }, { nm: 'fxwbig2', sc: [0.42, 0.85] }, { nm: 'fxwbig3', sc: [0.4, 0.8] }, { nm: 'fxwbig4', sc: [0.4, 0.8] }],   // to: sóng cuộn vỡ bọt, dồn nước thấp rộng
  ],
  radial: [{ nm: 'fxwring2', sc: [0.3, 0.8] }],   // vòng loang (nước bị nhấn tại chỗ); vòng elip fxwring đã bỏ hẳn (không hợp)
  spray: [{ nm: 'fxwstroke', sc: [0.4, 0.8], fps: 22, dir: -1 }, { nm: 'fxwspray2', sc: [0.4, 0.75], fps: 22, dir: 1 }], MIN: 0.05,   // dir: hướng nước té trong sheet (-1 sang trái)
};
// luân phiên biến thể: mỗi tầng có một "túi" xáo trộn, rút lần lượt hết túi mới xáo lại (không lặp cùng mảnh liên tiếp) -> đều tay mà vẫn ngẫu nhiên
const WBAG = {};
function pickVar(key, list) {
  let b = WBAG[key];
  if (!b || !b.q.length) { const q = list.slice().sort(() => Math.random() - 0.5); if (b && q.length > 1 && q[0] === b.last) q.push(q.shift()); b = WBAG[key] = { q, last: b && b.last }; }
  const v = b.q.shift(); b.last = v; return v;
}
// kind: 'push' = nước bị đẩy ngang (bơi, quay người, đầu bè) -> sóng chạy theo dir; 'radial' = nước bị nhấn lên/xuống tại chỗ (nhún, chìm/nổi, rơi) -> vòng sóng loang đều
function waveBit(x, I, dir, kind = 'push') {   // 'bow': sóng mũi khi bơi tới (như 'push', bọt để lại là bọt dồn T)
  if (!RV || I < WV.MIN) return;
  const y = GROUND + RV.waterTop + 8;
  if (kind === 'radial') {
    const L = WV.radial.filter((v) => S[v.nm]); if (!L.length) return;
    const v = pickVar('radial', L), sc = (v.sc[0] + (v.sc[1] - v.sc[0]) * clamp(I, 0, 1)) * rand(0.88, 1.12);
    parts.push({ k: 'fx', nm: v.nm, x, y, vx: 0, vy: 0, l: 0, m: S[v.nm].count / (v.fps || 17) * rand(0.9, 1.15), sc, fl: Math.random() < 0.5 ? 1 : -1, still: 1 }); foamBit(x, I * 0.8, foamOf(I * 0.8)); return;
  }
  const T = WV.tiers.map((t) => t.filter((v) => S[v.nm])), f = clamp(I * 3 + rand(-0.4, 0.4), 0, 2.999);
  let k = Math.floor(f); if (!T[k].length) { const alt = [k - 1, k + 1, k - 2, k + 2].find((q) => T[q] && T[q].length); if (alt == null) return; k = alt; }
  const v = pickVar('t' + k, T[k]), t = clamp(f - Math.floor(f), 0, 1);
  const sc = (v.sc[0] + (v.sc[1] - v.sc[0]) * t) * rand(0.88, 1.12), fl = dir || (Math.random() < 0.5 ? 1 : -1);
  parts.push({ k: 'fx', nm: v.nm, x: x + fl * (v.back || 0) * sc, y, vx: 0, vy: 0, l: 0, m: S[v.nm].count / (v.fps || 18) * rand(0.9, 1.15), sc, fl, still: 1 });
  if (kind === 'bow' && dir && I >= FOAM.tMin) foamBit(x - dir * rand(10, 30), (I - FOAM.tMin) / (0.6 - FOAM.tMin), 'T', dir);   // sóng mũi vỡ: bọt dồn ngay trước mũi
  else foamBit(x + fl * rand(0, 20), I, foamOf(I), fl);
  const SP = WV.spray.filter((v) => S[v.nm]);
  if (SP.length && I > 0.8 && Math.random() < 0.35) { const q = (I - 0.8) / 0.2, w = pickVar('spray', SP); parts.push({ k: 'fx', nm: w.nm, x, y, vx: 0, vy: 0, l: 0, m: S[w.nm].count / w.fps, sc: (w.sc[0] + (w.sc[1] - w.sc[0]) * q) * rand(0.85, 1.15), fl: fl * w.dir, still: 1 }); }   // rất mạnh: thêm nước té lên theo hướng sóng
}
function waveEmit(o, key, I, dt, at) {   // phát mảnh sóng đều theo cường độ: càng mạnh càng dày; at() -> [x, dir, kind]
  if (I < WV.MIN) { o[key] = 0; return; }
  o[key] = (o[key] || 0) + dt * (2 + 9 * I);
  while (o[key] >= 1) { o[key] -= rand(0.7, 1.3); const [x, d, kd] = at(); waveBit(x, I, d, kd); }
}
// ===== BỌT (sheet fxfoam<nhóm><số>, build_foam.py): SÓNG VỠ ĐỂ LẠI BỌT, BỌT TAN DẦN =====
// Bọt không tự sinh: mỗi mảnh sóng (waveBit) để lại một mảnh bọt tại chỗ, hiện ra ngay sau khi sóng vỡ rồi tan dần, nằm lại khi thân đi qua.
// Sóng nhỏ -> bọt nhóm S, vừa -> V (dải dài), mạnh -> M (mảng dày); sóng mũi khi bơi tới -> T (bọt dồn trước mũi, sheet: thân bên trái).
// Thân chỉ chuyển động khẽ (nhấp nhô, xác nổi, đứng đạp nước): không thấy sóng nhưng vẫn lác đác bọt nhẹ nhóm N (foamLight).
// Mỗi nhóm nhiều biến thể vẽ khác nhau -> rút ngẫu nhiên. Thêm biến thể: thêm tên vào nhóm (sheet chưa có thì tự bỏ qua).
const FOAM = { N: ['fxfoamN1', 'fxfoamN2', 'fxfoamN3', 'fxfoamN4'], S: ['fxfoamS1', 'fxfoamS2'], V: ['fxfoamV1', 'fxfoamV2', 'fxfoamV3'], M: ['fxfoamM1', 'fxfoamM2', 'fxfoamM3'], T: ['fxfoamT1', 'fxfoamT2'],
  sc: { N: [0.26, 0.38], S: [0.28, 0.4], V: [0.38, 0.55], M: [0.42, 0.62], T: [0.32, 0.55] },   // cỡ theo cường độ sóng (nhẹ nhỏ, mạnh to)
  cut: [0.3, 0.6], tMin: 0.2, fps: 11, delay: [0.06, 0.18], dy: 6, light: 0.7 };   // cut: ngưỡng cường độ S|V|M; fps: tan chậm (~2.5 s); delay: hiện ra sau khi sóng vỡ; light: mảnh N / giây / 100px thân
function foamBit(x, I, g, fl) {
  if (!RV) return; const L = FOAM[g].filter((nm) => S[nm]); if (!L.length) return;
  const nm = pickVar('foam' + g, L), [a, b] = FOAM.sc[g], c = FOAM.cut;
  const t = clamp(g === 'S' ? I / c[0] : g === 'V' ? (I - c[0]) / (c[1] - c[0]) : g === 'M' ? (I - c[1]) / (1 - c[1]) : I, 0, 1);
  parts.push({ k: 'fx', nm, x, y: GROUND + RV.waterTop + FOAM.dy, vx: 0, vy: 0, l: -rand(FOAM.delay[0], FOAM.delay[1]), m: S[nm].count / FOAM.fps * rand(0.9, 1.15),
    sc: (a + (b - a) * t) * rand(0.9, 1.1), fl: fl || (Math.random() < 0.5 ? 1 : -1), still: 1 });
}
const foamOf = (I) => (I < FOAM.cut[0] ? 'S' : I < FOAM.cut[1] ? 'V' : 'M');
function foamLight(o, x, half, dt, a = 1) {   // thân chuyển động khẽ: lác đác bọt nhẹ dọc đoạn thân chạm nước (a: 0..1 mức chuyển động khẽ)
  if (!RV || a <= 0 || x + half < camX - 200 || x - half > camX + W + 200) { o.fN = 0; return; }
  o.fN = (o.fN || rand(0, 1)) + dt * FOAM.light * (2 * half / 100) * a;
  while (o.fN >= 1) { o.fN -= rand(0.7, 1.3); foamBit(x + rand(-half, half), rand(0.2, 0.8) * a, 'N'); }
}
// mặt nước còn xao động sau cú rơi xuống / nhảy lên / dậm: sheet chính giữ nguyên, quanh đó sóng phụ lan ra xa dần và yếu dần
const WDIST = [];
function waterDisturb(x, I0, dur = 1.3) { WDIST.push({ x, I0: I0 * 0.85, t: -0.12, dur }); }   // ×0.85: dịu bớt một chút   // chậm một nhịp: sóng phụ nổi lên khi sóng của sheet chính bắt đầu loang
function updWaterDist(dt) {
  for (let i = WDIST.length - 1; i >= 0; i--) {
    const d = WDIST[i]; d.t += dt; if (d.t < 0) continue; if (d.t >= d.dur) { WDIST.splice(i, 1); continue; }
    const u = d.t / d.dur, I = d.I0 * Math.pow(1 - u, 1.4), R = 70 + 230 * Math.sqrt(u);   // vành xao động lan ra ngoài
    waveEmit(d, 'e', I, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1; return [d.x + sd * R * rand(0.75, 1.05), sd, 'push']; });
    if (u < 0.5) waveEmit(d, 'r', I * 0.8 * (1 - 2 * u), dt * 0.35, () => [d.x + rand(-25, 25), 0, 'radial']);   // nước dồn xuống chỗ rơi: vài vòng loang ở giữa lúc đầu
  }
}
// ===== LỰC NƯỚC ĐẨY BÈ + LÁ =====
// cú tác động mạnh vào nước (rơi, nhảy lên, dậm, chém) đẩy nước ra xa -> bè trôi ra xa chỗ đó (càng gần càng mạnh), nước cản nên chậm dần.
// Bè buộc dây neo lỏng (giả định): trôi xa tối đa ~RD.max px khỏi chỗ cũ, rồi rất chậm dạt về -> màn chơi không bị kẹt. Người đứng trên bè trôi theo.
const RD = { R: 620, k: 195, drag: 0.85, home: 0.12, max: 230 };
function waterForce(x, F, kb = 1) {   // kb: hệ số đẩy mảnh bè vỡ   // F ~ 0..1.4 (rơi nhẹ ~0.4, dậm ~1, chém gồng đủ ~1.4)
  if (!RV) return;
  pushLeaves(x, GROUND + RV.waterTop + 10, 220 + 230 * F, 65 + 145 * F); pushBits(x, 220 + 230 * F, (65 + 145 * F) * kb);
  for (const r of RV.rafts) {
    if (x > r.x && x < r.x + r.w) continue;                    // tác động ngay trên bè: lực dồn xuống (raftKick), không đẩy ngang
    const d = x < r.x ? r.x - x : x - r.x - r.w; if (d > RD.R) continue;
    const u = 1 - d / RD.R; r.vxr = (r.vxr || 0) + (x < r.x ? 1 : -1) * RD.k * F * u * u;
    r.vt = (r.vt || 0) + (x < r.x ? 1 : -1) * 0.25 * F * u;     // sóng đập vào cạnh bè: lắc nhẹ
  }
  for (const e of enemies) {                                      // xác nổi: bị sóng đẩy trôi ra như bè nhưng nặng nề hơn (đẩy ít hơn, hãm nhanh hơn)
    if (!(e.wn || e.croc) || e.state !== 'dead') continue;
    const d = Math.abs(e.x - x); if (d > RD.R) continue;
    const u = 1 - d / RD.R; e.vx += (Math.sign(e.x - x) || (Math.random() < 0.5 ? 1 : -1)) * CORPSE_W.k * F * u * u;
  }
}
const CORPSE_W = { k: 95, drag: 1.25 };   // bè: k 195, drag 0.85
function raftDrift(r, dt) {
  if (r.x0 == null) r.x0 = r.x;
  const off = r.x - r.x0; let v = r.vxr || 0;
  v += -off * RD.home * dt;                                       // dây neo kéo về rất chậm
  if (Math.abs(off) > RD.max * 0.7 && Math.sign(v) === Math.sign(off)) v *= Math.exp(-6 * (Math.abs(off) / RD.max - 0.7) * dt * 10);   // căng dây: hãm lại gần giới hạn
  v *= Math.exp(-RD.drag * dt);
  let nx = clamp(r.x + v * dt, r.x0 - RD.max, r.x0 + RD.max); if (nx !== r.x + v * dt) v = 0;
  nx = clamp(nx, RV.pierEnd + 20, RV.bank.solid - r.w - 20);
  const dx = nx - r.x; r.vxr = Math.abs(v) < 0.5 && Math.abs(off) < 0.5 ? 0 : v;
  if (!dx) return;
  for (const e of [P, ...enemies]) if (!e.wet && raftAt(e.x) === r && (e.base || 0) > 0 && hz(e) < 30) e.x += dx;   // người trên bè trôi theo
  for (const c of [P, ...enemies]) if (c.safeX && raftAt(c.safeX) === r) c.safeX += dx;
  if (P.wet && P.cling === r) P.x += dx;   // đang bám / đẩy: đi theo bè
  r.x = nx;
  if (onScreenR(r) && Math.abs(v) > 12) { const sd = Math.sign(v), I = clamp(Math.abs(v) / 260, 0, 0.8);   // bè trôi: sóng mũi phía trước, đuôi sóng phía sau
    waveEmit(r, 'wDF', I, dt, () => [sd > 0 ? r.x + r.w - rand(0, 30) : r.x + rand(0, 30), sd]);
    waveEmit(r, 'wDB', I * 0.6, dt, () => [sd > 0 ? r.x + rand(-20, 40) : r.x + r.w - rand(-20, 40), 0]); }
}
// biến thể sheet chính (fxwjump, fxwjump2, fxwjump3...): thêm file là tự vào vòng random, không lặp liên tiếp
// biến thể chỉ để random, KHÔNG làm lố hơn bản gốc: biến thể nào vẽ cao hơn bản gốc thì thu nhỏ về bằng chiều cao bản gốc (đo trên sheet), không phóng to bản nào
const MAIN_K = { fxwfall3: 0.76, fxwjump3: 0.96 };
const mainK = (nm) => MAIN_K[nm] || 1;
function mainVar(base) { const L = Object.keys(S).filter((k) => k === base || (k.startsWith(base) && /^\d+$/.test(k.slice(base.length)))); return L.length ? pickVar('m_' + base, L) : null; }
const onScreenR = (r) => r.x - camX < W + 80 && r.x + r.w - camX > -80;
function raftBurst(r, s, lv) {   // lúc va chạm (nhảy lên / đáp / dẫm): một loạt mảnh sóng ngay lập tức, đầu bè bị dẫm mạnh hơn
  if (!onScreenR(r)) return;
  for (const sd of [-1, 1]) { const I = clamp(s * (1 + 0.6 * sd * lv), 0, 1); for (let i = 0, n = Math.round(1 + 3 * I); i < n; i++) waveBit(sd < 0 ? r.x + rand(0, 40) : r.x + r.w - rand(0, 40), I, sd); }
  for (let i = 0, n = Math.round(1 + 3 * s); i < n; i++) waveBit(r.x + rand(30, r.w - 30), s * 0.6, 0);
}
function updRafts(dt) {
  if (!RV) return;
  updDebris(dt);
  for (const r of RV.rafts) {
    let load = 0, mom = 0;
    for (const e of [P, ...enemies]) if ((e.base || 0) > 0 && hz(e) > -(e.base) - 1 && e.z <= 1 && raftAt(e.x) === r && !e.wet) { const w = e === P ? 1 : (e.scale || 1); load += w; mom += w * (e.x - r.x - r.w / 2) / (r.w / 2); }
    if (CROC && CROC.onR && r.croc) { load += 3; }   // cá sấu nằm trên bè: bè chìm thêm
    if (P.wet && P.cling === r) { load += CLG.load; mom += CLG.load * clamp((P.x - r.x - r.w / 2) / (r.w / 2), -1, 1); }   // Nam bám mép bè: đè 1 phần sức nặng lên mép đó
    const eq = load * 3.5, teq = mom * 0.03;              // chìm thêm ~3.5px mỗi người; nghiêng nhẹ về phía người đứng
    r.dy = r.dy || 0; r.vy = r.vy || 0; r.tilt = r.tilt || 0; r.vt = r.vt || 0;
    r.vy += (-(r.dy - eq) * 55 - r.vy * 3.6) * dt; r.dy += r.vy * dt;
    r.vt += (-(r.tilt - teq) * 40 - r.vt * 5) * dt; r.tilt += r.vt * dt;
    raftDrift(r, dt);
    if (onScreenR(r)) {   // sóng theo chuyển động của bè: mỗi đầu bè theo tốc độ chìm/nổi của đầu đó (chìm đẩy nước mạnh hơn nổi); nhấp nhô nhẹ lúc yên quá chậm -> không có sóng
      const bobV = Math.cos(clock * 1.6 + (r.x0 ?? r.x) * 0.0013) * 4.5 * 1.6;
      for (const sd of [-1, 1]) { const v = r.vy + bobV + sd * r.vt * r.w / 2; waveEmit(r, sd < 0 ? 'wL' : 'wR', clamp(Math.abs(v) / 170, 0, 1) * (v > 0 ? 1 : 0.6), dt, () => [sd < 0 ? r.x + rand(0, 35) : r.x + r.w - rand(0, 35), sd, Math.random() < 0.2 ? 'radial' : 'push']); }
      waveEmit(r, 'wM', clamp(Math.abs(r.vy) / 220, 0, 1) * 0.7, dt, () => [r.x + rand(30, r.w - 30), 0]);
    }
  }
}
// mặt đường không có bụi đất: trên cầu gỗ và trên bè
function dusty(x) { const B = S.bg4 && S.bg4.bridge; if (B && x > B[0] && x < B[1]) return false; return dropAt(x) === 0; }
function drawRiverFront() {   // bè và bờ (sau lớp mặt đường)
  if (!RV || camX + W < RV.pierEnd) return;
  for (const r of RV.rafts) { const sx = r.x - camX; if (sx > W || sx + r.w < 0) continue; ctx.save(); ctx.translate(sx + r.w / 2, GROUND + rDrop(r) + bobOf(r)); ctx.rotate(r.tilt || 0);
    const bf = r.brk && S.raftbreak ? r.brk.cf : -1;   // cá sấu đang ngoi lên cắn bè: vẽ bè theo sheet bè vỡ, cùng khung với cá sấu
    if (bf >= 0) drawSprite('raftbreak', 'a', Math.floor(bf), 0, 0, 1, 1, 0, 1, null);
    if (bf < 3) { ctx.globalAlpha = bf < 0 ? 1 : 1 - bf / 3; ctx.drawImage(IMG[r.nm], -r.w / 2, -r.ay, r.w, r.h); }   // hoà từ bè thường sang sheet bè vỡ
    ctx.restore(); }
  for (const d of DEBRIS) {   // bè vỡ: chạy nốt anim (cùng nhịp cá sấu), xong thì hoà sang các mảnh rời trôi (BITS)
    const sx = d.x - camX; if (sx < -400 || sx > W + 400) continue;
    ctx.save(); ctx.translate(sx, d.y); drawSprite('raftbreak', 'a', Math.floor(d.f), 0, 0, 1, 1, 0, d.split ? clamp(1 - d.t / BIT.fade, 0, 1) : 1, null); ctx.restore(); }
  drawBits(false);
}
// nước quanh bè (như ảnh mẫu): bóng phản chiếu lăn tăn, vòng gợn toả ra, viền bọt trắng sát mép gỗ
function drawRaftWater() {
  if (!RV) return;
  const wl = GROUND + RV.waterTop + 10;
  for (const r of RV.rafts) {
    const sx = r.x - camX; if (sx > W + 80 || sx + r.w < -80) continue;
    const img = IMG[r.nm], yR = GROUND + rDrop(r) + bobOf(r) - r.ay, cx = sx + r.w / 2;
    // bóng phản chiếu: lật quanh mặt nước, cắt dải 3px lệch theo sóng, nhạt dần
    const ky = img.height / r.h;
    for (let y = 0; y < 70; y += 3) {
      const srcY = (2 * wl - (wl + y) - yR) * ky; if (srcY < 0 || srcY >= img.height) continue;
      const dx = Math.sin(y * 0.35 - clock * 3) * (1.5 + y * 0.05);
      ctx.globalAlpha = 0.3 * (1 - y / 70); ctx.drawImage(img, 0, srcY, img.width, 3 * ky, sx + dx, wl + y, r.w, 3);
    }
    ctx.globalAlpha = 1; ctx.lineCap = 'round';
    // (bỏ vòng gợn toả đều: sóng giờ chỉ có khi bè chuyển động)
    // bọt trắng sát mép gỗ: chuỗi vệt bọt nhỏ không đều, trôi nhẹ; hai đầu bè bọt dày hơn
    ctx.fillStyle = '#fff';
    for (let k = 0, x = -14; x < r.w + 14; k++, x += 9) {
      const n = Math.sin(k * 12.9898) * 43758.5453, rnd = n - Math.floor(n), end = Math.max(0, 1 - Math.min(x + 14, r.w + 14 - x) / 60);
      const a = (0.35 + 0.45 * rnd) * (0.75 + 0.25 * Math.sin(clock * 2.2 + k * 1.7)) + end * 0.25;
      const fy = wl + 1 + Math.sin(clock * 1.8 + k * 0.9) * 1.5 + (rnd - 0.5) * 3;
      ctx.globalAlpha = Math.min(0.9, a); ctx.beginPath(); ctx.ellipse(sx + x + Math.sin(clock + k) * 2, fy, 5 + rnd * 7 + end * 6, 1.6 + rnd * 1.4 + end * 1.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
function drawWaterLip() {   // vẽ lại mặt nước của nền (mờ) phủ lên phần chìm của bè / người rơi xuống sông
  if (!RV || camX + W < RV.pierEnd || camX > RV.bank.solid) { drawParts('water'); return; }
  const y0 = GROUND + RV.waterTop + 10, a = Math.max(0, RV.pierEnd - 80 - camX), b = Math.min(W, RV.bank.solid - 40 - camX);
  if (b <= a) { drawParts('water'); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(a, y0, b - a, H - y0); ctx.clip(); ctx.globalAlpha = 0.72; drawWater(ctx, y0); ctx.restore(); drawParts('water');   // té nước nằm sau đá phía trước; chỉ lớp nước (đá/bờ trong nền không được phủ mờ lên người)
  // đá/bờ ở gần người xem hơn người bơi: vẽ đè trọn khối đá (tách sẵn theo chiều sâu, build_rivfront.py)
  // chỉ quanh người đang dưới nước (người đứng trên bến/bờ không bị đá che)
  const F = RV.front, sw = [P, ...enemies].filter((e) => (e.wet || overWater(e.x)) && !e.carried);   // ở trong mặt phẳng sông (dưới nước hoặc đang bay trên mặt nước)
  if (F && IMG.rivfront && sw.length) { ctx.save(); ctx.beginPath(); for (const e of sw) ctx.rect(e.x - camX - 170, 0, 340, H); ctx.clip(); ctx.drawImage(IMG.rivfront, Math.round(F.x - camX), F.y); ctx.restore(); }
}
function wjumpFx(x) {   // nhảy khỏi mặt nước: nước kéo theo người rồi rơi lại, sóng loang
  const nm = mainVar('fxwjump'); if (!nm) { splash(x, 0.7); return; }
  waterForce(x, 0.3);
  parts.push({ k: 'fx', nm, x, y: GROUND + RV.waterTop + 8, vx: 0, vy: 0, l: 0, m: S[nm].count / 24, sc: 1.1 * mainK(nm), still: 1, fl: Math.random() < 0.5 ? 1 : -1 });
  waterDisturb(x, 0.5, 1.1);
}
// nước quanh Nam khi đang nổi: ghép mảnh sóng theo chuyển động (waveEmit), không có sóng riêng cho từng động tác
//  - bơi: sóng mũi phía trước + đuôi sóng phía sau, to/dày theo tốc độ; té nước theo nhịp quạt tay (fxwstroke), cỡ theo tốc độ
//  - bơi đứng: tay chân đạp nhẹ -> gợn nhỏ hai bên, mạnh lên theo nhịp nhún
//  - quay người: thân xoay -> sóng hai bên mạnh dần rồi yếu dần theo khung quay
const SWW = { stroke: [8, 24], strokeSc: 0.5 };
const SWSL = { hit: [7, 10], range: [-10, 195], dmg: 1, kb: 220, arc: [170, -5, 150, 28] };   // Nam chém khi bơi (sheet swim 'slash')
function swimWater(p, dt, mv, prevF, turning) {
  if (!S.fxwwake || p.dip || p.state === 'dead') return;
  const u = clamp(Math.abs(p.vx) / (SPEED * SWIM_K), 0, 1), f = p.face, side = () => (Math.random() < 0.5 ? -1 : 1);
  if (p.anim === 'swim' && S.fxwstroke && u > 0.15 && p.frame !== prevF) for (const k of SWW.stroke) if (prevF < k && p.frame >= k || (prevF > p.frame && k <= p.frame))
    parts.push({ k: 'fx', nm: 'fxwstroke', x: p.x + f * 52, y: GROUND + RV.waterTop + 8, vx: 0, vy: 0, l: 0, m: S.fxwstroke.count / 22, sc: SWW.strokeSc * (0.4 + 0.6 * u) * rand(0.92, 1.08), fl: f, still: 1 });   // té nước theo nhịp quạt tay, nhẹ khi bơi chậm
  const mf = Math.sign(p.vx) || f;
  waveEmit(p, 'wBow', u * 0.45, dt, () => [p.x + mf * rand(50, 80), mf, 'bow']);                       // sóng mũi trước ngực
  waveEmit(p, 'wWake', u * 0.33, dt, () => [p.x - mf * rand(50, 100), 0]);                        // đuôi sóng phía sau
  let It = 0;
  if (turning) { const n = S.swim.anims[p.anim].count; It = 0.55 * Math.sin(Math.PI * clamp(p.frame / (n - 1), 0, 1)); }   // quay người
  else if (p.anim === 'idle') It = (0.1 + 0.12 * Math.abs(Math.sin(Math.PI * p.frame / 15))) * (1 - u);                    // bơi đứng: đạp nhẹ, theo nhịp nhún (2 nhịp / 30 khung)
  waveEmit(p, 'wSide', It, dt, () => { const sd = side(); return [p.x + sd * rand(18, 58), sd]; });
  if (p.anim === 'idle' && !turning) waveEmit(p, 'wBob', It * 2.2, dt * 0.18, () => [p.x + rand(-5, 5), 0, 'radial']);   // nhún lên xuống tại chỗ: vòng sóng loang
  foamLight(p, p.x, FOAMB.nam, dt, 1 - u);   // đứng đạp nước / bơi chậm: lác đác bọt nhẹ quanh ngực
}
const FOAMB = { nam: 45, wn: 45, cn: 40, corpse: 60, croc: 0.85 };   // nửa bề ngang thân chạm nước (px) cho bọt nhẹ; croc: × KR.half
function splash(x, big = 1) {
  waterForce(x, 0.4 * big);   // té nước hất lá, đẩy bè
  sfx('land'); const fnm = mainVar('fxwfall');
  if (fnm) { parts.push({ k: 'fx', nm: fnm, x, y: GROUND + RV.waterTop + 8, vx: 0, vy: 0, l: 0, m: S[fnm].count / 24, fl: Math.random() < 0.5 ? 1 : -1, sc: (0.55 + 0.5 * big) * mainK(fnm), still: 1 }); waterDisturb(x, clamp(0.35 + 0.4 * big, 0, 0.9), 1.3); return; }   // rơi xuống nước: sheet riêng có sẵn giọt + sóng loang
  if (S.fxsplash) parts.push({ k: 'fx', nm: 'fxsplash', x, y: GROUND + RV.waterTop + 10, vx: 0, vy: 0, l: 0, m: S.fxsplash.count / 22, sc: 0.55 + 0.45 * big, still: 1 });   // cột nước vẽ sẵn
  for (let i = 0; i < (S.fxsplash ? 6 : 16) * big; i++) parts.push({ k: 'drop', x: x + rand(-30, 30), y: GROUND + RV.waterTop + 4, vx: rand(-160, 160), vy: -rand(200, 620) * big, l: 0, m: rand(0.5, 0.9), r: rand(2.5, 6) });
  parts.push({ k: 'ripple', x, y: GROUND + RV.waterTop + 8, l: 0, m: 0.9, r: 30 * big });
  parts.push({ k: 'ripple', x, y: GROUND + RV.waterTop + 8, l: -0.2, m: 1.1, r: 50 * big });
}
function tile(img, off, y) { const w = img.width; let x = -(((off % w) + w) % w); for (; x < W; x += w) ctx.drawImage(img, Math.round(x), y); }
// khóm cỏ vẽ tay (frame by frame): khung 0-11 đung đưa theo gió, 12-23 bị gạt rạp rồi bật lại.
// Đặt chồng lên đúng chỗ ảnh nền đã có cỏ (mép trên) và trên gờ rêu (mép dưới).
let TUFTS = [];
function initGrass() {
  // khóm cỏ động chỉ ở đoạn đường đất trong rừng; vị trí + độ cao gốc đo sẵn từ lớp mặt đường (build_bg3.py)
  TUFTS = []; const B = S.bg3; if (!B) return;
  let seed = 11; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const [x, y, f] of B.tufts) TUFTS.push(f ? { nm: 'tuftlow', x, y, sc: 0.55 + R() * 0.25, front: true } : { nm: 'tufttall', x, y, sc: 0.5 + R() * 0.25, front: false });
  for (const t of TUFTS) { t.ph = R() * 12; t.flip = R() < 0.5; t.br = -1; t.dir = 1; t.cd = 0; }
}
function brush(t, dir) { if (t.br < 0 && t.cd <= 0) { t.br = 0; t.dir = dir; } }
function grassKick(x, str, rad = 120) {
  for (const t of TUFTS) { const d = t.x - x; if (Math.abs(d) < rad * Math.min(1, str / 6)) brush(t, Math.sign(d) || 1); }
}
function updGrass(dt) {
  const ents = [P, ...enemies];
  for (const t of TUFTS) {
    if (t.x < camX - 80 || t.x > camX + W + 80) continue;
    t.cd -= dt;
    if (t.br >= 0) { t.br += dt; if (t.br * 22 >= 12) { t.br = -1; t.cd = 0.15; } continue; }
    for (const e of ents) if (e.z < 30 && Math.abs(e.vx) > 70 && Math.abs(e.x - t.x) < 26 + 20 * t.sc) { brush(t, Math.sign(e.vx)); break; }
  }
}
// ---- khóm cỏ cao bên bờ sông (build_grass.py): Nam đi qua thì khom người lách cỏ (sheet gwalk, đi chậm lại),
// cỏ rẽ theo vị trí của Nam (khung 1-12), ra khỏi thì bật về (khung 13-17 rồi 0). Vẽ 2 lớp: nửa trên sau lưng, gốc cỏ trước mặt.
const KH_IN = [-100, 40], KH_SLOW = 0.6, KH_FADE = 0.12, KH_STEP = 9, KH_BACK = 12;
let KH = null, khCv = null;
function initKhom() { const m = S.cokhom; KH = m && IMG.cokhom ? { x: m.x, y: m.y, f: 0, sp: -1 } : null; if (KH && !khCv) { khCv = document.createElement('canvas'); khCv.width = m.cell; khCv.height = m.cellH; } }
function inKhom(x) { return !!KH && x > KH.x + KH_IN[0] && x < KH.x + KH_IN[1] && x < (RV ? RV.pierEnd - 14 : 1e9); }
function updKhom(p, dt) {
  const can = S.gwalk && inKhom(p.x) && p.z <= 0 && !p.wet && (p.state === 'idle' || p.state === 'run' || p.state === 'rstop' || p.state === 'land');
  p.gw = clamp((p.gw || 0) + (can && Math.abs(p.vx) > 20 ? 1 : -1) * dt / KH_FADE, 0, 1);   // đứng lại giữa khóm thì về dáng thủ thế
  if (p.gw > 0) p.gwF = ((p.gwF || 0) + Math.abs(p.vx) * dt / KH_STEP) % S.gwalk.anims.gwalk.count;
  if (!KH) return;
  if (can) { const u = clamp((p.x - KH.x - KH_IN[0]) / (KH_IN[1] - KH_IN[0]), 0, 1), tg = 1 + u * 11; KH.f += (tg - KH.f) * Math.min(1, dt * 10); KH.sp = -1; }
  else if (KH.f > 0 && KH.sp < 0) KH.sp = 0;
  if (KH.sp >= 0) { KH.sp += dt; const k = KH.sp * KH_BACK; if (k >= 5) { KH.f = 0; KH.sp = -1; } else KH.f = 13 + k; }
}
function drawKhom(front) {   // front: chỉ phần gốc (dưới thắt lưng Nam), sau: phần còn lại -> ghép lại đúng 1 khóm
  if (!KH) return; const m = S.cokhom, x = KH.x - camX - m.anchor[0], y = KH.y - m.anchor[1]; if (x > W || x + m.cell < 0) return;
  const g = khCv.getContext('2d'); g.clearRect(0, 0, m.cell, m.cellH);
  const f0 = Math.floor(KH.f), fr = KH.f - f0, f1 = f0 >= 17 ? 0 : f0 + 1, src = (i) => [(i % m.cols) * m.cell, Math.floor(i / m.cols) * m.cellH];
  let [sx, sy] = src(f0); g.globalAlpha = 1; blit(g, IMG.cokhom, false, sx, sy, m.cell, m.cellH, 0, 0, m.cell, m.cellH);
  if (fr > 0.02) { [sx, sy] = src(f1); g.globalAlpha = fr; blit(g, IMG.cokhom, false, sx, sy, m.cell, m.cellH, 0, 0, m.cell, m.cellH); }
  const a = GROUND - 82 - y, b = GROUND - 38 - y, gr = g.createLinearGradient(0, a, 0, b);
  gr.addColorStop(0, front ? 'rgba(0,0,0,0)' : '#000'); gr.addColorStop(1, front ? '#000' : 'rgba(0,0,0,0)');
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, m.cell, m.cellH); g.globalCompositeOperation = 'source-over';
  const sw = front ? [P, ...enemies].filter((e) => (e.wet || overWater(e.x)) && !e.carried) : [];   // người dưới sông ở trước khóm cỏ: lớp gốc cỏ không đè lên họ
  ctx.save(); if (sw.length) { ctx.beginPath(); ctx.rect(0, 0, W, H); for (const e of sw) ctx.rect(e.x - camX - 150, 0, 300, H); ctx.clip('evenodd'); }
  ctx.drawImage(khCv, Math.round(x), Math.round(y)); ctx.restore();
}
/* sóc: 5% mỗi điểm trên đất liền; ngồi/ăn, thấy người thì chạy ngang (xa người) hoặc chạy vào rừng (nhỏ dần, mờ dần) */
// ---- lá phong nổi trên hồ (build_leaves.py): người bơi / té nước tới gần thì lá dạt ra xa, trôi chậm dần
let LEAVES = [];
function initLeaves() { LEAVES = S.leaves && IMG.leaves ? S.leaves.items.map(([sx, sy, w, h, x, y]) => ({ sx, sy, w, h, x, y, vx: 0, vy: 0, r: 0, vr: 0, ph: rand(0, 6) })) : []; }
const LEAF_Y0 = 572, LEAF_Y1 = 716;
function pushLeaves(x, y, R, k) {        // té nước: hất lá ra khỏi điểm (x, y) một chút (k px/s ở tâm), nước cản nên dừng dần
  for (const l of LEAVES) {
    const dx = l.x - x, dy = (l.y - y) * 0.9, d = Math.hypot(dx, dy);
    if (d > R) continue;
    const u = 1 - d / R, nx = d ? dx / d : (Math.random() < 0.5 ? -1 : 1), ny = d ? dy / d : 0;
    l.vx += nx * k * u * u; l.vy += ny * k * 0.25 * u * u; l.vr += (Math.random() - 0.5) * 0.6 * u;
  }
}
// lá không bị "đẩy" trực tiếp: người bơi làm nước quanh mình chảy (dạt ra hai bên + kéo theo một ít),
// lá chỉ bám theo dòng nước đó qua lực cản -> tăng tốc từ từ, chậm hơn người, trôi thêm một quãng ngắn rồi đứng lại
const LEAF_DRAG = 1.1;          // 1/s: lá đuổi theo vận tốc nước (càng nhỏ càng ì)
function updLeaves(dt) {
  if (!LEAVES.length || !RV) return;
  const yl = GROUND + RV.waterTop + 10, x0 = RV.pierEnd + 40, x1 = RV.bank.solid - 40, kd = 1 - Math.exp(-LEAF_DRAG * dt);
  const sw = [P, ...enemies].filter((e) => e.wet && hz(e) < 40);
  for (const l of LEAVES) {
    let wx = 0, wy = 0;
    for (const e of sw) {
      const dx = l.x - e.x, dy = (l.y - yl) * 0.9, d = Math.hypot(dx, dy), R = 190;
      if (d > R) continue;
      const u = 1 - d / R, s = u * u * (3 - 2 * u), nx = d ? dx / d : 1, ny = d ? dy / d : 0;
      const sp = Math.min(1, Math.abs(e.vx) / 120);                 // đứng yên đạp nước nhẹ, bơi thì sóng rẽ mạnh hơn
      wx += (nx * (25 + 50 * sp) + e.vx * 0.3) * s; wy += ny * (10 + 18 * sp) * s;
    }
    l.vx += (wx - l.vx) * kd; l.vy += (wy - l.vy) * kd;
    l.vr += (clamp(wx * 0.004 + wy * 0.006, -0.35, 0.35) - l.vr) * kd;
    l.x += l.vx * dt; l.y += l.vy * dt; l.r += l.vr * dt;
    if (l.y < LEAF_Y0) { l.y = LEAF_Y0; l.vy = 0; } if (l.y > LEAF_Y1) { l.y = LEAF_Y1; l.vy = 0; }
    if (l.x < x0) { l.x = x0; l.vx = 0; } if (l.x > x1) { l.x = x1; l.vx = 0; }
    if (Math.abs(l.vx) > 35 && Math.random() < dt * 1.2) parts.push({ k: 'ripple', x: l.x, y: l.y + 2, l: 0, m: 1.1, r: 12 });
  }
}
function drawLeaves(front) {     // front=false: lá phía sau đường bơi (vẽ trước người); true: lá phía trước (vẽ đè lên phần chìm)
  if (!LEAVES.length) return;
  const yl = GROUND + RV.waterTop + 10, im = IMG.leaves, t = clock;
  for (const l of LEAVES) {
    if ((l.y >= yl) !== front) continue;
    const x = l.x - camX; if (x < -80 || x > W + 80) continue;
    const d = clamp((l.y - 400) / 320, 0, 1), dx = (0.5 + 3.2 * d) * (Math.sin(l.y * 0.13 - t * 2.1) + 0.45 * Math.sin(l.y * 0.051 + t * 1.3));   // lắc theo gợn nước như nền
    ctx.save(); ctx.translate(x + dx, l.y + Math.sin(t * 1.4 + l.ph) * 1.2); ctx.scale(1, 0.45); ctx.rotate(l.r); ctx.scale(1, 1 / 0.45);
    ctx.drawImage(im, l.sx, l.sy, l.w, l.h, -l.w / 2, -l.h / 2, l.w, l.h); ctx.restore();
  }
}
// ---- quạ đậu trên lan can cầu (build_qua.py): người tới gần thì giật mình bay đi, cả đàn bay theo lần lượt
let CROWS = [];
const CROW_RAIL = [4780, 8460], CROW_RAIL_Y = 445;                      // thanh trên cùng lan can phía sau (toạ độ nền)
const CROW_KNOBS = [[4748, 406], [5053, 401], [5582, 397], [6039, 394], [6371, 399], [6869, 398], [7116, 398], [8246, 400]];   // núm đầu cột [x, đỉnh]
const CROW_SCARE = 260;
function initCrows() {
  CROWS = []; if (!S.qua || !S.bg4.bridge) return;
  const spots = [];
  for (const [x, y] of CROW_KNOBS) if (Math.random() < 0.5) spots.push([x, y + 3]);
  for (let i = 0; i < 60 && spots.length < 14; i++) { const x = rand(CROW_RAIL[0], CROW_RAIL[1]); if (spots.every(([sx]) => Math.abs(sx - x) > 75)) spots.push([x, CROW_RAIL_Y]); }
  for (const [x, y] of spots) {
    const c = { x, y, hx: x, hy: y, face: Math.random() < 0.5 ? 1 : -1, st: 'sit', ft: 0, wait: rand(0, 3), vx: 0, vy: 0, delay: -1 };
    crowAct(c); c.f = Math.floor(rand(c.act[1], c.act[2])); CROWS.push(c);
  }
}
// quay đầu: anim turn/turn2 (quay từ phải sang trái, vẽ lật nếu đang nhìn trái), xong mới đổi c.face; chưa có anim thì lật ngay
// các động tác khi đậu: [anim, khung đầu, khung cuối, tỉ lệ chọn]; anim mới (idle3...) có trong sprites thì tự thêm vào
function crowActs() {
  const A = S.qua.anims, L = [['idle', 0, A.idle.count - 1, 4], ['idle2', 0, 11, 2], ['idle2', 12, A.idle2.count - 1, 2]];   // nhìn quanh / rỉa lông / kêu
  for (const k of Object.keys(A)) if (/^idle\d/.test(k) && k !== 'idle2') L.push([k, 0, A[k].count - 1, 2]);
  return L;
}
const CROW_PECK = 'idle5';   // cúi mổ: quạ đậu quanh xác hay làm động tác này
function crowAct(c) {
  const L = crowActs(); if (c.gnd && S.qua.anims[CROW_PECK]) L.push([CROW_PECK, 0, S.qua.anims[CROW_PECK].count - 1, 8]);
  const tot = L.reduce((t, a) => t + a[3], 0); let r = Math.random() * tot, a = L[0];
  for (const x of L) { r -= x[3]; if (r <= 0) { a = x; break; } }
  c.act = a; c.a = a[0]; c.f = a[1]; c.ft = 0; c.sp = rand(0.85, 1.2);     // mỗi lần làm nhanh chậm khác nhau một chút
}
// kiểu bay: climb = độ dốc bay lên, v = hệ số tốc độ, fps = nhịp vỗ cánh đoạn bay, away = bay vào sâu (nhỏ dần rồi mất)
const FLY_STYLE = { fly2: { climb: [1.4, 1.9], v: 0.9 }, fly3: { climb: [0.4, 0.65], fps: 22 }, fly4: { climb: [0.35, 0.6], v: 0.6, away: 1 }, fly5: { climb: [0.7, 1.1], fps: 34 }, fly6: { climb: [0.3, 0.55] } };
function scareCrow(c, dir, delay) { if (c.st !== 'sit' || (c.delay >= 0 && c.delay <= delay)) return; c.delay = delay; c.dir = dir; }
// ---- chém trúng quạ: quạ chết, lông bung ra, xác quạ văng theo hướng chém rồi rơi xuống đất (rơi sông thì chìm)
function hitCrows(A) {
  const fy = GROUND + bobAt(P.x) - hz(P);
  for (const c of CROWS) {
    if (c.st === 'gone' || c.st === 'die' || c.st === 'dead') continue;
    const dx = (c.x - P.x) * P.face, by = c.y - 25 * (c.sc || 1);              // by: giữa thân quạ
    if (dx >= A.range[0] - 35 && dx <= A.range[1] + 30 && by > fy - 290 && by < fy + 10 && (c.sc || 1) > 0.7) killCrow(c, P.face);
  }
}
function killCrow(c, dir) {
  const by = c.y - 25 * (c.sc || 1);
  featherBurst(c.x, by, dir);
  sfx('hit'); burst(c.x, by, dir, 4, false);
  c.df = c.st === 'fly' || c.st === 'back' ? c.f : 9; c.dfa = c.st === 'fly' || c.st === 'back' ? c.fa : 'fly';
  c.st = 'die'; c.dir = dir; c.sc = 1; c.kf = 1; c.kt = 0; if (S.qua.anims.die) c.face = -dir;   // quay mặt về phía người chém, bị hất ngược ra sau c.vx = dir * rand(140, 230) + (c.vx || 0) * 0.3; c.vy = -rand(120, 220); c.rot = 0; c.vr = dir * rand(7, 11);
  c.corpse = null; c.gnd = false; c.dt = 0;
  for (const o of CROWS) if (o !== c && Math.abs(o.x - c.x) < 900) scareCrow(o, Math.sign(o.x - c.x) || 1, 0.05 + Math.abs(o.x - c.x) / 1200 + rand(0, 0.15));   // cả đàn hoảng bay
}
function featherBurst(x, y, dir) {   // lông bung ra khi trúng đòn: văng mạnh theo hướng chém rồi rơi lả tả
  const n = Math.floor(rand(7, 11));
  for (let i = 0; i < n; i++) { dropFeather(x + rand(-10, 10), y + rand(-12, 12), 0); const f = FEATHERS[FEATHERS.length - 1]; if (!f) return; const a = rand(-Math.PI, 0) , v = rand(120, 320); f.vx = Math.cos(a) * v + dir * rand(60, 160); f.vy = Math.sin(a) * v * 0.8; f.spin *= 1.6; }
}
function updDeadCrow(c, dt) {
  c.kt += dt; while (c.kt >= 1 / 16) { c.kt -= 1 / 16; c.kf = c.st === 'dead' ? Math.min(11, Math.max(9, c.kf + 1)) : Math.min(8, c.kf + 1); }   // sheet 'die': 1-2 trúng đòn, 3-8 rơi lộn (giữ 8 tới khi chạm đất), 9-11 nằm
  if (c.st === 'dead') { if (c.sink && (c.sink -= dt * 0.5) <= 0) c.dead = true; return; }
  if (c.thrown) for (const e of enemies) {          // quạ bị ném: trúng ninja đầu tiên thì ninja mất máu, quạ bật ngược rơi xuống
    if (e.state === 'dead' || e.carried) continue; const ey = GROUND + bobAt(e.x) - hz(e);
    if (Math.abs(e.x - c.x) < 55 && c.y > ey - (c.pw ? 262 : 230) && c.y < ey + 10) { const hv = c.pw >= 0.999; c.thrown = false; hitEnemy(e, hv ? QH.dmg : 1, c.dir, 220 + (QH.kb - 220) * (c.pw || 0), hv); if (hv) { hitstop = 0.08; shake = Math.max(shake, 8); } featherBurst(c.x, c.y, c.dir); c.vx *= -0.25; c.vy = Math.min(c.vy, -60); break; }
  }
  if (c.thrown && c.pw) { c.wd = (c.wd || 0) + dt * 60 * c.pw; while (c.wd >= 1) { c.wd -= 1; const sp = Math.hypot(c.vx, c.vy); if (sp > 500) parts.push({ k: 'wind', x: c.x + rand(-10, 10), y: c.y - 25 + rand(-22, 22), vx: c.vx * 0.12, vy: c.vy * 0.12, dx: -c.vx / sp, dy: -c.vy / sp, len: rand(30, 70) * c.pw * sp / 1350, l: 0, m: rand(0.12, 0.22) }); } }   // vệt gió sau quạ bị ném mạnh
  c.dt = (c.dt || 0) + dt; c.vy += 1100 * dt; c.vx *= Math.exp(-0.8 * dt); c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
  if (!c.gy) c.gy = deckY(c.x) + rand(-12, 10);
  if (c.vy > 0 && c.y >= c.gy) {
    c.y = c.gy;
    if (overWater(c.x)) { c.st = 'dead'; c.sink = 1; splash(c.x, 0.25); return; }
    c.thrown = false;
    if (c.vy > 260) { c.vy = -c.vy * 0.22; c.vx *= 0.5; c.vr *= 0.4; return; }   // nảy nhẹ một cái
    c.st = 'dead'; c.dy = c.y - deckY(c.x); c.rot = c.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;     // nằm nghiêng
  }
}
// ---- quạ quay về: bay đi khuất rồi, sau một lúc không có người gần thì bay về; có xác thì đậu quanh xác, không thì về chỗ cũ trên lan can
const CROW_AROUND = 4;                                                           // tối đa mấy con quanh một xác
function crowGone(c) { c.st = 'gone'; c.gt = rand(5, 12); c.corpse = null; c.gnd = false; c.sc = 1; }
function corpseOk(e) { return !!e && enemies.includes(e) && e.state === 'dead' && !e.carried && !e.fade && !e.wet && e.deadT > 1.5 && solidAt(e.x) && !raftAt(e.x); }
function corpseY(e) { return GROUND + bobAt(e.x) - hz(e); }
function crowSpotBusy(x, y, r) { for (const h of humans()) if (Math.abs(h.x - x) < r) return true; return false; }
function crowPick(c) {
  const cs = enemies.filter((e) => corpseOk(e) && !crowSpotBusy(e.x, 0, 600) && CROWS.filter((o) => o.corpse === e).length < CROW_AROUND);
  if (cs.length && Math.random() < 0.85) {
    const e = cs[Math.floor(Math.random() * cs.length)], side = Math.random() < 0.5 ? -1 : 1;
    let ox = 0, ok = false; for (let i = 0; i < 10 && !ok; i++) { ox = side * rand(95, 175) * (i < 5 ? 1 : -1); ok = CROWS.every((o) => o.corpse !== e || Math.abs(o.tx - (e.x + ox)) > 40); }   // không đậu chồng lên nhau
    if (ok) {
    c.corpse = e; c.dy = rand(-10, 10); c.tx = e.x + ox; c.ty = corpseY(e) + c.dy; return true;
    }
  }
  if (crowSpotBusy(c.hx, 0, 600) || CROWS.some((o) => o !== c && o.st !== 'gone' && o.tx === c.hx && o.ty === c.hy)) return false;
  c.corpse = null; c.tx = c.hx; c.ty = c.hy; return true;
}
function crowAbort(c) {
  const h = humans().reduce((b, o) => (!b || Math.abs(o.x - c.x) < Math.abs(b.x - c.x) ? o : b), null);
  c.st = 'fly'; c.dir = h ? Math.sign(c.x - h.x) || 1 : c.face; c.face = c.dir; c.f = Math.max(8, c.f); c.corpse = null; c.gnd = false;
  c.vmax = rand(420, 540) * (c.fst.v || 1); c.climb = rand(...(c.fst.climb || [0.55, 0.9]));
}
function updCrows(dt) {
  if (!CROWS.length) return;
  const hs = humans();
  for (const c of CROWS) {
    if (c.st === 'held') continue;
    if (c.st === 'die' || c.st === 'dead') { updDeadCrow(c, dt); continue; }
    if (c.st === 'sit') {
      if (c.gnd && !corpseOk(c.corpse)) { scareCrow(c, Math.random() < 0.5 ? 1 : -1, rand(0, 0.4)); }   // xác bị mang đi / rơi sông: bay đi
      if (c.delay < 0) for (const h of hs) { const d = c.x - h.x; if (Math.abs(d) < CROW_SCARE) { scareCrow(c, Math.sign(d) || 1, 0); for (const o of CROWS) if (o !== c && Math.abs(o.x - c.x) < 700) scareCrow(o, Math.sign(o.x - h.x) || 1, 0.08 + Math.abs(o.x - c.x) / 900 + rand(0, 0.15)); } }   // con gần nhất bay trước, các con khác bay theo lần lượt
      if (c.delay >= 0 && (c.delay -= dt) <= 0) { const fl = Object.keys(S.qua.anims).filter((k) => /^fly\d*$/.test(k)), fa = fl[Math.floor(Math.random() * fl.length)], st = FLY_STYLE[fa] || {}; c.st = 'fly'; c.corpse = null; c.gnd = false; c.fa = fa; c.fst = st; c.f = 0; c.ft = 0; c.face = c.dir; c.vx = 0; c.vy = 0; c.sc = 1; c.vmax = rand(420, 540) * (st.v || 1); c.climb = rand(...(st.climb || [0.55, 0.9])); continue; }   // mỗi con chọn ngẫu nhiên một kiểu bay
      if (c.wait > 0) { c.wait -= dt; continue; }        // đứng im một lúc giữa các động tác
      const [, f0, f1] = c.act, fps = 11 * c.sp;
      c.ft += dt; while (c.ft >= 1 / fps) { c.ft -= 1 / fps; c.f++; if (c.f > f1) { if (c.turn) { c.turn = false; c.face = -c.face; } crowAct(c); c.wait = rand(0.2, 2.2); if (c.gnd ? c.face !== (Math.sign(c.corpse.x - c.x) || 1) && Math.random() < 0.5 : Math.random() < 0.2) { const T = Object.keys(S.qua.anims).filter((k) => /^turn\d*$/.test(k)); if (T.length) { const k = T[Math.floor(Math.random() * T.length)]; c.act = [k, 0, S.qua.anims[k].count - 1, 0]; c.a = k; c.f = 0; c.turn = true; c.wait = rand(0.2, 1.2); } else c.face = -c.face; } break; } }
    } else if (c.st === 'gone') {
      if ((c.gt -= dt) > 0) continue;
      if (!crowPick(c)) { c.gt = rand(2, 4); continue; }
      const fl = Object.keys(S.qua.anims).filter((k) => /^fly\d*$/.test(k) && !(FLY_STYLE[k] || {}).away);
      const side = Math.random() < 0.5 ? -1 : 1;
      c.st = 'back'; c.fa = fl[Math.floor(Math.random() * fl.length)]; c.fst = FLY_STYLE[c.fa] || {}; c.f = 8; c.ft = 0; c.sc = 1;
      c.x = c.tx + side * rand(500, 800); c.y = rand(-90, -40); c.face = -side; c.vx = -side * 260; c.vy = 120; c.delay = -1; c.gnd = false;
    } else if (c.st === 'back' || c.st === 'land') {
      if (crowSpotBusy(c.tx, c.ty, CROW_SCARE * 1.4) || (c.corpse && !corpseOk(c.corpse))) { crowAbort(c); continue; }   // có người tới / xác mất: bỏ, bay đi
      if (c.corpse) c.ty = corpseY(c.corpse) + c.dy;
      const n = S.qua.anims[c.fa].count, st = c.fst;
      if (c.st === 'back') {
        c.ft += dt; const fps = st.fps || 30; while (c.ft >= 1 / fps) { c.ft -= 1 / fps; c.f = c.f + 1 >= n ? 8 : c.f + 1; }
        const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy) || 1, v = Math.min(380, 60 + d * 1.6), k = Math.min(1, dt * 3);   // bay về, chậm dần khi tới gần
        c.vx += (dx / d * v - c.vx) * k; c.vy += (dy / d * v - c.vy) * k; c.x += c.vx * dt; c.y += c.vy * dt;
        if (Math.abs(c.vx) > 20) c.face = Math.sign(c.vx);
        if (d < 60) { const L = S.qua.anims.land; c.st = 'land'; c.la = L ? 'land' : null; c.f = L ? 0 : 7; c.ft = 0; c.lx = c.x; c.ly = c.y; c.lt = 0; }
      } else {   // hạ cánh: anim 'land' (lượn tới, hãm cánh, chạm chân khung ~8, xếp cánh); chưa có thì chạy ngược đoạn cất cánh
        const LN = c.la ? S.qua.anims.land.count : 0, LF = 16, TD = c.la ? 8 / LF : 0.4;   // TD: lúc chân chạm chỗ đậu
        c.ft += dt; while (c.ft >= 1 / (c.la ? LF : 20)) { c.ft -= 1 / (c.la ? LF : 20); c.f += c.la ? 1 : -1; }
        const u = Math.min(1, (c.lt += dt) / TD), e = 1 - (1 - u) * (1 - u);
        c.x = c.lx + (c.tx - c.lx) * e; c.y = c.ly + (c.ty - c.ly) * e;
        if (c.la ? c.f >= LN : c.f <= 0) {
          c.st = 'sit'; c.x = c.tx; c.y = c.ty; c.gnd = !!c.corpse; c.delay = -1;
          if (c.gnd) c.face = Math.sign(c.corpse.x - c.x) || 1;     // quay mặt vào xác
          crowAct(c); c.f = c.act[1]; c.wait = rand(0.3, 1.2);
        }
      }
    } else if (c.st === 'fly') {
      const n = S.qua.anims[c.fa].count, st = c.fst; c.ft += dt;
      const fps = c.f < 8 ? 28 : (st.fps || 30); while (c.ft >= 1 / fps) { c.ft -= 1 / fps; c.f = c.f + 1 >= n ? 8 : c.f + 1; if (c.f === 5 && Math.random() < 0.3) dropFeather(c.x, c.y - 30, c.vx); }   // vỗ cánh mạnh lúc cất cánh: thỉnh thoảng rụng 1 chiếc lông
      if (c.f >= 8 && Math.random() < dt * 0.25) dropFeather(c.x, c.y - 20, c.vx);
      if (c.f >= 4) {   // rời lan can: tăng tốc bay chéo lên, xa dần
        const tgt = c.vmax, k = Math.min(1, dt * 4);
        c.vx += (c.dir * tgt - c.vx) * k; c.vy += (-tgt * c.climb - c.vy) * k;
        c.x += c.vx * dt; c.y += c.vy * dt; if (st.away) c.sc = Math.max(0.35, c.sc - dt * 0.45);   // bay vào sâu trong rừng: nhỏ dần
      }
      if (c.y < -120 || c.x < camX - 300 || c.x > camX + W + 300 || c.sc <= 0.36) crowGone(c);
    }
  }
  CROWS = CROWS.filter((c) => !c.dead);
}
// layer 0: quạ trên lan can / đang bay; 1: quạ đậu dưới đất phía sau xác (vẽ trước người); 2: phía trước (vẽ sau người)
function drawCrows(layer) {
  for (const c of CROWS) {
    if (c.st === 'gone' || c.st === 'held' || (c.st === 'die' ? 2 : c.gnd || c.st === 'dead' || (c.corpse && c.st === 'land') ? (c.dy < 0 ? 1 : 2) : 0) !== layer) continue;
    const x = c.x - camX; if (x < -80 || x > W + 80) continue;
    if ((c.st === 'die' || c.st === 'dead') && S.qua.anims.die) {
      const dd = c.st === 'dead';
      if (dd && !c.sink) { ctx.fillStyle = 'rgba(12,8,4,.35)'; ctx.beginPath(); ctx.ellipse(x, c.y + 1, 26, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
      drawSprite('qua', 'die', c.kf, x, c.y, c.face, 1, 0, dd && c.sink ? Math.max(0, c.sink) : 1, null);
      continue;
    }
    if (c.st === 'die' || c.st === 'dead') {   // dự phòng khi chưa có sheet (chưa có sheet quạ chết): khung bay xoay lộn khi rơi, khung đứng đặt nằm nghiêng khi chạm đất
      const dd = c.st === 'dead', a = dd && c.sink ? Math.max(0, c.sink) : 1, cy = dd ? c.y - 11 : c.y - 25;
      if (dd && !c.sink) { ctx.fillStyle = 'rgba(12,8,4,.35)'; ctx.beginPath(); ctx.ellipse(x, c.y + 1, 30, 5, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.save(); ctx.translate(x, cy); ctx.rotate(c.rot); drawSprite('qua', dd ? 'idle' : c.dfa, dd ? 0 : c.df, 0, dd ? 25 : 25, c.face, 1, 0, a, null); ctx.restore();
      continue;
    }
    drawSprite('qua', c.st === 'land' && c.la ? 'land' : c.st === 'fly' || c.st === 'back' || c.st === 'land' ? c.fa : c.a, Math.max(0, c.f), x, c.y, c.face, c.st === 'fly' ? c.sc : 1, 0, c.st === 'fly' && c.sc < 0.6 ? (c.sc - 0.35) / 0.25 : 1, null);
  }
}
// lông quạ rơi khi quạ cất cánh (sprite từng chiếc trong S.longqua.items: [sx, sy, w, h]); ít và ngẫu nhiên
// rơi kiểu "lá rơi": lúc đầu lộn vòng, rồi đung đưa qua lại như con lắc — rơi nhanh nhất ở giữa nhịp, gần như lơ lửng ở hai đầu,
// đầu đang đi tới chúc xuống; chạm mặt cầu thì nằm lại đó (không biến mất), rơi xuống sông thì chìm dần
let FEATHERS = [];
const FEATHER_MAX = 40;
const deckY = (x) => GROUND + bridgeDrop(x);
function overWater(x) { const B = S.bg4 && S.bg4.bridge; return !!RV && !(B && x > B[0] && x < B[1]) && x > RV.pierEnd && x < RV.bank.solid; }
function dropFeather(x, y, vx) {
  if (!S.longqua || !IMG.longqua) return;
  const it = S.longqua.items[Math.floor(Math.random() * S.longqua.items.length)];
  const a0 = it[3] > it[2] * 1.2 ? Math.PI / 2 : 0;                   // góc để thân lông nằm ngang (tư thế rơi ổn định)
  FEATHERS.push({ it, a0, x, y, xc: x, vx: vx * 0.15 + rand(-30, 30), vy: rand(-25, 5), r: rand(0, 6.28), spin: rand(5, 9) * (Math.random() < 0.5 ? -1 : 1),
    ph: rand(0, 6.28), w: rand(2.6, 3.6), A: rand(18, 32), vt: rand(38, 52), tilt: rand(0.45, 0.7), sc: rand(0.75, 1.05), t: 0, gy: 0, rest: 0, sink: 0 });
}
function updFeathers(dt) {
  for (const f of FEATHERS) {
    if (f.sink) { if ((f.sink -= dt * 0.6) <= 0) f.dead = true; f.y += 3 * dt; continue; }   // trên mặt sông: chìm dần
    if (f.rest) { f.rest += dt; f.r += (f.rf - f.r) * (1 - Math.exp(-14 * dt)); continue; }   // nằm yên trên mặt cầu
    f.t += dt;
    const k = Math.min(1, f.t / 0.9);                                    // độ "vào nhịp" đung đưa: 0 lúc vừa rụng -> 1
    f.vy += (f.vt - f.vy) * (1 - Math.exp(-3 * dt));                      // lực cản lớn: nhanh chóng đạt tốc độ rơi giới hạn
    f.vx *= Math.exp(-1.6 * dt); f.xc += f.vx * dt;                       // đà ngang ban đầu mất dần
    f.ph += f.w * dt;
    const c = Math.cos(f.ph);
    f.x = f.xc + f.A * k * Math.sin(f.ph);
    f.y += f.vy * ((1 - k) + k * (0.15 + 1.25 * c * c)) * dt;             // giữa nhịp rơi nhanh, hai đầu nhịp gần như dừng
    f.spin *= Math.exp(-2.5 * dt); f.r += f.spin * dt;                    // lộn vòng lúc đầu tắt dần
    let tg = f.a0 + f.tilt * c, d = ((tg - f.r) % Math.PI + 1.5 * Math.PI) % Math.PI - Math.PI / 2;   // lông đối xứng nên chỉ cần khớp theo chu kỳ PI
    f.r += d * (1 - Math.exp(-6 * k * dt));
    if (!f.gy) f.gy = deckY(f.x) + rand(-16, 10);                         // điểm chạm: chỗ nào đó trên mặt cầu (gần/xa)
    if (f.y >= f.gy) {
      f.y = f.gy;
      if (overWater(f.x)) { f.sink = 1; continue; }
      let dd = ((f.a0 + rand(-0.2, 0.2) - f.r) % Math.PI + 1.5 * Math.PI) % Math.PI - Math.PI / 2;
      f.rf = f.r + dd; f.rest = 1e-3;                                       // ngả nằm phẳng xuống mặt sàn
    }
  }
  FEATHERS = FEATHERS.filter((f) => !f.dead);
  const rs = FEATHERS.filter((f) => f.rest);
  if (rs.length > FEATHER_MAX) { const old = new Set(rs.slice(0, rs.length - FEATHER_MAX)); FEATHERS = FEATHERS.filter((f) => !old.has(f)); }
}
// back=true: lông đã nằm ở phía sau chân người (vẽ trước người); false: phần còn lại (vẽ sau người, trước lan can trước)
function drawFeathers(back) {
  if (!FEATHERS.length) return;
  const im = IMG.longqua;
  for (const f of FEATHERS) {
    if ((f.rest > 0 && f.y < deckY(f.x)) !== back) continue;
    const x = f.x - camX; if (x < -60 || x > W + 60) continue;
    const [sx, sy, w, h] = f.it;
    ctx.save(); ctx.globalAlpha = f.sink ? Math.max(0, f.sink) : 1; ctx.translate(x, f.y - (f.rest ? 2 : 0)); ctx.rotate(f.r); ctx.scale(f.sc, f.sc); ctx.drawImage(im, sx, sy, w, h, -w / 2, -h / 2, w, h); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
let SOCS = [];
function landAt(x) { const B = S.bg4 && S.bg4.bridge; if (B && x > B[0] - 120 && x < B[1] + 120) return false; if (RV && x > RV.pierEnd - 160 && x < RV.bank.solid + 80) return false; return x > 60 && x < WORLD_END - 60; }
let SOC_SPOTS = [];
function initSocs() {        // cả màn chỉ 1 con sóc, ở một chỗ đất ngẫu nhiên
  SOCS = []; SOC_SPOTS = []; if (!S.soc) return;
  const land = []; for (let x = 1500; x < WORLD_END - 200; x += 120) if (landAt(x)) land.push(x);
  if (land.length) SOC_SPOTS.push(land[Math.floor(Math.random() * land.length)] + rand(-40, 40));
}
function spawnSocs() {
  for (const s of SOCS) if (s.st !== 'run' && s.st !== 'flee' && (s.x < camX - 300 || s.x > camX + W + 1500)) s.dead = true;   // bỏ lại phía sau thì thôi
  if (SOCS.length || clock > 0.3) SOC_SPOTS = SOC_SPOTS.filter((x) => x > camX + W + 40);   // điểm đã lọt vào màn hình (lúc đang có sóc khác) thì bỏ, không cho sóc hiện bất thình lình
  if (!SOCS.length && SOC_SPOTS.length && SOC_SPOTS[0] < camX + W + 160) SOCS.push(mkSoc(SOC_SPOTS.shift()));
}
function mkSoc(x) { const s = { tab: 'soc', sheet: 'soc', x, face: Math.random() < 0.5 ? 1 : -1, anim: '', frame: 0, ft: 0, st: 'sit', t: rand(1, 4), dep: 0, a: 1, vx: 0 }; setAnim(s, Math.random() < 0.5 ? 'eat' : 'idle'); s.frame = Math.floor(rand(0, 20)); return s; }
function humans() { const l = P.state === 'dead' ? [] : [P]; for (const e of enemies) if (e.state !== 'dead' && !e.carried) l.push(e); return l; }
function scareDir(s) {         // hướng tránh người: ngược tổng lực đẩy của mọi người trong 420px
  let f = 0; for (const h of humans()) { const d = s.x - h.x; if (Math.abs(d) < 420) f += Math.sign(d || 1) * (420 - Math.abs(d)); }
  return f === 0 ? s.face : Math.sign(f);
}
function updSocs(dt) {
  spawnSocs();
  for (const s of SOCS) {
    if (s.x < camX - 900 || s.x > camX + W + 900) { if (s.st === 'run' || s.st === 'flee') s.dead = true; continue; }
    adv(s, dt); s.t -= dt;
    let near = 1e9; for (const h of humans()) near = Math.min(near, Math.abs(h.x - s.x) + Math.max(0, hz(h)) * 0.5);
    if (s.st === 'sit' || s.st === 'walk') {
      if (near < 250) { s.st = 'alert'; s.t = rand(0.08, 0.25); setAnim(s, 'idle'); s.face = -scareDir(s); continue; }   // khựng lại nhìn người 1 nhịp
      if (s.st === 'walk') { s.x += s.vx * dt; if (s.t <= 0 || !landAt(s.x + s.vx * 0.5)) { s.st = 'sit'; s.t = rand(2, 5); setAnim(s, Math.random() < 0.55 ? 'eat' : 'idle'); } continue; }
      if (s.t <= 0) {
        const r = Math.random();
        if (r < 0.3) { s.st = 'walk'; s.face = Math.random() < 0.5 ? 1 : -1; s.vx = s.face * 95; s.t = rand(0.5, 0.9); setAnim(s, 'walk'); }
        else { s.t = rand(2, 5); setAnim(s, r < 0.65 ? 'eat' : 'idle'); }
      }
      continue;
    }
    if (s.st === 'alert') {
      if (s.t > 0) continue;
      const dir = scareDir(s);
      if (Math.random() < 0.5 && landAt(s.x + dir * 260)) { s.st = 'run'; s.face = dir; s.vx = 0; s.t = 0.35; setAnim(s, 'run'); }
      else { s.st = 'flee'; s.face = dir; s.vx = dir * 60; setAnim(s, 'flee'); }
      continue;
    }
    if (s.st === 'run') {
      if (s.t <= 0) { s.t = 0.35; const d = scareDir(s); if (d !== s.face && near < 300) s.face = d; }   // người chặn đầu thì quay đầu
      s.vx += (s.face * 520 - s.vx) * Math.min(1, dt * 6); s.x += s.vx * dt;
      if (!landAt(s.x + s.face * 60)) { s.st = 'flee'; s.vx = s.face * 60; setAnim(s, 'flee'); }   // hết đất (cầu/sông): rẽ vào rừng
      if (near > 1100 && (s.x < camX - 120 || s.x > camX + W + 120)) s.dead = true;
      continue;
    }
    if (s.st === 'flee') { s.dep += dt / 1.5; s.x += s.vx * dt * (1 - s.dep); s.a = clamp((1 - s.dep) / 0.4, 0, 1); if (s.dep >= 1) s.dead = true; }
  }
  if (SOCS.some((s) => s.dead)) SOCS = SOCS.filter((s) => !s.dead);
}
function drawSocs() {
  for (const s of SOCS) {
    const x = s.x - camX; if (x < -100 || x > W + 100) continue;
    const k = 1 - 0.62 * s.dep, y = GROUND - 2 - s.dep * 70;       // chạy vào rừng: lên phía trong, nhỏ dần
    ctx.globalAlpha = 0.28 * s.a; ctx.fillStyle = '#1a1208'; ctx.beginPath(); ctx.ellipse(x, y + 1, 20 * k, 4 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    drawSprite('soc', s.anim, s.frame, x, y, s.face, k, 0, s.a);
  }
}
function drawGrass(front) {
  for (const t of TUFTS) {
    if (t.front !== front) continue;
    const x = t.x - camX; if (x < -60 || x > W + 60) continue;
    const m = S[t.nm], im = IMG[t.nm]; if (!im) continue;
    const f = t.br >= 0 ? 12 + Math.min(11, Math.floor(t.br * 22)) : Math.floor(clock * 8 + t.ph) % 12;
    const flip = t.br >= 0 ? t.dir < 0 : t.flip;
    ctx.save(); ctx.translate(Math.round(x), t.y); ctx.scale(flip ? -t.sc : t.sc, t.sc);
    ctx.drawImage(im.img, (f % m.cols) * m.cell, Math.floor(f / m.cols) * m.cellH, m.cell, m.cellH, -m.anchor[0], -m.anchor[1], m.cell, m.cellH);
    ctx.restore();
  }
}
function mist() {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) {
    const x = ((clock * (12 + i * 6) + i * 500) % (W + 600)) - 300, y = 400 + i * 30;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 260); g.addColorStop(0, 'rgba(150,210,225,.10)'); g.addColorStop(1, 'rgba(150,210,225,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 260, y - 260, 520, 520);
  }
  ctx.restore();
}
const BG = {};
function wrapDraw(x, r, fn) { fn(x); if (x < r) fn(x + LW); if (x > LW - r) fn(x - LW); }
function ridge(g, R, base, amps, top, bot, yTop) {
  const ph = amps.map(() => R() * Math.PI * 2);
  g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= LW; x += 8) { let y = base; amps.forEach(([k, a], i) => { y += a * Math.sin((2 * Math.PI * k * x) / LW + ph[i]); }); g.lineTo(x, y); }
  g.lineTo(LW, H); g.closePath();
  const gr = g.createLinearGradient(0, yTop, 0, GROUND); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fill();
}
function fogBand(g, y0, y1, col, a0, a1) {
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(${col},${a0})`); gr.addColorStop(1, `rgba(${col},${a1})`);
  g.fillStyle = gr; g.fillRect(0, y0, g.canvas.width, y1 - y0);
}
function bambooStalk(g, x, w, y0, y1, lean, c1, c2, node, R, leaf) {
  g.save(); g.translate(x, y1); g.rotate(lean);
  const h = y1 - y0;
  const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, c2); gr.addColorStop(0.35, c1); gr.addColorStop(1, node);
  g.fillStyle = gr; g.fillRect(-w / 2, -h, w, h);
  let y = -rand(20, 60);
  while (y > -h) {
    g.fillStyle = node; g.fillRect(-w / 2 - 1, y - 2, w + 2, 4);
    g.fillStyle = c2; g.globalAlpha = 0.5; g.fillRect(-w / 2, y + 2, w, 2); g.globalAlpha = 1;
    if (leaf && R() < 0.35 && y < -h * 0.25) {
      const n = 3 + Math.floor(R() * 4), side = R() < 0.5 ? -1 : 1;
      g.fillStyle = leaf;
      for (let i = 0; i < n; i++) {
        g.save(); g.translate(side * w * 0.4, y); g.rotate(side * (0.5 + R() * 1.1) + (side < 0 ? Math.PI : 0));
        const L = 30 + R() * 34; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -6, L, 0); g.quadraticCurveTo(L * 0.5, 5, 0, 0); g.fill(); g.restore();
      }
    }
    y -= 60 + R() * 55;
  }
  g.restore();
}
function cedar(g, x, base, h, col) {
  g.fillStyle = col; g.fillRect(x - 3, base - h * 0.3, 6, h * 0.3);
  const lv = 7;
  for (let i = 0; i < lv; i++) {
    const t = i / lv, wv = (1 - t) * h * 0.32 + 8, y = base - h * 0.18 - t * h * 0.8;
    g.beginPath(); g.moveTo(x - wv, y); g.lineTo(x, y - h * 0.24); g.lineTo(x + wv, y); g.closePath(); g.fill();
  }
}
function buildBG() {
  // trời
  let [c, g] = mk(W, H);
  let gr = g.createLinearGradient(0, 0, 0, GROUND);
  gr.addColorStop(0, '#1b3a45'); gr.addColorStop(0.42, '#5d8a83'); gr.addColorStop(0.72, '#d8c28e'); gr.addColorStop(1, '#f2d9a4');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const sg = g.createRadialGradient(930, 250, 10, 930, 250, 420);
  sg.addColorStop(0, 'rgba(255,244,214,1)'); sg.addColorStop(0.12, 'rgba(255,236,190,.95)'); sg.addColorStop(0.16, 'rgba(255,220,160,.35)'); sg.addColorStop(1, 'rgba(255,210,150,0)');
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  const R0 = rng(7); g.fillStyle = 'rgba(255,240,215,.18)';
  for (let i = 0; i < 9; i++) { const x = R0() * W, y = 70 + R0() * 220; g.beginPath(); g.ellipse(x, y, 120 + R0() * 180, 6 + R0() * 8, 0, 0, Math.PI * 2); g.fill(); }
  BG.sky = c;

  const R = rng(42);
  // núi xa
  [c, g] = mk(LW, H);
  ridge(g, R, 330, [[2, 70], [5, 28], [11, 12], [23, 5]], '#86a4a0', '#c9cfae', 220);
  ridge(g, R, 400, [[3, 45], [7, 22], [17, 8]], '#6f908b', '#b8c3a3', 300);
  fogBand(g, 380, GROUND, '226,214,170', 0, 0.75);
  BG.mount = c;
  // rừng tuyết tùng xa
  [c, g] = mk(LW, H);
  for (let i = 0; i < 90; i++) { const x = R() * LW, h = 170 + R() * 190; wrapDraw(x, 90, (xx) => cedar(g, xx, GROUND - 20 - R() * 20, h, i % 3 ? '#5b7d72' : '#668a7d')); }
  fogBand(g, 330, GROUND, '214,212,172', 0.0, 0.8);
  BG.cedar = c;
  // tre xa (mờ sương)
  [c, g] = mk(LW, H);
  for (let i = 0; i < 70; i++) { const x = R() * LW, w = 9 + R() * 9; wrapDraw(x, 60, (xx) => bambooStalk(g, xx, w, -30, GROUND - 10, (R() - 0.5) * 0.06, '#7fa486', '#a9c7a0', '#5f8468', R, '#6c9677')); }
  fogBand(g, 0, GROUND, '200,210,170', 0.15, 0.55);
  BG.bambooFar = c;
  // tre gần
  [c, g] = mk(LW, H);
  for (let i = 0; i < 30; i++) { const x = R() * LW, w = 17 + R() * 13; wrapDraw(x, 80, (xx) => bambooStalk(g, xx, w, -40, GROUND + 4, (R() - 0.5) * 0.05, '#3f6b4c', '#79a56f', '#264532', R, '#2f5a3c')); }
  fogBand(g, 420, GROUND + 4, '190,200,160', 0, 0.35);
  BG.bambooNear = c;
  // thân cổ thụ
  [c, g] = mk(LW, H);
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.2 + R() * 0.5) * (LW / 4), w = 70 + R() * 40;
    wrapDraw(x, 160, (xx) => {
      const tg = g.createLinearGradient(xx - w / 2, 0, xx + w / 2, 0); tg.addColorStop(0, '#2c3d33'); tg.addColorStop(0.3, '#1c2a23'); tg.addColorStop(1, '#101914');
      g.fillStyle = tg; g.beginPath(); g.moveTo(xx - w / 2, -10); g.lineTo(xx + w / 2, -10); g.lineTo(xx + w / 2 + 10, GROUND - 40);
      g.quadraticCurveTo(xx + w, GROUND, xx + w + 40, GROUND + 8); g.lineTo(xx - w - 40, GROUND + 8); g.quadraticCurveTo(xx - w, GROUND, xx - w / 2 - 10, GROUND - 40); g.fill();
      g.strokeStyle = 'rgba(80,110,90,.35)'; g.lineWidth = 2;
      for (let k = 0; k < 9; k++) { const bx = xx - w / 2 + 8 + R() * (w - 16); g.beginPath(); g.moveTo(bx, R() * 200); g.bezierCurveTo(bx + 6, 250, bx - 6, 400, bx + (R() - 0.5) * 10, GROUND - 30); g.stroke(); }
      g.fillStyle = 'rgba(105,140,80,.22)';
      for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(xx - w / 2 + R() * w, 120 + R() * 380, 5 + R() * 6, 10 + R() * 16, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = 'rgba(28,52,36,.92)';
      for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(xx + (R() - 0.5) * 260, -45 + R() * 40, 70 + R() * 60, 40 + R() * 24, 0, 0, Math.PI * 2); g.fill(); }
    });
  }
  BG.trunks = c;
  // nền đất (lặp theo 1280)
  [c, g] = mk(W, H - GROUND + 30);
  const oy = 30;
  gr = g.createLinearGradient(0, oy, 0, c.height); gr.addColorStop(0, '#6b5639'); gr.addColorStop(0.25, '#4d3c29'); gr.addColorStop(1, '#1d1712');
  g.fillStyle = gr; g.fillRect(0, oy - 6, W, c.height);
  const Rg = rng(9);
  for (let i = 0; i < 70; i++) { const x = Rg() * W, y = oy + 18 + Rg() * 90, r = 3 + Rg() * 9; g.fillStyle = `rgba(${120 + Rg() * 40 | 0},${110 + Rg() * 30 | 0},${95 + Rg() * 20 | 0},.55)`; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.7, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#4f6e35'; g.fillRect(0, oy - 8, W, 10);
  for (let x = 0; x < W; x += 3) { const h = 6 + Rg() * 22; g.strokeStyle = Rg() < 0.5 ? '#5f8440' : '#46682f'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, oy); g.quadraticCurveTo(x + 2, oy - h * 0.5, x + (Rg() - 0.3) * 8, oy - h); g.stroke(); }
  BG.ground = c; BG.groundOy = oy;
  // tiền cảnh
  [c, g] = mk(LW, H);
  const Rf = rng(77);
  for (let i = 0; i < 16; i++) {
    const x = Rf() * LW, n = 8 + Rf() * 10, hh = 26 + Rf() * 44;
    wrapDraw(x, 80, (xx) => { g.strokeStyle = '#0c1611'; g.lineCap = 'round';
      for (let k = 0; k < n; k++) { g.lineWidth = 2 + Rf() * 3; const bx = xx + (Rf() - 0.5) * 60; g.beginPath(); g.moveTo(bx, H + 5); g.quadraticCurveTo(bx + (Rf() - 0.5) * 20, H - hh * 0.6, bx + (Rf() - 0.5) * 60, H - hh * (0.6 + Rf() * 0.5)); g.stroke(); } });
  }
  for (const x of [700, 1900]) bambooStalk(g, x, 38, -40, H + 10, 0.04, '#13231a', '#25402d', '#0a140e', Rf, '#0e1c13');
  BG.fore = c;
}
function layer(img, f, camX, y = 0) {
  let o = -((camX * f) % LW); if (o > 0) o -= LW;
  ctx.drawImage(img, o, y); if (o + LW < W) ctx.drawImage(img, o + LW, y);
}

// đạo cụ: cổng torii, đèn đá, đá
function torii(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 190, 14, 0, 0, Math.PI * 2); ctx.fill();
  const red = '#b9412b', dark = '#7d2a1c';
  for (const px of [-110, 110]) { const gr = ctx.createLinearGradient(px - 14, 0, px + 14, 0); gr.addColorStop(0, '#d9573c'); gr.addColorStop(1, dark); ctx.fillStyle = gr; ctx.fillRect(px - 13, -330, 26, 330); ctx.fillStyle = '#1b1512'; ctx.fillRect(px - 16, -26, 32, 26); }
  ctx.fillStyle = red; ctx.fillRect(-150, -268, 300, 20); ctx.fillStyle = dark; ctx.fillRect(-150, -252, 300, 4);
  ctx.fillStyle = red; ctx.fillRect(-12, -318, 24, 54);
  ctx.fillStyle = '#c94a31'; ctx.beginPath(); ctx.moveTo(-180, -318); ctx.quadraticCurveTo(0, -306, 180, -318); ctx.lineTo(186, -338); ctx.quadraticCurveTo(0, -322, -186, -338); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1512'; ctx.beginPath(); ctx.moveTo(-196, -334); ctx.quadraticCurveTo(0, -318, 196, -334); ctx.lineTo(204, -356); ctx.quadraticCurveTo(0, -336, -204, -356); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function lantern(x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 2, 44, 8, 0, 0, Math.PI * 2); ctx.fill();
  const st = '#8d8a80', sd = '#5f5d57';
  ctx.fillStyle = sd; ctx.fillRect(-30, -14, 60, 14);
  ctx.fillStyle = st; ctx.fillRect(-10, -70, 20, 56);
  ctx.fillStyle = sd; ctx.fillRect(-26, -82, 52, 12);
  const fl = 0.75 + 0.25 * Math.sin(t * 9 + x);
  const gl = ctx.createRadialGradient(0, -102, 2, 0, -102, 70); gl.addColorStop(0, `rgba(255,200,110,${0.55 * fl})`); gl.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = gl; ctx.fillRect(-70, -172, 140, 140);
  ctx.fillStyle = st; ctx.fillRect(-20, -124, 40, 42);
  ctx.fillStyle = `rgba(255,${200 + 30 * fl | 0},120,1)`; ctx.fillRect(-10, -116, 20, 24);
  ctx.fillStyle = sd; ctx.beginPath(); ctx.moveTo(-38, -122); ctx.lineTo(38, -122); ctx.lineTo(16, -146); ctx.lineTo(-16, -146); ctx.fill();
  ctx.fillStyle = st; ctx.beginPath(); ctx.arc(0, -152, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function rock(x, y, r) {
  ctx.fillStyle = '#4c4a44'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6d6a60'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.45, r * 0.8, r * 0.35, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(110,150,80,.7)'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, y - r * 0.8, r * 0.7, r * 0.22, 0.1, 0, Math.PI * 2); ctx.fill();
}
const PROPS = [];
{ const R = rng(3); PROPS.push({ t: 'torii', x: 420 }); PROPS.push({ t: 'torii', x: 6050, s: 1.15 });
  for (let x = 900; x < 6600; x += 520 + R() * 600) PROPS.push(R() < 0.55 ? { t: 'lantern', x } : { t: 'rock', x, r: 14 + R() * 16 }); }

/* ============================================================ game state */
const RAFTC = (i, d) => (S.river ? S.river.rafts[i].x + S.river.rafts[i].w / 2 : d);
const WAVES = [   // gấp đôi số ninja (2–4 địch mỗi ải), ra lần lượt hai phía
  { at: 1300, name: 'Bìa rừng thiêng', list: [['ninja', 1, 0], ['ninja', -1, 2.5]] },
  { at: S.bg4.bridge ? S.bg4.bridge[0] - 1300 : 2650, name: 'Lối mòn trong rừng', list: [['thrower', 1, 0], ['thrower', -1, 3.5]] },
  { at: S.bg4.bridge ? (S.bg4.bridge[0] + S.bg4.bridge[1]) / 2 - 300 : 4350, name: 'Cầu gỗ qua thác', list: [['ninja', -1, 0], ['ninja', 1, 2.0], ['thrower', 1, 4.0], ['thrower', -1, 6.5]] },
  { at: S.river ? S.river.pierEnd - 800 : 6950, name: 'Bờ sông phong đỏ', list: [['ninja', 1, 0], ['ninja', -1, 2.5], ['elite', -1, 5.0], ['elite', 1, 8.5]] },
  ...(S.river && S.wninja ? [{ at: S.river.pierEnd + 420, name: 'Ninja dưới sông', list: [['wninja', 1, 0], ['wninja', -1, 3.0]] }] : []),   // ninja nước: chỉ ở dưới sông
  { at: RAFTC(0, 11600), name: 'Bè gỗ giữa dòng', list: S.wninja ? [['wninja', 1, 0]] : [['ninja', 1, 0], ['ninja', -1, 2.5]] },   // giữa sông chỉ có ninja nước (rình quanh bè, có thể nhảy lên bè)
  ...(S.river && S.wninja ? [{ at: S.river.rafts[0].x + S.river.rafts[0].w + 450, name: 'Ninja dưới sông', list: [['wninja', 1, 0], ['wninja', 1, 2.5], ['wninja', -1, 5.0]] }] : []),
];
const WORLD_END = S.river ? S.river.end - 20 : 10560;
// ---- đại sảnh (map cuối, sau khi lên bờ bên kia sông): 1 màn hình, boss Chú. Đặt ở toạ độ riêng, xa hẳn thế giới rừng/sông
const HX = WORLD_END + 4000, HALL_IN = S.river ? S.river.bank.solid - 60 : WORLD_END - 300, TRANS_T = 0.55;
function enterHall() {
  SEAL = null;
  warm((nm) => HALL_ONLY.has(nm) || nm === 'hall');
  scene = 'hall'; cine = null; latch = null; bixDone = {}; pullDone = false; enemies = []; shots = []; parts = []; arcs = []; wave = null; waveIdx = WAVES.length;
  lock = { min: HX, max: HX + W }; camX = HX;
  P.x = HX + 230; P.z = 0; P.vz = 0; P.vx = 0; P.face = 1; P.wet = false; P.dip = false; P.ghost = null; P.wf = null; P.qx = null; P.gO = 0; P.gw = 0; P.base = 0; P.carryE = null; P.state = 'idle'; P.anim = ''; P.tab = P.sheet = 'hero'; setAnim(P, 'idle');
  if (S.chu) enemies.push({ tab: 'chu', sheet: 'chu', type: 'chu', T: { name: 'Chú' }, x: HX + 930, z: 0, vz: 0, vx: 0, face: -1, anim: 'idle', frame: 0, ft: 0,
    hp: 20, maxhp: 20, flash: 0, state: 'idle', scale: 1, deadT: 0, boss: true, chu: true });
}
// ảnh đại sảnh (Chú, Bi, nền) đẩy lên GPU từng trang một mỗi khung trong lúc màn hình tối dần, thay vì dồn hết lúc vào sảnh (khựng vài giây).
// Chrome/Android: các trang đã đổi sẵn sang ImageBitmap (giải mã ngoài luồng chính) lúc tải ngầm nên bước này rất nhẹ.
const HALLQ = [];
function hallQueue() {
  for (const [nm, im] of Object.entries(IMG)) {
    if (!im || WARM.has(nm) || !(HALL_ONLY.has(nm) || nm === 'hall')) continue; WARM.add(nm);
    for (const c of im.pg ? im.pg : im.width ? [im] : [im.img, im.soft]) if (c) HALLQ.push(c);
  }
}
function updTrans(dt) {   // tới cuối sông, lên bờ: tối dần -> sang đại sảnh -> sáng dần
  if (!trans && scene === 'world' && state === 'play' && P.x > HALL_IN && P.state !== 'dead') trans = { t: 0 };
  if (!trans) return;
  if (!trans.q && LATE.hall && scene === 'world') { trans.q = true; hallQueue(); }
  if (HALLQ.length) { const c = HALLQ.shift(); ctx.drawImage(c, 0, 0, 2, 2, 0, 0, 2, 2); }
  const was = trans.t; trans.t += dt;
  if (was < TRANS_T && trans.t >= TRANS_T && HALLQ.length) trans.t = TRANS_T - 1e-4;   // chưa đẩy xong: giữ màn hình tối thêm vài khung
  if (was < TRANS_T && trans.t >= TRANS_T) enterHall();
  if (trans.t >= TRANS_T * 2) trans = null;
}
// Bi (chó Chú triệu hồi): hiện ra trong khói -> gầm gừ -> chạy tới cắn -> lùi ra gầm gừ. Sheet Bi quay mặt sang trái.
const BI = { atk: {   // kiểu tấn công: go = khung lao tới (vận tốc v), hit = khung trúng đòn (mỗi đòn trúng tối đa 1 lần)
    bite: { go: [6, 11], v: 330, hit: [9, 12] },     // cắn thường
    bite2: { go: [5, 12], v: 360, hit: [9, 12] },    // nhảy vồ cắn
    bite3: { go: [4, 10], v: 380, hit: [8, 11] },    // húc đầu
    bite4: { go: [3, 16], v: 200, hit: [4, 15] },    // cắn liên hoàn 3 phát
  }, hp: 4, speed: 300, reach: 105, dmg: 1, hit: [9, 12], cd: [0.7, 1.4], hitP: 0.2, chargeP: 0.65, fleeP: 0.5, restAfter: 10, restP: 0.1, restT: [2.5, 3.5], jumpH: 60, pullFps: 14, pullNear: 450, pullSpeed: 3, giantHp: 8, giantSpeed: 95, giantNear: 240, roarT: [6, 10], giantCd: [1.0, 1.8],
  giant: { bite: { go: [7, 11], v: 160, hit: [9, 12], reach: 300, dmg: 2 }, pounce: { go: [7, 13], hit: [14, 16], reach: 230, dmg: 2, far: 560 } },   // Bi khổng lồ: đớp (gần), vồ đập đất (xa, nhảy tới chỗ Nam)
  knockP: 0.1, knockH: 70, dodge: { dodge1: -260, dodge2: 0, dodge3: 120 } };   // hitP: tỉ lệ chém trúng; dodge: tốc độ dịch người khi né (âm = lùi)
const biTurns = () => ['turn', 'turn2', 'turn3', 'turn4'].filter((k) => S.bi.anims[k]);   // các kiểu quay đầu tại chỗ, chọn ngẫu nhiên
function biCharge(e) { e.charging = Math.random() < BI.chargeP; e.over = 160 + Math.random() * 160; e.hitPass = false; if (e.charging) e.nCharge = (e.nCharge || 0) + 1; }
// sau 10 lần lao đầu tiên (cắn hoặc lao qua người): đứng thở nghỉ; từ đó mỗi lần lao xong có 10% nghỉ
const biNeedRest = (e) => (e.nCharge || 0) >= BI.restAfter && (!e.rested || Math.random() < BI.restP);
// dáng chạy: chọn ngẫu nhiên 1 kiểu mỗi lần bắt đầu chạy (giữ nguyên trong lúc đang chạy)
function biRun(e) { if (!/^run\d?$/.test(e.anim)) { const R = ['run', 'run2', 'run3', 'run4'].filter((k) => S.bi.anims[k]); e.runA = R[Math.floor(Math.random() * R.length)]; } setAnim(e, e.runA || 'run'); }   // lao qua người Nam rồi quay ngoắt lại
const biDodges = () => Object.keys(BI.dodge).filter((k) => S.bi.anims[k]);
function biDodge(e) { const d = biDodges(); const a = d[Math.floor(Math.random() * d.length)]; e.state = 'dodge'; e.vx = 0; setAnim(e, a); e.frame = 0; e.ft = 0; e.done = false; }
// Nam + Bi tương tác (mỗi pha một sheet chung, vẽ ở chỗ Nam; Bi thật ẩn đi rồi hiện lại đúng chỗ ở khung cuối). Mỗi pha chỉ 1 lần mỗi trận.
// Pha "lao tới": Bi chạy tới Nam, tới đúng khoảng cách Bi ở khung đầu sheet (biStart) thì tung xúc xắc p. hurtF: khung Nam mất máu (dmg).
const BIX = {
  latch: { sh: 'nbite', an: 'latch', p: 0.3, fps: 14, hurtF: 3, dmg: 1 },   // ngoạm áo, Nam gỡ ra
  catch: { sh: 'ncatch', an: 'catch', p: 0.2, fps: 14 },                    // Nam tóm Bi bằng 2 tay, giữ chặt, Bi đòi cắn liên tục
  leg: { sh: 'nleg', an: 'leg', p: 0.2, fps: 14, hurtF: 4, dmg: 1 },        // ngoạm chân Nam, Nam đau, cố gỡ chân ra
};
let latch = null, bixDone = {}, pullDone = false;
const namFree = () => !latch && !cine && P.inv <= 0 && P.z <= 0 && !P.wet && !P.carryE && !P.qc && P.hp > BI.dmg && ['idle', 'run', 'land', 'turn'].includes(P.state);
function startLatch(b, kind) {
  const k = BIX[kind]; bixDone[kind] = true; b.latched = true; b.vx = 0; b.charging = false; P.face = b.x >= P.x ? 1 : -1; P.vx = 0; P.state = 'latch'; P.inv = 0;
  latch = { b, t: 0, f: 0, hurt: !k.hurtF, hurtF: k.hurtF, dmg: k.dmg, sh: k.sh, an: k.an, fps: k.fps };
}
// Bi kéo áo sau lưng Nam (sheet chung 'npull'): Nam tới gần Chú, quay mặt về Chú, Bi ở sau lưng -> Bi chạy lại kéo Nam ngã ngửa rồi Nam đứng dậy. 1 lần mỗi trận
const canPull = () => S.npull && !pullDone && !latch && !cine && P.z <= 0 && !P.wet && !P.carryE && !P.qc && P.state !== 'dead' && P.state !== 'hurt';
function wantPull(e) {
  const chu = enemies.find((o) => o.chu && o.state !== 'dead');
  return chu && canPull() && Math.abs(chu.x - P.x) < BI.pullNear && P.face === Math.sign(chu.x - P.x) && Math.sign(e.x - P.x) === -P.face;
}
function startPull(b) {
  pullDone = true; b.latched = true; b.vx = 0; P.vx = 0; P.state = 'latch'; P.atk = null;
  latch = { b, t: 0, f: 0, hurt: true, sh: 'npull', an: 'pull', fps: BI.pullFps, back: true };
}
function updLatch(dt) {
  const n = S[latch.sh].anims[latch.an].count; latch.t += dt; latch.f = Math.min(n - 1, Math.floor(latch.t * latch.fps)); P.vx = 0; P.flash = Math.max(0, P.flash - dt * 5);
  if (!latch.hurt && latch.f >= latch.hurtF) { latch.hurt = true; P.hp -= latch.dmg; P.flash = 1; redFlash = 1; sfx('hurt'); shake = Math.max(shake, 6); }   // khung 4: răng ngoạm vào áo
  if (latch.t * latch.fps >= n) {   // xong: Bi thật hiện lại đúng chỗ Bi ở khung cuối (ngoạm áo: quay mặt về Nam; kéo áo: Bi sau lưng, cùng hướng Nam)
    const b = latch.b; b.latched = false; b.x = clamp(P.x + P.face * S[latch.sh].biEnd, HX + 60, HX + W - 60); b.face = latch.back ? P.face : -P.face; b.state = 'idle'; setAnim(b, 'idle'); b.cd = 0.6; b.vx = 0;
    P.state = 'idle'; setAnim(P, 'idle'); P.inv = 0.5; latch = null;
  }
}
// ấn chú triệu hồi (fxseal, nhìn từ trên xuống -> ép dẹt theo phối cảnh sàn): lan ra từ giữa sàn, xong thì Bi hiện giữa ấn
let SEAL = null;
const SEAL_FPS = 18, SEAL_BI = 16, SEAL_HOLD = 14, SEAL_FLAT = 0.3, SEAL_W = 520, SEAL_OUT = 0.6;
function updSeal(dt) {
  if (!SEAL) return; const m = S.fxseal; SEAL.t += dt;
  const f = SEAL.t * SEAL_FPS;
  if (!SEAL.bi && f >= SEAL_BI) { SEAL.bi = true; spawnBi(SEAL.x, SEAL.face); shake = Math.max(shake, 5); }
  const b = enemies.find((o) => o.bi);
  if (SEAL.bi && f >= m.count - 1 && (!b || b.state !== 'appear')) SEAL.out += dt;
  if (SEAL.out >= SEAL_OUT || scene !== 'hall') SEAL = null;
}
function drawSeal() {
  if (!SEAL) return; const m = S.fxseal, im = IMG.fxseal; if (!im) return;
  const f = Math.min(m.count - 1, Math.floor(SEAL.t * SEAL_FPS)), k = SEAL_W / m.cell;
  ctx.save(); ctx.globalAlpha = 1 - SEAL.out / SEAL_OUT; ctx.translate(SEAL.x - camX, GROUND); ctx.scale(k, k * SEAL_FLAT);
  ctx.drawImage(im.img, (f % m.cols) * m.cell, Math.floor(f / m.cols) * m.cellH, m.cell, m.cellH, -m.anchor[0], -m.anchor[1], m.cell, m.cellH);
  ctx.restore();
}
let cine = null;   // cảnh gọi Bi: Nam tự lùi về góc trái, đứng nhìn tới khi Bi hiện ra xong
function spawnBi(x, face) {
  enemies.push({ tab: 'bi', sheet: 'bi', type: 'bi', T: { name: 'Bi' }, x: clamp(x, HX + 80, HX + W - 80), z: 0, vz: 0, vx: 0, face, anim: 'appear', frame: 0, ft: 0,
    hp: BI.hp, maxhp: BI.hp, flash: 0, state: 'appear', scale: 1, deadT: 0, bi: true, cd: 0.4 });
  sfx('land');
}
const GROW_FX = { 5: [1.1, 4], 13: [1.6, 7], 21: [2.2, 12] };   // hoá khổng lồ: khung -> [cỡ khói gió fxgwind bung quanh chân, rung màn hình]
const GTURN_FX = [5, 9, 14, 17];   // quay đầu: khung có bước chân -> bụi ở chân
function updBi(e, dt) {
  e.flash = Math.max(0, e.flash - dt * 5); e.cd -= dt;
  if (e.latched) return;   // đang ngoạm áo Nam: vẽ trong sheet chung của Nam
  if (e.state !== 'jbark' && e.state !== 'knock') e.z = 0;   // độ cao chỉ dùng khi nhảy sủa (khung 6-14 rời đất)
  const dx = P.x - e.x, dist = Math.abs(dx);
  if (e.state === 'grow') { e.vx = 0; const f0 = e.frame; adv(e, dt); if (e.frame !== f0 && GROW_FX[e.frame]) { const [sc, sh] = GROW_FX[e.frame]; fx('fxgwind', e.x, sc, 14); shake = Math.max(shake, sh); } if (e.done) { e.state = 'giant'; e.gf = 0; e.hp = e.maxhp = BI.giantHp; if (S.bigbi.anims.roar) { setAnim(e, 'roar'); shake = Math.max(shake, 10); } } return; }   // Bi gồng lên hoá khổng lồ (sheet bigbi), xong thì gầm một tiếng
  if (e.state === 'giant' && S.bigbi.anims.idle) {   // Bi khổng lồ: đứng gầm gừ / bước tới Nam / thỉnh thoảng gầm (chưa có sheet đớp, vồ)
    e.x = clamp(e.x + e.vx * dt, HX + 120, HX + W - 120);
    if (e.anim === 'hurt' || e.anim === 'roar') { e.vx *= Math.pow(0.02, dt); adv(e, dt); if (e.done) setAnim(e, 'idle'); return; }
    if (e.anim === 'gturn') { e.vx = 0; const f0 = e.frame; adv(e, dt); if (e.frame !== f0 && GTURN_FX.includes(e.frame)) { const d = GTURN_FX.indexOf(e.frame) % 2 ? 1 : -1; fx('fxgdust', e.x + d * 70, 0.85, 16, 0, d); } if (e.done) { e.face = -e.face; setAnim(e, 'idle'); } return; }   // quay đầu (sheet xoay trái -> phải), xong mới lật hướng
    if (e.anim === 'bite' || e.anim === 'pounce') {
      const A = BI.giant[e.anim]; adv(e, dt); const go = e.frame >= A.go[0] && e.frame <= A.go[1];
      e.vx = go ? e.face * (e.anim === 'pounce' ? e.pv : dist > 170 ? A.v : 0) : 0;
      if (e.anim === 'pounce' && e.frame === A.hit[0] && !e.slam) { e.slam = true; shake = Math.max(shake, 16); grassKick(e.x - e.face * 150, 10, 160); }
      if (!e.hitDone && e.frame >= A.hit[0] && e.frame <= A.hit[1] && dx * e.face > -60 && dist < A.reach && P.state !== 'dead' && P.z < 80) { e.hitDone = true; damagePlayer(A.dmg, e); }
      if (e.done) { setAnim(e, 'idle'); e.cd = BI.giantCd[0] + Math.random() * (BI.giantCd[1] - BI.giantCd[0]); }
      return;
    }
    const want = dx < 0 ? -1 : 1; e.roarT = (e.roarT ?? BI.roarT[0]) - dt;
    if (want !== e.face && dist > 60 && S.bigbi.anims.gturn) { e.vx = 0; setAnim(e, 'gturn'); adv(e, dt); return; }   // Nam ra sau lưng: quay đầu có anim chuyển tiếp
    if (e.roarT <= 0 && S.bigbi.anims.roar) { e.roarT = BI.roarT[0] + Math.random() * (BI.roarT[1] - BI.roarT[0]); e.face = want; e.vx = 0; setAnim(e, 'roar'); shake = Math.max(shake, 8); adv(e, dt); return; }
    if (e.cd <= 0 && P.state !== 'dead' && !latch) {
      const a = dist < BI.giant.bite.reach - 20 && S.bigbi.anims.bite ? 'bite' : dist < BI.giant.pounce.far && S.bigbi.anims.pounce ? 'pounce' : null;
      if (a) { e.face = want; setAnim(e, a); e.hitDone = false; e.slam = false; e.vx = 0;
        if (a === 'pounce') { const A = BI.giant.pounce; e.pv = clamp(dist - 170, 0, 380) / ((A.go[1] - A.go[0] + 1) / ANIM.bi.pounce.fps); }
        adv(e, dt); return; }
    }
    if (dist > BI.giantNear && P.state !== 'dead') { e.face = want; setAnim(e, 'walk'); e.vx = e.face * BI.giantSpeed; } else { setAnim(e, 'idle'); e.vx = 0; }
    adv(e, dt); return;
  }
  if (e.state === 'giant') { e.vx = 0; e.gf = (e.gf || 0) + dt * 8; const k = Math.floor(e.gf) % 10; e.frame = 24 + (k < 6 ? k : 10 - k); return; }   // tạm: chưa có sheet Bi khổng lồ chiến đấu -> đứng thở ở các khung cuối
  if (e.state === 'dead' && e.sheet === 'bigbi') { e.fade = e.fade || 0.001; return; }   // Chú gục khi Bi đã khổng lồ: mờ dần
  if (e.state === 'dead' && S.bi.anims.tired) {   // hết máu: nằm mệt (khung 0-7 gục xuống, 8-19 nằm thở dốc lặp)
    e.deadT += dt; e.vx *= Math.pow(0.05, dt); e.x = clamp(e.x + e.vx * dt, HX + 60, HX + W - 60);
    if (e.anim !== 'tired') setAnim(e, 'tired'); adv(e, dt); return;
  }
  if (e.state === 'dead') {   // tan vào khói: chạy ngược khung khói của lúc xuất hiện
    e.deadT += dt; e.vx *= Math.pow(0.05, dt); e.x += e.vx * dt;
    if (e.anim !== 'appear') { e.anim = 'appear'; e.frame = 10; e.ft = 0; }
    e.ft += dt; while (e.ft > 1 / 16 && e.frame > 0) { e.ft -= 1 / 16; e.frame--; }
    if (e.frame === 0 && e.ft > 0.05) e.fade = 2; return;
  }
  if (P.state === 'attack' && P.swing !== e.roll && dist < 330 && (e.x - P.x) * P.face > -40 && e.state !== 'appear' && e.state !== 'hurt' && e.state !== 'dodge' && e.state !== 'jbark' && e.state !== 'knock' && biDodges().length) {   // Nam vung kiếm về phía Bi: tung xúc xắc né 1 lần / nhát
    e.roll = P.swing; e.rollHit = Math.random() < BI.hitP;
    if (!e.rollHit) { e.face = dx < 0 ? -1 : 1; biDodge(e); }
  }
  if (['idle', 'run', 'rest', 'turn', 'rturn'].includes(e.state) && wantPull(e)) { e.state = 'pullgo'; e.charging = false; e.flee = false; setAnim(e, 'idle'); biRun(e); }   // Nam áp sát Chú, quay mặt về Chú, Bi sau lưng: bỏ dở việc đang làm, lao thật nhanh tới kéo áo
  if (e.state === 'dodge') { adv(e, dt); e.vx = e.frame < 8 ? e.face * BI.dodge[e.anim] : 0; if (e.done) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = Math.min(e.cd, 0.15); } }
  else if (e.state === 'appear') { adv(e, dt); if (e.done) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.3; } }
  else if (e.state === 'hurt') { setAnim(e, 'hurt'); adv(e, dt); if (e.done) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = Math.min(e.cd, 0.3); } }
  else if (e.state === 'bite') {
    const A = BI.atk[e.anim] || BI.atk.bite; adv(e, dt); e.vx = e.frame >= A.go[0] && e.frame <= A.go[1] ? e.face * A.v : 0;
    if (!e.hitDone && e.frame >= A.hit[0] && e.frame <= A.hit[1] && dx * e.face > -20 && dist < BI.reach + 30 && P.state !== 'dead') { e.hitDone = true; damagePlayer(BI.dmg, e); }
    if (e.done && (e.nCharge = (e.nCharge || 0) + 1) && biNeedRest(e)) { e.rested = true; e.state = 'rest'; e.restT = BI.restT[0] + Math.random() * (BI.restT[1] - BI.restT[0]); e.vx = 0; setAnim(e, S.bi.anims.rest ? 'rest' : 'idle'); }   // lần lao (cắn / lao qua) thứ 10: đứng thở nghỉ
    else if (e.done) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = BI.cd[0] + Math.random() * (BI.cd[1] - BI.cd[0]); if (Math.random() < BI.fleeP) { e.flee = true; e.fleeD = 300 + Math.random() * 180; } }   // cắn xong: nửa số lần chạy ra xa rồi quay ngoắt lao lại
  }
  else if (e.state === 'knock') {   // văng ngược ra sau: khung 4-8 bay (vòng cung), 9-16 lăn, 17-20 trượt chậm lại, 21-24 lồm cồm đứng dậy
    adv(e, dt); const f = e.frame + e.ft * ANIM.bi.knock.fps;
    e.vx = e.kd * (f < 3 ? 200 : f < 8 ? 650 : f < 16 ? 450 - (f - 8) * 35 : f < 20 ? 170 * (20 - f) / 4 : 0);
    const q = (f - 3) / 5; e.z = q > 0 && q < 1 ? BI.knockH * Math.sin(Math.PI * q) : 0;
    if ((e.x <= HX + 61 && e.vx < 0) || (e.x >= HX + W - 61 && e.vx > 0)) e.vx = 0;   // chạm tường thì dừng
    if (e.done) { e.z = 0; e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.5; }
  }
  else if (e.state === 'jbark') { e.vx = 0; adv(e, dt); const q = (e.frame + e.ft * ANIM.bi.jbark.fps - 4.5) / 9.5; e.z = q > 0 && q < 1 ? BI.jumpH * Math.sin(Math.PI * q) : 0; if (e.done) { e.z = 0; e.state = 'idle'; setAnim(e, 'idle'); e.cd = Math.min(e.cd, 0.1); } }   // nhảy tại chỗ sủa lên Nam đang lơ lửng trên đầu
  else if (e.state === 'rest') { e.vx = 0; e.restT -= dt; adv(e, dt); if (e.restT <= 0) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.2; } }   // đứng thở mệt, nghỉ một lúc
  else if (e.state === 'rturn') { adv(e, dt); e.vx = e.face * BI.speed * Math.max(0, 1 - e.frame / 5) - e.face * BI.speed * Math.max(0, (e.frame - 6) / 5); if (e.done) { e.face = -e.face; if (e.wantRest) { e.wantRest = false; e.rested = true; e.state = 'rest'; e.restT = BI.restT[0] + Math.random() * (BI.restT[1] - BI.restT[0]); e.vx = 0; setAnim(e, S.bi.anims.rest ? 'rest' : 'idle'); } else { e.state = 'run'; biRun(e); e.vx = e.face * BI.speed; if (!e.flee) biCharge(e); } } }   // đang chạy đổi hướng: phanh, xoay, chạy ngược lại (cùng quy ước lật như 'turn')
  else if (e.state === 'turn' || e.state === 'turnX') { e.vx = 0; adv(e, dt); if (e.done) { e.face = -e.face; e.state = 'idle'; setAnim(e, 'idle'); } }   // quay đầu (sheet xoay trái->phải; quay ngược thì lật cả chuỗi, giữ face cũ tới khi xong)
  else if (e.state === 'pullgo') {   // chạy thật nhanh tới sau lưng Nam, tới chỗ Bi đứng ở khung đầu sheet kéo áo thì bắt đầu
    const tx = P.x + P.face * S.npull.biStart, d = tx - e.x;
    if (!canPull()) { if (P.state === 'dead' || pullDone) { e.state = 'idle'; setAnim(e, 'idle'); } else { e.vx = 0; setAnim(e, 'idle'); adv(e, dt); } return; }
    if (Math.abs(d) < 22) { e.x = tx; e.face = P.face; startPull(e); return; }
    e.face = d < 0 ? -1 : 1; if (!/^run\d?$/.test(e.anim)) biRun(e); e.vx = e.face * BI.speed * BI.pullSpeed; adv(e, dt);
  }
  else {
    if (e.state === 'run' && !e.flee && e.face === (dx < 0 ? -1 : 1)) {   // chạy tới Nam: tới đúng khoảng cách Bi ở khung đầu từng sheet chung thì tung xúc xắc pha đó (1 lần mỗi lượt lao)
      e.lr = e.lr || {};
      for (const kind in BIX) {
        const k = BIX[kind], m = S[k.sh]; if (!m || bixDone[kind]) continue; const d0 = m.biStart;
        if (dist > d0 + 60) e.lr[kind] = false;
        else if (!e.lr[kind] && dist <= d0 + 15) { e.lr[kind] = true; if (namFree() && Math.random() < k.p) { e.x = P.x - e.face * d0; startLatch(e, kind); return; } }
      }
    }
    const wall = e.x <= HX + 75 || e.x >= HX + W - 75;
    if (e.state === 'run' && e.flee) {   // chạy ra xa
      if (dist > e.fleeD || (wall && e.vx * (e.x - HX - W / 2) > 0)) { e.flee = false; }
      else { e.vx = e.face * BI.speed; adv(e, dt); e.x = clamp(e.x + e.vx * dt, HX + 60, HX + W - 60); return; }
    }
    if (e.state === 'run' && e.charging) {   // lao thẳng qua người Nam, quá đà rồi mới quay lại
      if (!e.hitPass && dist < 55 && P.z < 60 && P.state !== 'dead') { e.hitPass = true; damagePlayer(BI.dmg, e); }
      if ((e.x - P.x) * e.face > e.over || (wall && e.vx * (e.x - HX - W / 2) > 0)) { e.charging = false; if (biNeedRest(e)) e.wantRest = true; }
      else { e.vx = e.face * BI.speed * 1.15; adv(e, dt); e.x = clamp(e.x + e.vx * dt, HX + 60, HX + W - 60); return; }
    }
    if (S.bi.anims.jbark && !e.flee && (P.gO > 0 || keys.jump) && P.z > 50 && dist < 70 && P.state !== 'dead') { e.state = 'jbark'; e.vx = 0; setAnim(e, 'jbark'); adv(e, dt); return; }   // Nam giữ nút nhảy lơ lửng ngay trên đầu: Bi nhảy lên sủa
    const want = (dx < 0 ? -1 : 1) * (e.flee ? -1 : 1);
    if (want !== e.face && (dist > 30 || e.flee) && e.state === 'run' && S.bi.anims.rturn && (dist > BI.reach || e.flee)) { e.state = 'rturn'; setAnim(e, 'rturn'); adv(e, dt); e.x = clamp(e.x + e.vx * dt, HX + 60, HX + W - 60); return; }
    if (want !== e.face && (dist > 30 || e.flee)) { const T = biTurns(); if (T.length) { e.state = 'turn'; setAnim(e, T[Math.floor(Math.random() * T.length)]); e.vx = 0; adv(e, dt); e.x = clamp(e.x, HX + 60, HX + W - 60); return; } e.face = want; }
    if (e.flee) { e.state = 'run'; biRun(e); e.vx = e.face * BI.speed; }
    else if (P.state === 'dead' || e.cd > 0) { e.state = 'idle'; setAnim(e, 'idle'); e.vx = 0; }
    else if (dist > BI.reach) { if (e.state !== 'run') biCharge(e); e.state = 'run'; biRun(e); e.vx = e.face * BI.speed; }
    else { const L = Object.keys(BI.atk).filter((k) => S.bi.anims[k]); e.state = 'bite'; e.hitDone = false; e.vx = 0; setAnim(e, L[Math.floor(Math.random() * L.length)] || 'bite'); }   // chọn ngẫu nhiên một kiểu tấn công
    adv(e, dt);
  }
  if (e.state !== 'run' && e.state !== 'bite' && e.state !== 'dodge' && e.state !== 'rturn' && e.state !== 'pullgo' && e.state !== 'knock') e.vx *= Math.pow(0.02, dt);
  e.x = clamp(e.x + e.vx * dt, HX + 60, HX + W - 60);
}
// Chú: đi tới gần Nam, chém ngang / chém bổ (chọn ngẫu nhiên), nghỉ giữa các đòn. Đang vung kiếm thì không bị ngắt.
const CHU = { reach: 200, speed: 150, dmg: 2, hit: { slash: [11, 13], slash2: [10, 12] }, cd: [0.9, 1.7], blockP: 0.45, blockT: 0.75, drunkAt: 0.35, sumAt: 0.5 };
// Chú điều khiển Bi: mỗi hành động của Bi có 1 dáng ra lệnh tương ứng
const BI_CMD = (a) => (/^run/.test(a) ? 'cmdrun' : /^(bite|jbark)/.test(a) ? 'cmdatk' : /^dodge/.test(a) ? 'cmddodge' : null);
function chuCmd(e, dt) {
  const b = enemies.find((o) => o.bi && o.state !== 'dead'), want = b && S.chu.anims.cmdrun ? BI_CMD(b.anim) : null, ba = b ? b.anim : null;
  const fresh = ba !== e.bA; e.bA = ba;
  if (e.anim === 'cmdrun' && want !== 'cmdrun') { e.cmdBack = true; }   // Bi thôi chạy: hạ tay chỉ xuống (chạy ngược đoạn giơ tay)
  if (e.cmdBack) {
    if (want === 'cmdrun') { e.cmdBack = false; }
    else { e.frame = Math.min(e.frame, 9); e.ft += dt; if (e.ft >= 1 / 18) { e.ft = 0; e.frame--; } if (e.frame >= 0 && !(want && fresh)) return; e.cmdBack = false; e.anim = ''; }
  }
  if (want === 'cmdrun') { setAnim(e, 'cmdrun'); adv(e, dt); return; }
  if (want && fresh) { e.anim = ''; setAnim(e, want); }   // Bi bắt đầu cắn / né: ra lệnh lại từ đầu
  if ((e.anim === 'cmdatk' || e.anim === 'cmddodge') && !e.done) { adv(e, dt); return; }
  setAnim(e, 'idle'); adv(e, dt);
}
function chuTurn(e, want, after) {   // bắt đầu xoay người sang hướng want (có sheet 'turn'); trả về true nếu đã bắt đầu
  if (!S.chu.anims.turn) return false;
  e.state = 'turn'; e.tf = want; e.after = after; e.vx = 0; setAnim(e, 'turn'); return true;
}
function updChu(e, dt) {
  e.flash = Math.max(0, e.flash - dt * 5);
  if (e.state === 'dead') { e.deadT += dt; e.vx *= Math.pow(0.05, dt); e.x += e.vx * dt; return; }
  e.cd = (e.cd ?? 1.2) - dt;
  const dx = P.x - e.x, dist = Math.abs(dx);
  const biUp = enemies.some((o) => o.bi && o.state !== 'dead');
  if (S.bi && !e.summoned && e.hp <= e.maxhp * CHU.sumAt && (e.state === 'idle' || e.state === 'walk' || e.state === 'block')) {   // còn nửa máu: ra góc phải gọi Bi (Nam lùi về góc trái đứng nhìn)
    e.summoned = true; e.state = 'goR'; e.vx = 0; cine = { nam: 'walk', nx: HX + 150 };
  }
  if (!e.drunk && !biUp && (e.summoned || !S.bi) && e.hp <= e.maxhp * CHU.drunkAt && (e.state === 'idle' || e.state === 'walk' || e.state === 'block' || e.state === 'watch')) { e.state = 'drink'; setAnim(e, 'drink'); e.vx = 0; }   // gần hết máu -> uống rượu
  if (e.state === 'goR') {   // đi ra cuối màn hình bên phải, quay lại chờ Nam lùi xong rồi gọi Bi
    const tx = HX + W - 140;
    const back = S.chu.anims.walkb && P.x < e.x;   // Nam ở bên trái: lùi dần ra góc, mặt vẫn nhìn Nam
    if (back && e.face !== -1 && chuTurn(e, -1, 'goR')) { /* đang quay lưng về Nam: xoay lại trước rồi mới lùi */ }
    else if (e.x < tx - 4) { if (back) { e.face = -1; setAnim(e, 'walkb'); e.vx = CHU.speed * 1.1; } else { e.face = 1; setAnim(e, 'walk'); e.vx = CHU.speed * 1.3; } adv(e, dt); }
    else if (e.face !== -1 && chuTurn(e, -1, 'goR')) { /* tới góc mà đang quay lưng: xoay lại */ }
    else { e.vx = 0; e.face = -1; setAnim(e, 'idle'); adv(e, dt); if (!cine || cine.nam === 'done') { e.state = 'summon'; e.sumDone = false; setAnim(e, 'summon'); } }
  }
  else if (e.state === 'summon') {   // đập tay xuống sàn (khung 10) -> ấn chú lan ra giữa sàn đại sảnh, Bi hiện ra giữa màn hình
    if (!(SEAL && !SEAL.bi && e.frame >= SEAL_HOLD)) adv(e, dt);   // giữ tay áp sàn tới khi Bi hiện
    if (!e.sumDone && e.frame >= 11) { e.sumDone = true; shake = Math.max(shake, 6); grassKick(e.x + e.face * 60, 6, 120);
      if (S.fxseal) SEAL = { x: HX + W / 2, t: 0, face: e.face, bi: false, out: 0 }; else spawnBi(HX + W / 2, e.face); }
    if (e.done) { e.state = 'watch'; setAnim(e, 'idle'); }
  }
  else if (e.state === 'turn') { e.vx = 0; adv(e, dt); if (e.done) { e.face = e.tf; e.state = e.after || 'idle'; e.after = null; setAnim(e, 'idle'); } }   // xoay người: vẽ theo hướng cũ, xong mới đổi hướng
  else if (e.state === 'dodge') { adv(e, dt); e.vx = e.anim === 'dodge1' && e.frame >= 3 && e.frame < 10 ? -e.face * 300 : 0; if (e.done) { e.state = 'watch'; setAnim(e, 'idle'); } }   // bật lùi: lùi thật; ngả người / cúi rạp: tại chỗ
  else if (e.state === 'angry') { e.vx = 0; adv(e, dt); if (e.done) { const b = S.bigbi && enemies.find((o) => o.bi && o.state === 'dead' && o.sheet === 'bi' && !o.fade);
    if (b) { b.state = 'grow'; b.sheet = 'bigbi'; b.vx = 0; setAnim(b, 'grow'); e.state = 'gwatch'; setAnim(e, 'idle'); } else { e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.3; } } }
  else if (e.state === 'gwatch') { e.vx = 0; adv(e, dt); const b = enemies.find((o) => o.bi && o.state === 'grow'); if (!b) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.3; } else e.face = b.x < e.x ? -1 : 1; }   // đứng nhìn Bi hoá khổng lồ   // Bi gục: Chú tức giận, bực bội (sau đó Bi hoá khổng lồ, chờ sheet)
  else if (e.state === 'drink') { adv(e, dt); if (e.done) { e.drunk = true; e.T.name = 'Chú say'; e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.3; } }
  else if (e.state === 'hurt') { setAnim(e, 'hurt'); adv(e, dt); if (e.done) { e.state = 'idle'; setAnim(e, 'idle'); e.cd = Math.min(e.cd, 0.35); } }
  else if (e.state === 'block' || e.state === 'bhit') {      // đỡ: giơ kiếm chắn, giữ thế (lặp khung 7–12); bị chém vào kiếm -> 'bhit' rồi về thế đỡ
    const want = dx < 0 ? -1 : 1;   // Nam vòng ra sau lưng (nhảy qua đầu): bỏ thế đỡ, xoay người lại
    if (want !== e.face && dist > 40 && chuTurn(e, want, 'idle')) { e.x = clamp(e.x + e.vx * dt, HX + 80, HX + W - 80); return; }
    e.face = want; e.blockT -= dt; adv(e, dt);
    if (e.state === 'bhit' && e.done) { e.state = 'block'; setAnim(e, 'block'); e.frame = 6; }
    else if (e.state === 'block' && e.done) { e.frame = 6; e.done = false; }
    if (e.state === 'block' && e.blockT <= 0 && P.state !== 'attack') { e.state = 'idle'; setAnim(e, 'idle'); e.cd = 0.12; }   // đỡ xong phản đòn ngay
  }
  else if (e.state === 'atk') {
    adv(e, dt);
    const h = CHU.hit[e.anim];
    if (!e.hitDone && e.frame >= h[0] && e.frame <= h[1] && dx * e.face > -30 && dist < CHU.reach + 40 && P.state !== 'dead') { e.hitDone = true; damagePlayer(CHU.dmg, e); }
    if (e.done) { e.state = 'idle'; e.cd = CHU.cd[0] + Math.random() * (CHU.cd[1] - CHU.cd[0]); setAnim(e, 'idle'); }
  } else {
    const want = dx < 0 ? -1 : 1;
    if (want !== e.face && S.chu.anims.turn) {   // Nam sang phía bên kia: xoay người (đang sát nhau thì đứng chờ Nam ra xa chút rồi mới xoay, không lật tức thì)
      if (dist > 40) chuTurn(e, want, e.state === 'watch' ? 'watch' : 'idle'); else { e.vx = 0; setAnim(e, 'idle'); adv(e, dt); }
      e.x = clamp(e.x + e.vx * dt, HX + 80, HX + W - 80); return;
    }
    e.face = want;
    if (e.state === 'watch' && !biUp) e.state = 'idle';   // Bi đã gục: Chú quay lại đánh
    if (biUp) { e.state = 'watch'; e.vx = 0; chuCmd(e, dt); }   // Bi còn trên trận: đứng ở góc phải điều khiển Bi
    else if (P.state === 'dead') { e.state = 'idle'; setAnim(e, 'idle'); }
    else if (P.state === 'attack' && dist < CHU.reach + 90 && (P.x - e.x) * P.face < 0 && e.blockRoll !== P.atk) {   // Nam vung kiếm: tung xúc xắc đỡ 1 lần / đòn
      e.blockRoll = P.atk;
      if (Math.random() < CHU.blockP) { e.state = 'block'; e.blockT = CHU.blockT; e.vx = 0; setAnim(e, 'block'); }
    }
    if (e.state === 'block' || e.state === 'watch') { /* vừa vào thế đỡ / đứng nhìn */ }
    else if (dist > CHU.reach) { e.state = 'walk'; setAnim(e, 'walk'); e.vx = e.face * CHU.speed; }
    else if (e.cd <= 0) { e.state = 'atk'; e.hitDone = false; e.vx = 0; const a = e.lastA === 'slash' ? 'slash2' : e.lastA === 'slash2' ? 'slash' : (Math.random() < 0.5 ? 'slash' : 'slash2'); e.lastA = a; setAnim(e, a); }
    else { e.state = 'idle'; setAnim(e, 'idle'); }
    if (e.state !== 'block' && e.state !== 'watch') adv(e, dt);
  }
  if (e.state !== 'walk') e.vx *= Math.pow(0.02, dt);
  e.x = clamp(e.x + e.vx * dt, HX + 80, HX + W - 80);
}
const TYPES = {
  ninja: { sheet: 'ninja', hp: 3, speed: 230, reach: 120, dmg: 1, wind: 1 },
  thrower: { sheet: 'ninja', hp: 3, speed: 210, reach: 120, dmg: 1, wind: 1, thrower: true },
  elite: { sheet: 'elite', hp: 7, speed: 290, reach: 130, dmg: 2, wind: 0.7, throws: true, elite: true },
  wninja: { sheet: 'wninja', hp: 3, speed: 250, reach: 150, dmg: 1, wind: 1, water: true },   // ninja nước: chỉ ở dưới sông
  boss: { sheet: 'elite', hp: 20, speed: 300, reach: 150, dmg: 2, wind: 0.62, throws: true, elite: true, boss: true, scale: 1.22 },
};
// 3 kiểu chém (chọn ngẫu nhiên, không lặp đòn vừa ra) x 3 nhịp combo (nhát 3 mạnh, đánh văng)
const SLASH = {
  slashd: { hit: [8, 10], range: [0, 200], lunge: { 6: 240, 7: 220, 8: 120 }, chain: 12, arc: [-120, 40, 150, 30] },
  slashh: { hit: [8, 10], range: [0, 210], lunge: { 5: 220, 6: 240, 7: 140 }, chain: 12, arc: [170, -5, 165, 34], sy: 0.34 },
  slashu: { hit: [7, 9], range: [0, 195], lunge: { 5: 200, 6: 240, 7: 140 }, chain: 12, arc: [130, -75, 150, 30] },
};
const STEP = [{ dmg: 1, kb: 230 }, { dmg: 1, kb: 250 }, { dmg: 2, kb: 560, heavy: true, lungeK: 1.6, range2: 25 }];
const PATK = {
  jattack: { hit: [13, 18], dmg: 2, range: [-10, 210], kb: 320, lunge: {}, chain: 99, next: null, arc: [-95, 85, 165, 34], air: true },
  gslash: { hit: [8, 10], dmg: 2, range: [-10, 215], kb: 320, lunge: {}, chain: 99, next: null, arc: [-120, 40, 165, 34], air: true, gl: true },   // giữ nhảy (đang lướt) + chém
};
// chém khi lướt (sheet gslash 18 khung): vung kiếm lên đầu, nhát chém 8-10 nhanh, thu kiếm về dáng lướt
// giữ nút chém: gồng (sheet pcharge 'charge': khung 0-7 vung kiếm lên, 8-17 lặp giữ thế); nhả: bổ mạnh ('strike', khung 5 = kiếm chạm đất)
const CHARGE_HOLD = 0.22, CHARGE_FULL = 0.85, CH_UP = 0.05, CH_LOOP = 0.07;
const STRIKE_TIP = 140;   // mũi kiếm chạm đất ở khung 5, tính từ chân Nam
// effect vệt kiếm (fxstrike): khung 0-5 chạy cùng nhịp anim bổ (khung 5 = chớp sáng lúc chạm đất), sau đó tự chạy
const FXS_D = [.032, .03, .026, .024, .024, ...Array(13).fill(.05)];
const ST_D = [.032, .03, .026, .024, .024, .03, .06, .06, .06, .06, .06, ...Array(7).fill(.045)];
const GSL_D = [...Array(8).fill(.034), ...Array(3).fill(.024), ...Array(2).fill(.04), ...Array(5).fill(.04)];   // 0-7 vung kiếm lên, 8-10 chém, 11-17 thu về dáng lướt
const SPEED = 300, JUMPV = 900, G = 2500;
const GLIDE_FPS = 14, GLIDE_HOLD = 0.25;
const GLIDE_MAX = 2.2, GLIDE_G = 0.25, GLIDE_V = 140, GLIDE_LAND = 46;   // GLIDE_LAND: còn cách đất bấy nhiêu px thì khép áo, vào dáng chuẩn bị đáp (khung nhảy 14-17)   // lơ lửng khi giữ nút nhảy

const keys = {}, pressed = {};
let scene = 'world', trans = null, state = 'title', P, enemies, shots, parts, arcs, camX, shake, hitstop, slow, slowT, score, waveIdx, wave, lock, banner, t0, clock, petals, redFlash, best = 0;
try { best = +localStorage.getItem('ksrt-best') || 0; } catch (e) { best = 0; }

function newGame() {
  cine = null; latch = null; bixDone = {}; pullDone = false;
  P = { tab: 'hero', sheet: 'hero', scale: 1, x: 260, z: 0, vx: 0, vz: 0, face: 1, anim: 'idle', frame: 0, ft: 0, hp: 30, maxhp: 30, inv: 0, flash: 0,
    state: 'idle', buf: false, hitSet: new Set(), blockT: 0, combo: 0, comboT: 0, hurtT: 0, swung: false };
  WDIST.length = 0; STAINS = []; enemies = []; shots = []; parts = []; arcs = []; camX = 0; shake = 0; hitstop = 0; slow = 1; slowT = 0; score = 0; waveIdx = 0; wave = null; lock = null; CROC = null; CNJ = null;
  DEBRIS = []; BITS = []; if (RV) { if (!RV.all) RV.all = RV.rafts.slice(); RV.rafts.length = 0; RV.rafts.push(...RV.all); for (const r of RV.rafts) r.brk = null; }   // bè bị cắn nát: chơi lại thì có lại
  initSocs(); initLeaves(); initCrows(); FEATHERS = [];
  banner = null; scene = 'world'; trans = null; clock = 0; redFlash = 0;
}
function spawnEnemy(type, side) {
  const T = TYPES[type];
  if (T.water) { if (RV) spawnWN(side); return; }
  const x = side > 0 ? camX + W + 80 : camX - 80;
  enemies.push({ tab: 'ninja', sheet: T.sheet, type, T, x, z: 0, vz: 0, vx: 0, face: -side, anim: 'run', frame: 0, ft: 0, hp: T.hp, maxhp: T.hp, flash: 0,
    state: 'idle', cd: rand(0.6, 1.2), tcd: rand(1, 2.5), wind: T.wind, scale: (T.scale || 1) * 1.04, deadT: 0, boss: !!T.boss, elite: !!T.elite });
  const e = enemies[enemies.length - 1];
  if (!solidAt(x)) {
    const r = raftAt(lock ? (lock.min + lock.max) / 2 : P.x) || raftAt(P.x);
    if (r) { e.x = side > 0 ? Math.min(r.x + r.w - 90, camX + W - 60) : Math.max(r.x + 90, camX + 60); e.z = 1; e.base = rDrop(r); e.vz = 980; e.air = true; e.vx = -side * 120; splash(e.x, 0.9); }
  }
}

/* ============================================================ effects */
// ===== MÁU: chém trúng người -> máu bắn ra theo hướng nhát chém, vài giọt rơi xuống đất thành vết loang nằm lại rồi nhạt dần =====
// mật độ thấp: thường 2-4 giọt, đòn nặng 4-6. Sheet (khi có): fxblood/fxblood2... = tia máu bắn ở vết thương (random, không lặp liền),
// blooddrop = giọt máu đang bay, bloodsplat = vết máu trên đất (mỗi ô một kiểu). Chưa có sheet thì giọt / vết là chấm đỏ sẫm như cũ.
const BLOOD = { drops: [2, 4], heavy: [4, 6], life: 8, fade: 1.2, max: 30 };
let STAINS = [];
function bleed(x, y, dir, heavy) {
  const nm = mainVar('fxblood'); if (nm) parts.push({ k: 'fx', nm, x, y, vx: 0, vy: 0, l: 0, m: S[nm].count / 24, sc: heavy ? 0.62 : 0.48, fl: dir, still: 1 });
  const [a, b] = heavy ? BLOOD.heavy : BLOOD.drops, n = Math.floor(rand(a, b + 1));
  for (let i = 0; i < n; i++) parts.push({ k: 'blood', x: x + rand(-8, 8), y: y + rand(-8, 8), vx: dir * rand(70, heavy ? 380 : 300), vy: -rand(60, heavy ? 380 : 300), l: 0, m: 4, r: rand(2.5, heavy ? 6 : 5), v: Math.random() });
}
function bloodLand(q) {   // giọt chạm đất / mặt nước
  const x = q.x;
  if (RV && overWater(x) && dropAt(x) === null) { parts.push({ k: 'ripple', x, y: GROUND + RV.waterTop + 8, l: 0, m: 0.6, r: 8 }); return true; }   // rơi xuống sông: tan vào nước
  if (raftAt(x)) return true;                                    // rơi trên bè (bè trôi, nhấp nhô): không để vết
  const gy = GROUND + (dropAt(x) || 0) + q.dz;
  if (q.y < gy) return false;
  STAINS.push({ x, y: gy, r: q.r, t: 0, v: q.v, rot: rand(-0.15, 0.15) }); if (STAINS.length > BLOOD.max) STAINS.shift();
  return true;
}
function updStains(dt) { for (const s of STAINS) s.t += dt; STAINS = STAINS.filter((s) => s.t < BLOOD.life); }
function drawStains() {
  for (const s of STAINS) {
    const x = s.x - camX; if (x < -60 || x > W + 60) continue;
    const a = Math.min(1, (BLOOD.life - s.t) / BLOOD.fade) * Math.min(1, s.t / 0.06);   // loang ra rất nhanh lúc chạm, cuối đời nhạt dần
    const m = S.bloodsplat, im = IMG.bloodsplat && IMG.bloodsplat.img;
    ctx.globalAlpha = a;
    if (m && im) { const i = Math.floor(s.v * m.count), sc = s.r / 5 * (m.sc || 0.25); ctx.drawImage(im, (i % m.cols) * m.cell, Math.floor(i / m.cols) * m.cellH, m.cell, m.cellH, x - m.anchor[0] * sc, s.y - m.anchor[1] * sc, m.cell * sc, m.cellH * sc); }
    else { ctx.fillStyle = '#6e1420'; ctx.beginPath(); ctx.ellipse(x, s.y, s.r * 1.9, s.r * 0.5, s.rot, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
function burst(x, y, dir, n, heavy) {
  for (let i = 0; i < n; i++) { const a = (dir > 0 ? 0 : Math.PI) + rand(-0.9, 0.9), s = rand(380, heavy ? 1100 : 800); parts.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0, m: rand(0.12, 0.25), c: Math.random() < 0.6 ? '#fff6dc' : '#ffcf6a' }); }
  parts.push({ k: 'ring', x, y, l: 0, m: 0.18, r: heavy ? 70 : 46 });
}
function dust(x, n = 5) { for (let i = 0; i < n; i++) parts.push({ k: 'dust', x: x + rand(-20, 20), y: GROUND - 4, vx: rand(-80, 80), vy: rand(-50, -10), l: 0, m: rand(0.35, 0.6), r: rand(8, 16) }); }
// ===== BỤI THEO CHUYỂN ĐỘNG (cùng tư duy với sóng nước) =====
// Không làm khói riêng cho từng động tác: đánh giá chuyển động + lực rồi ghép mảnh bụi nhỏ / vừa / to (nhiều biến thể, random) theo cường độ I (0..1).
//  - chạy bình thường: rất nhẹ (gót chân hất chút bụi phía sau); càng nhanh càng nhiều; đứng yên / đi chậm: không có bụi
//  - lực mạnh (phanh gấp, đổi hướng, bật đi, lao, bị đánh bật lùi): chân miết đất -> bụi bắn theo hướng ngược với lực, to theo độ lớn lực
//  - tiếp đất: sheet chính fxland giữ nguyên; rơi mạnh thì thêm mảnh bụi loang ra hai bên theo lực rơi
// Sheet bụi chính (nhảy, tiếp đất, dậm, bổ kiếm) giữ nguyên. Thêm biến thể: chỉ cần thêm dòng vào tầng. dir: hướng bụi bay trong sheet (1 = sang phải).
const DV = {
  tiers: [
    [{ nm: 'fxdsmall2', sc: [0.18, 0.35], fps: 20, dir: 1 }, { nm: 'fxdsmall3', sc: [0.15, 0.3], fps: 20, dir: 1 }],   // nhỏ: vệt bụi sát đất, vài hạt đất bật (cao tới mắt cá)
    [{ nm: 'fxdmid1', sc: [0.33, 0.55], fps: 18, dir: 1 }, { nm: 'fxdmid2', sc: [0.3, 0.5], fps: 18, dir: 1 }],      // vừa: bụi cuộn khi phanh, đạp đất bật đi (cao tới gối)
    [{ nm: 'fxdbig1', sc: [0.55, 0.95], fps: 17, dir: 1 }, { nm: 'fxdbig2', sc: [0.55, 0.95], fps: 17, dir: 1 }],   // to: cuộn bụi lớn (tới hông), tường bụi thấp rộng
  ], MIN: 0.08,
};
function dustBit(x, I, dir) {
  if (I < DV.MIN || !dusty(x) || x - camX < -200 || x - camX > W + 200) return;
  const T = DV.tiers.map((t) => t.filter((v) => S[v.nm])), f = clamp(I * 3 + rand(-0.3, 0.3), 0, 2.999);
  let k = Math.floor(f); if (!T[k].length) { if (k === 0) return; const alt = [k - 1, k + 1].find((q) => q > 0 && T[q] && T[q].length); if (alt == null) return; k = alt; }   // chuyển động nhẹ không bao giờ bị đẩy lên bụi to
  const v = pickVar('d' + k, T[k]), t = f - Math.floor(f), sc = (v.sc[0] + (v.sc[1] - v.sc[0]) * t) * rand(0.88, 1.12);
  parts.push({ k: 'fx', nm: v.nm, x, y: GROUND + 2, vx: 0, vy: 0, l: 0, m: S[v.nm].count / (v.fps || 16) * rand(0.9, 1.15), sc, fl: (dir || (Math.random() < 0.5 ? 1 : -1)) * v.dir, still: 1 });
}
function dustEmit(o, key, I, dt, at) {   // phát mảnh bụi đều theo cường độ: càng mạnh càng dày
  if (I < DV.MIN) { o[key] = 0; return; }
  o[key] = (o[key] || 0) + dt * (1.5 + 7 * I);
  while (o[key] >= 1) { o[key] -= rand(0.7, 1.3); const [x, d] = at(); dustBit(x, I, d); }
}
function updDust(dt) {
  if (!dt) return;
  for (const e of [P, ...enemies]) {
    const pv = e.dpv ?? e.vx; e.dpv = e.vx;
    if (e.z > 0.5) { e.dvz = e.vz; e.dAir = true; e.dAcc = 0; continue; }
    const land = e.dAir; e.dAir = false;
    if (e.wet || e.carried || !dusty(e.x)) { e.dAcc = 0; continue; }
    const s = e.scale || 1, sp = Math.abs(e.vx), mv = Math.sign(e.vx) || e.face || 1;
    if (land && e.state !== 'stomp') { const I = clamp((-(e.dvz || 0) - 700) / 1400, 0, 1) * s; if (I >= DV.MIN) for (const sd of [-1, 1]) for (let i = 0, n = Math.round(1 + 2 * I); i < n; i++) dustBit(e.x + sd * rand(30, 80) * s, I, sd); }   // rơi mạnh: bụi loang ra hai bên
    e.dAcc = (e.dAcc || 0) + (Math.abs(e.vx - pv) / dt - (e.dAcc || 0)) * Math.min(1, dt * 10);   // độ lớn lực ngang (gia tốc, làm mượt)
    dustEmit(e, 'dR', clamp((sp - 120) / SPEED, 0, 1.6) * 0.18 * s, dt, () => [e.x - mv * rand(20, 50) * s, -mv]);   // chạy: gót hất bụi ra sau
    const ad = -Math.sign(e.vx - pv) || mv;
    if (e.state === 'dash') {   // lao đâm (bấm đúp): hai chân miết đất suốt cú lao -> bụi ngay dưới chân, hất ra sau, dày/to theo tốc độ lao
      if (!e.dKick && sp > 300) { e.dKick = true; for (let i = 0; i < 2; i++) dustBit(e.x - e.face * rand(30, 70), 0.5, -e.face); }   // cú đạp bật đi
      dustEmit(e, 'dD', clamp(sp / 1150, 0, 1) * 0.6, dt, () => [e.x + e.face * rand(-70, 40), -e.face]);
    } else e.dKick = false;
    dustEmit(e, 'dA', clamp((e.dAcc - 1000) / 7000, 0, 1) * s, dt, () => [e.x + ad * rand(40, 85) * s, ad]);   // lực: bụi bắn ngược hướng lực (sinh cách chân một đoạn, không đè lên người)
  }
}
const JUMP_FX = ['fxjump', 'fxjump2', 'fxjump3']; let lastJumpFx = '';   // khói bật nhảy: chỉ dùng cho nhảy, chọn ngẫu nhiên, không lặp lại kiểu vừa dùng
function jumpFx() { const a = JUMP_FX.filter(n => S[n] && n !== lastJumpFx); lastJumpFx = a.length ? a[Math.floor(Math.random() * a.length)] : lastJumpFx; return lastJumpFx; }
const WFX_RE = /^fx(splash|stompw|wfall|wjump|wstroke|wwake|raftlap|wsmall|wbig|wring|wmid|wstrike|wspray|bloodwater|bw[SMLR]|foam[A-Z]?)\d*$/;   // té nước / sóng: vẽ ở lớp nước (sau đá phía trước)
const fxDrawn = (nm) => FX_DRAWN[nm] || (nm !== 'fxsplash' && WFX_RE.test(nm));
const FX_DRAWN = { fxblood: 1, fxblood2: 1, fxdmid1: 1, fxdmid2: 1, fxdbig1: 1, fxdbig2: 1, fxdsmall: 1, fxdsmall2: 1, fxdsmall3: 1, fxgwind: 1, fxgdust: 1, fxstomp: 1, fxstompw: 1, fxwfall: 1, fxwjump: 1, fxwstroke: 1, fxwwake: 1, fxraftlap: 1, fxwsmall: 1, fxwbig: 1, fxwsmall2: 1, fxwsmall3: 1, fxwmid1: 1, fxwmid2: 1, fxwmid3: 1, fxwbig2: 1 };   // sheet tự vẽ đoạn tan + đá vụn: không thêm bụi/sỏi rời, chỉ mờ nhẹ ở cuối
function fx(nm, x, sc = 1, fps = 15, vx = 0, fl = 1) {   // fl = -1: lật ngang (bụi bay sang trái)
  if (!S[nm]) return;
  parts.push({ k: 'fx', nm, x, y: GROUND + 2, vx: vx * 0.3, vy: 0, l: 0, m: S[nm].count / fps, sc, fl, still: fxDrawn(nm) });   // sheet vẽ sẵn: đứng yên sát đất, không trôi lên
  if (fxDrawn(nm)) return;
  const land = nm === 'fxland', n = Math.round((land ? 9 : 6) * sc);
  for (let i = 0; i < n; i++) {           // bụi mềm loang ra hai bên, bay lên và nhạt dần
    const d = Math.random() < 0.5 ? -1 : 1, sp = rand(land ? 90 : 40, land ? 260 : 140) * sc;
    parts.push({ k: 'puff', x: x + d * rand(5, 30) * sc, y: GROUND - rand(4, 22) * sc, vx: d * sp + vx * 0.25, vy: -rand(10, land ? 50 : 90) * sc,
      l: -rand(0, 0.12), m: rand(0.9, 1.6), r: rand(14, 26) * sc, g: rand(1.8, 3) });
  }
  for (let i = 0; i < (land ? 6 : 3); i++) {   // sỏi đất văng
    const d = Math.random() < 0.5 ? -1 : 1;
    parts.push({ k: 'pebble', x: x + d * rand(5, 25) * sc, y: GROUND - 4, vx: d * rand(80, 260) * sc + vx * 0.2, vy: -rand(220, 480) * sc, l: 0, m: rand(0.6, 0.9), r: rand(2, 4.5) * sc, b: 0 });
  }
}
function text(x, y, s, c, size = 26) { parts.push({ k: 'text', x, y, vx: 0, vy: -70, l: 0, m: 0.9, s, c, size }); }
function arc(x, y, face, def, col, sy) { arcs.push({ x, y, face, a0: def[0], a1: def[1], r: def[2], w: def[3], l: 0, m: 0.16, col, sy: sy || 1 }); }

/* ============================================================ combat */
// phi tiêu bị chém phản lại trúng địch: chết ngay tại chỗ (anim 'deathstar': phi tiêu cắm vào đầu, máu bắn, ngã xuống)
function starKill(e, dir) {
  e.hp = 0; e.flash = 1; e.state = 'dead'; e.vx = 0; e.deadT = 0;
  setAnim(e, S[e.sheet].anims.deathstar ? 'deathstar' : 'death');
  const hy = GROUND - hz(e) - 150 * e.scale;
  burst(e.x, hy, dir, 14, true); bleed(e.x, hy, dir, true); sfx('hit'); sfx('death'); hitstop = 0.1; shake = Math.max(shake, 10);
  P.combo++; P.comboT = 1.8;
  const pts = (e.elite ? 300 : 100) * 2;
  score += pts; text(e.x, hy - 60, 'Gậy ông đập lưng ông! +' + pts, '#ffe6a8', 24);
  if (enemies.filter((o) => o.state !== 'dead').length === 0) { slow = 0.25; slowT = 0.6; }
}
// ninja chết: chọn ngẫu nhiên 1 trong các kiểu chết (death + die1..die7), không lặp kiểu vừa dùng; die1/die2 bị văng mạnh ra xa (vx lớn, ma sát xác giữ nguyên)
const DIE_FAR = { die1: 3.4, die2: 3.0 }; let lastDie = '';
function deathAnim(e) { const A = S[e.sheet].anims, pool = ['death', 'die1', 'die2', 'die3', 'die4', 'die5', 'die6', 'die7'].filter((a) => A[a] && a !== lastDie); lastDie = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'death'; return lastDie; }
function hitEnemy(e, dmg, dir, kb, heavy) {
  if (e.latched || e.rf) return false;   // đang ngã khỏi bè: không trúng
  if (e.croc) return crocHit(e, dmg, dir, heavy);
  if (e.bi && (e.state === 'grow' || (e.state === 'giant' && !S.bigbi.anims.hurt))) return false;   // đang hoá khổng lồ: không đánh được
  if (e.bi && e.sheet === 'bi' && biDodges().length) {   // Bi né rất giỏi: chỉ 20% số nhát trúng
    if (e.state === 'dodge' || e.state === 'knock') return;
    const own = P.state === 'attack' && e.roll === P.swing;
    if (own ? !e.rollHit : Math.random() >= BI.hitP) { e.face = dir < 0 ? 1 : -1; biDodge(e); if (P.state === 'attack') { e.roll = P.swing; e.rollHit = false; } return; }
  }
  if (e.chu && e.state !== 'dead' && e.state !== 'summon' && e.state !== 'goR' && enemies.some((o) => o.bi && o.state !== 'dead')) {   // Bi còn trên trận: Chú tránh được mọi đòn
    const DZ = ['dodge1', 'dodge2', 'dodge3'].filter((a) => S.chu.anims[a] && a !== e.lastDodge);   // 3 kiểu né, không lặp kiểu vừa dùng
    if (DZ.length) { if (e.state !== 'dodge') { const a = DZ[Math.floor(Math.random() * DZ.length)]; e.lastDodge = a; e.state = 'dodge'; e.anim = ''; setAnim(e, a); e.face = dir < 0 ? 1 : -1; sfx('swoosh'); } return; }
    e.face = dir < 0 ? 1 : -1; e.state = 'block'; e.blockT = 0.4;   // chưa có sheet né: giơ kiếm đỡ (kể cả nhát mạnh)
  }
  if (e.chu && (e.state === 'block' || e.state === 'bhit') && (!heavy || enemies.some((o) => o.bi && o.state !== 'dead')) && (P.x - e.x) * e.face > 0) {   // Chú đỡ được (nhát 3 combo phá thế đỡ)
    const bx = e.x + e.face * 70, by = GROUND - 150;
    sfx('clang'); burst(bx, by, e.face, 10, false); hitstop = 0.05; shake = Math.max(shake, 5);
    e.state = 'bhit'; setAnim(e, 'blockhit'); e.frame = 0; e.done = false; e.blockT = Math.max(e.blockT, 0.35); e.vx = -e.face * 120;
    P.vx = -P.face * 260; return;
  }
  e.hp -= dmg; e.flash = 1;
  if (e.chu && !e.drunk) e.hp = Math.max(e.hp, 1);   // Chú chưa uống rượu thì chưa gục
  const hx = e.x, hy = e.wn && !e.onRaft ? GROUND - hz(e) - 35 : GROUND - 110 * e.scale;
  burst(hx, hy, dir, heavy ? 16 : 10, heavy); if (e.sheet !== 'bi' && e.sheet !== 'bigbi') bleed(hx, hy, dir, heavy); sfx('hit'); grassKick(e.x, heavy ? 8 : 5, 130);
  hitstop = heavy ? 0.11 : 0.065; shake = Math.max(shake, heavy ? 13 : 7);
  P.combo++; P.comboT = 1.8;
  if (e.hp <= 0) {
    if (e.chu) for (const o of enemies) if (o.bi && o.state !== 'dead') { o.state = 'dead'; o.deadT = 0; }   // Chú gục: Bi tan theo
    if (e.bi) { e.state = 'dead'; e.vx = dir * kb * 0.4; e.deadT = 0; sfx('hit'); score += 300; text(hx, hy - 40, '+300', '#ffe6a8', 22);
      const c = e.sheet === 'bi' && enemies.find((o) => o.chu && o.state !== 'dead'); if (c && S.chu.anims.angry) { c.state = 'angry'; c.vx = 0; c.face = e.x < c.x ? -1 : 1; setAnim(c, 'angry'); }   // Bi hết máu nằm mệt: Chú tức giận
      return; }
    const da = e.wn ? 'death' : deathAnim(e); if (e.wn) { e.anim = ''; e.dsh = e.onRaft ? null : wnDeathPick(); e.df = 0; e.dft = 0; e.dev = {}; } e.state = 'dead'; e.face = -dir; setAnim(e, da); e.vx = dir * kb * (e.wn ? 0.25 : DIE_FAR[da] || 0.6); e.deadT = 0; sfx('death'); grassKick(e.x, 9, 150);
    const pts = (e.boss ? 2000 : e.elite ? 300 : 100) * (1 + Math.floor(P.combo / 5));
    score += pts; text(hx, hy - 70, '+' + pts, '#ffe6a8', 24);
    if (e.boss || enemies.filter((o) => o.state !== 'dead').length === 0) { slow = 0.25; slowT = 0.6; }
    return;
  }
  const armor = (e.boss && !heavy && Math.random() < 0.5) || (e.chu && (e.state === 'atk' || e.state === 'drink' || e.state === 'summon' || e.state === 'goR' || e.state === 'angry' || e.state === 'gwatch'));
  if (armor) { e.vx = dir * kb * 0.25; return; }
  if (e.sheet === 'bigbi') { if (e.anim === 'bite' || e.anim === 'pounce' || e.anim === 'roar') return;   // đang đớp / vồ / gầm: trúng vẫn mất máu nhưng không khựng
    setAnim(e, 'hurt'); e.frame = 0; e.ft = 0; e.done = false; e.face = -dir; e.vx = dir * kb * 0.25; return; }   // Bi khổng lồ: giật mình, lùi nửa bước, không văng
  e.state = 'hurt'; e.hurtT = heavy ? 0.5 : 0.32; if (e.wn) e.anim = ''; setAnim(e, 'hurt'); e.vx = dir * kb; e.thrown = !e.bi;
  if (e.bi) { e.face = -dir; e.frame = 0; e.ft = 0; e.done = false; }   // Bi: mỗi nhát chém chạy lại anim trúng đòn, quay mặt về phía bị chém
  if (e.bi && S.bi.anims.knock && Math.random() < BI.knockP) { e.state = 'knock'; e.kd = dir; setAnim(e, 'knock'); e.frame = 0; e.ft = 0; e.done = false; }   // 10%: bị chém bắn văng ra xa, lăn lông lốc
}
// Nam đâm xuyên ninja đang nhảy chém trên không (sheet ghép 'npierce' 30 khung: 3-4 đâm, 5 xuyên người, 6-11 giữ, 12-14 rút kiếm ninja rơi, 15 chạm đất, 16 nằm, 18-20 vẩy máu, về thế thủ)
const PIERCE_D = [.05, .05, .05, .04, .035, .05, ...Array(6).fill(.065), ...Array(3).fill(.05), .06, .06, ...Array(13).fill(.05)];
const PIERCE_F0 = 3, PIERCE_HIT = 5, PIERCE_LAND = 15;   // bắt đầu từ khung 3 (ninja đã sát kiếm)
const pierceDX = () => (S.npcorpse && S.npcorpse.dx) || 265;   // xác ninja (sheet npcorpse = xác trong khung cuối) nằm cách chân Nam
function canPierce(e) { return S.npierce && e.sheet === 'ninja' && !e.elite && !e.boss && e.state === 'leap' && e.air && e.z > 30 && P.z <= 0 && !P.carryE && solidAt(P.x + (e.x > P.x ? 1 : -1) * pierceDX()); }
function startPierce(e) {
  P.state = 'pierce'; P.pT = 0; P.pF = PIERCE_F0; P.vx = 0; P.atk = null; P.face = e.x > P.x ? 1 : -1;
  e.state = 'dead'; e.pierced = true; e.hp = 0; e.vx = 0; e.vz = 0; e.z = 0; e.air = false; e.flash = 0; e.face = P.face; e.x = P.x + P.face * pierceDX();
  setAnim(e, 'death'); e.frame = S.ninja.anims.death.count - 1; e.done = true; e.deadT = 0;
  P.combo++; P.comboT = 1.8; const pts = 150 * (1 + Math.floor(P.combo / 5)); score += pts; text(P.x + P.face * 150, GROUND - 260, '+' + pts, '#ffe6a8', 24);
  if (enemies.filter((o) => o.state !== 'dead').length === 0) { slow = 0.25; slowT = 0.6; }
}
function updPierce(p, dt) {
  p.pT += dt; let f = PIERCE_F0, t = p.pT; while (f < PIERCE_D.length && t >= PIERCE_D[f]) { t -= PIERCE_D[f]; f++; }
  if (f !== p.pF) {
    if (f >= PIERCE_HIT && p.pF < PIERCE_HIT) { sfx('heavy'); sfx('hit'); sfx('death'); hitstop = 0.12; shake = Math.max(shake, 12); burst(p.x + p.face * 210, GROUND - 230, p.face, 16, true); bleed(p.x + p.face * 210, GROUND - 230, p.face, true); }
    if (f >= PIERCE_LAND && p.pF < PIERCE_LAND) { sfx('land'); shake = Math.max(shake, 6); grassKick(p.x + p.face * pierceDX(), 8, 150); }
    p.pF = Math.min(f, PIERCE_D.length - 1);
  }
  p.vx = 0;
  if (f >= PIERCE_D.length) { p.state = 'idle'; setAnim(p, 'idle'); }
  phys(p, dt);
}
function doPlayerHits(A) {
  for (const e of enemies) {
    if (e.state === 'dead' || P.hitSet.has(e)) continue;
    const dx = ((e.croc ? clamp(P.x, e.x - KR.half, e.x + KR.half) : e.x) - P.x) * P.face;   // cá sấu dài: chém trúng chỗ nào trên thân cũng được
    if (dx >= A.range[0] - 35 && dx <= A.range[1] + 25 * e.scale && (A.air ? hz(P) - hz(e) < 330 && hz(P) - hz(e) > -60 : Math.abs(hz(e) - hz(P)) < 160)) { P.hitSet.add(e); if (canPierce(e)) { startPierce(e); return; } hitEnemy(e, A.dmg, P.face, A.kb, A.heavy); }
  }
  hitCrows(A);
  for (const s of shots) {
    if (s.own === 'p') continue;
    const dx = (s.x - P.x) * P.face, dy = s.h - (hz(P) + 110);
    if (dx > -20 && dx < A.range[1] && Math.abs(dy) < 110) {
      s.own = 'p'; s.vx = P.face * 900; sfx('clang'); burst(s.x, GROUND - s.h, P.face, 8, false); text(s.x, GROUND - s.h - 40, 'Phản đòn!', '#bfe9ff', 22); score += 50;
    }
  }
}
function damagePlayer(dmg, src, proj) {
  if (P.inv > 0 || P.state === 'dead' || P.state === 'pierce' || cine || latch) return false;
  if (P.carryE && !P.carryE.carried) releaseCarry();     // đang đi tới xác: huỷ
  if (P.qc) dropHeld(true);                              // đang cầm quạ: buông rơi
  if (QSH.has(P.sheet)) { setQuaSheet(false); P.state = 'idle'; setAnim(P, 'idle'); }   // vừa ném xong (quạ đã rời tay)
  if (P.state === 'rstop') { setCarrySheet(false); P.state = 'idle'; setAnim(P, 'idle'); }
  const facing = (src.x - P.x) * P.face > 0;
  if (P.state === 'block' && facing) {
    const bx = P.x + P.face * 55, by = GROUND - hz(P) - 150;
    if (P.blockT < 0.22) {
      sfx('parry'); burst(bx, by, -P.face, 18, true); text(bx, by - 50, 'Hoá giải!', '#bfe9ff', 30); slow = 0.3; slowT = 0.35; score += 150;
      if (!proj) { src.state = 'hurt'; src.hurtT = 1.0; setAnim(src, 'hurt'); src.vx = P.face * 320; src.flash = 1; }
    } else { sfx('clang'); burst(bx, by, -P.face, 8, false); P.x -= P.face * 14; shake = Math.max(shake, 4); }
    return true;
  }
  P.hp -= dmg; P.inv = 0.9; P.flash = 1; redFlash = 1; sfx('hurt'); shake = Math.max(shake, 10); hitstop = 0.05;
  const dir = Math.sign(P.x - src.x) || 1;
  P.face = -dir; P.vx = dir * 280; P.combo = 0;
  burst(P.x, GROUND - hz(P) - 110, dir, 8, false); bleed(P.x, GROUND - hz(P) - 110, dir, false);
  if (P.hp <= 0 && P.carryE) releaseCarry();
  if (P.carryE) { P.dropPending = false; P.state = 'carry'; startSeq(P, ['t9']); return true; }   // đang bê bị đánh: khung nối t9 (xác rơi)
  if (P.sheet === 'swim' || P.sheet === 'cling') { if (P.hp <= 0) { P.cling = null; P.clR = null; P.tab = P.sheet = 'hero'; P.anim = ''; } else { P.face = Math.sign(P.vx) || P.face; P.vx *= 0.6; return true; } }   // đang bơi: chỉ nháy đỏ, bị đẩy nhẹ
  if (P.hp <= 0) { P.hp = 0; P.state = 'dead'; setAnim(P, 'death'); sfx('death'); slow = 0.35; slowT = 1; P.deadT = 0; }
  else { P.state = 'hurt'; P.hurtT = 0.4; const hs = ['hurt', 'hurt2', 'hurt3'].filter(k => S[P.sheet].anims[k]); setAnim(P, hs[Math.floor(Math.random() * hs.length)]); }
  return true;
}

/* ============================================================ update */
// bụi tiếp đất: rơi nhanh, hoặc (Nam) đã ở trên không đủ lâu - kể cả khi giữ nút nhảy để lơ lửng rồi đáp nhẹ
// (trên điện thoại người chơi hay giữ nút Nhảy lâu -> lơ lửng -> trước đây đáp xuống không có bụi). Đáp nhẹ: bụi nhỏ hơn.
function landDust(e) { return e.state !== 'stomp' && e.vz < 0 && (e.vz < -500 || (e === P && (e.airT || 0) > 0.3)); }
function landSc(e) { return clamp(-e.vz / 900, 0.6, 1); }
function phys(e, dt) {
  const ox = e.x;
  e.x += e.vx * dt; e.vz -= G * (e.gs || 1) * dt; e.z += e.vz * dt;
  if (e === P && RV) physP(e, ox);
  else if (e.z <= 0 && (e.wet || !solidAt(e.x))) {   // không có gì dưới chân: rơi xuống sông
    if (!e.wet) { e.wet = true; splash(e.x, 1.2); }
    e.vx *= Math.pow(0.03, dt); e.vz = Math.max(e.vz, -260);
    if (e.z < -170) drown(e);
  } else if (e.z <= 0) { if (landDust(e) && dusty(e.x)) { grassKick(e.x, 8, 140); if (e === P) fx('fxland', e.x, landSc(e), 13, e.vx); else fx('fxland', e.x, 0.6 * (e.scale || 1), 13, e.vx); } if ((e.base || 0) > 0 && e.vz < -150) raftKick(e.x, e.vz); e.z = 0; e.vz = 0; }
  const lo = lock ? lock.min + 40 : 60, hi = lock ? lock.max - 40 : WORLD_END - 60;
  e.x = clamp(e.x, lo, hi);
}
// ---- Nam bơi: rơi xuống sông thì nổi ở mặt nước (không mất máu), bơi chậm, nhảy lên bè / bờ
const SWIM_K = 0.55;
function swimZ() { return S.swim ? -S.swim.depth : -170; }      // độ chìm khi nổi (chân dưới mặt nước)
function physP(e, ox) {          // Nam: đất (0) / mặt bè (thấp hơn) / nước (bơi)
  const ab = hz(e), dr = dropAt(e.x);
  if (e.wet && ab > 0) { e.wet = false; e.dip = false; e.jprep = 0; e.jo = 0; }   // đã bật khỏi mặt nước
  if (e.wet || (dr === null && ab <= 0 && e.vz <= 0)) { if (!e.wet) { e.base = 0; e.z = ab; } swimPhys(e, ox); }
  else if (dr !== null && e.vz <= 0 && ab <= -dr + (e.z <= 0 ? 6 : 0)) {      // đang đứng thì bám theo dốc đầu cầu
    if (landDust(e) && dusty(e.x)) { grassKick(e.x, 8, 140); fx('fxland', e.x, e === P ? landSc(e) : 1, 13, e.vx); }
    if (dr > 0 && e.vz < -150) raftKick(e.x, e.vz);
    e.base = dr; e.z = 0; e.vz = 0;
  }
}
// lúc rơi xuống / bật lên, Nam vẫn dùng sheet đứng (neo ở chân) và chìm thêm DIP_C cho tới khi cằm ngang mặt nước,
// rồi mới đổi sang sheet bơi (neo ở cằm) -> đầu không nhảy vọt 170px khi đổi sheet
const DIP_C = 170;
const JPREP = 0.11, GHOST_T = 0.13;
// rơi xuống nước rồi bơi đi (namwf, build_nam_wfall.py): chân chạm mặt nước thì đổi ngay sang sheet bơi (nổi ở z = swimZ) và chạy anim này
// (đã tự chìm từ dáng nhảy khung 15 xuống dáng bơi khung 0); hết anim thì bơi / dừng bơi như thường (namSwim nối namstop nếu không bấm hướng)
const WF = { fps: 30, from: 15 };
// bật khỏi nước (namwj: từ đứng bơi, namwj2: đang bơi): fps [lấy đà dưới nước, đang bay lên]; go: khung bật (đổi sang nhảy); kick: khung quạt tay lấy đà;
// mvV: bơi nhanh hơn thì dùng namwj2; gh: thời gian hoà từ khung bơi đang vẽ; x: thời gian hoà khung cuối sang khung nhảy theo vận tốc
const WJ = { fps: [36, 46], go: 4, kick: 2, mvV: 60, gh: 0.08, x: 0.07, keep: 0.3, end: { namwj: 7, namwj2: 3 } };   // end: khung jump giống khung cuối (build_nam_wjump.py)
// khung lấy đà vẽ thụp người xuống (đầu thấp hơn khung 0): dưới nước gần như chìm mất đầu -> nâng lên, chỉ giữ lại keep phần độ thụp
const wjTop = (sh, f) => { const m = S[sh], r = m.fr[String(m.anims.a.frames[f])]; return r[5] - m.anchor[1]; };
const wjLift = (sh, f) => -Math.max(0, wjTop(sh, f) - wjTop(sh, 0)) * (1 - WJ.keep);
function wjStep(p, dt) {   // anim bật khỏi nước, phần đang bay lên (gọi mỗi khung từ updPlayer)
  if (p.wjx > 0) p.wjx = Math.max(0, p.wjx - dt);
  const w = p.wj; if (!w) return;
  if (p.state === 'dead' || (w.up ? p.sheet !== 'hero' || (p.state !== 'idle' && p.state !== 'swim') || p.gO > 0 : p.sheet !== 'swim' || !p.wet)) { p.wj = null; p.wjx = 0; return; }   // chết / chém / lượn / bám bè giữa chừng: bỏ
  if (!w.up) return;
  w.f += dt * WJ.fps[1]; const n = S[w.sh].anims.a.count; if (w.f >= n - 1) { p.wj = null; p.wjx = WJ.x; p.wjl = w.sh; }
}
function ghostOf(p, dz) { const rf = p.state === 'rfall' && S.prhit; if (rf) p.state = 'idle'; p.ghost = { sheet: rf ? 'prhit' : p.sheet, anim: rf ? 'raftfall' : p.anim, frame: rf ? Math.floor(p.hF) : p.frame, face: p.face, dz, t: GHOST_T }; }   // hình cũ mờ dần lúc đổi sheet (bơi <-> đứng)      // cằm Nam cao hơn chân ~170px (sheet hero)
function swimPhys(p, ox) {
  const zs = swimZ();
  if (!p.wet) { p.wet = true; p.dip = true; p.splashed = false; p.vz = Math.max(p.vz, -520); }
  if (p.dip && !p.splashed && p.vz <= 0 && p.z <= -RV.waterTop) { p.splashed = true; if (p.stompW && mainVar('fxstompw')) stompWater(p.x); else splash(p.x, 1.2); p.stompW = false;   // té nước đúng lúc chân chạm mặt nước
    if (p === P && S.namwf && S.swim && p.sheet === 'hero' && p.state !== 'dead' && p.state !== 'rfall' && !p.wj) { p.dip = false; p.z = zs; p.vz = 0; p.tab = p.sheet = 'swim'; p.anim = ''; p.rev = false; setAnim(p, 'swim'); p.wf = { f: 0 }; p.ghost = null; p.str = null; } }
  if (p.dip) { if (p.vz <= 0) { p.vz = Math.max(p.vz, -520); if (p.z <= zs - DIP_C) { p.dip = false; p.z += DIP_C; p.vz = 0; if (S.swim) { ghostOf(p, -DIP_C); p.tab = p.sheet = 'swim'; p.anim = ''; p.rev = false; setAnim(p, (keys.right || keys.left) ? 'swim' : 'idle'); } } } }
  else if (p.vz <= 0) { p.vz = Math.max(p.vz, -340); if (p.z <= zs + 6) { p.z = zs + Math.sin(clock * 2.4) * 5 - (p.jo || 0); p.vz = 0; } }
  if (solidAt(p.x) && p.z < -30) p.x = ox;      // không luồn xuống dưới bè / bến: phải nhảy lên
}
// ---- Nam bám bè / đẩy bè: bơi sát mép bè (mặt hướng vào bè) thì bám 1 phần người lên bè; bấm đi tiếp về phía bè thì đạp chân đẩy bè trôi
// sheet 'cling' (cgrab: bơi tới bám, cling: bám nghỉ, cpush: đẩy): neo = góc trên mép bè -> vẽ thẳng vào góc mép bè thật (theo nhấp nhô / nghiêng của bè)
const CLG = { load: 0.5, acc: 240, vmax: 70, fade: 0.22, out: 1.6, jout: 4, jvx: 0.7, jfade: 0.07 };   // jout: bấm nhảy lúc bám -> buông nhanh (cgrab chạy ngược x4) rồi bật khỏi nước (namwj) về phía bè (jvx * SPEED)
const clGrab = () => S.cling && S.cling.grab != null ? -S.cling.grab : 54;   // neo bơi cách mép bè bấy nhiêu px lúc bắt đầu bám (đầu khung 1 cgrab trùng đầu bơi đứng)
const raftEdgeX = (r, sd) => sd > 0 ? r.x + 3 : r.x + r.w - 3;                        // đầu khúc gỗ thật của ảnh bè
function clingPos(p) { const r = p.cling, ex = raftEdgeX(r, p.clingSd); return [ex, GROUND + rDrop(r) + bobOf(r) + (r.tilt || 0) * (ex - r.x - r.w / 2) - r.ay + 7]; }   // mặt gỗ ở đầu bè
function raftEdge(p) {   // [bè, sd]: sd = 1 bè ở bên phải Nam
  const g = S.cling ? clGrab() : 0;
  for (const r of RV.rafts) {
    if (p.sheet === 'cling' && p.clR === r) return [r, p.clingSd];   // đang bám: giữ nguyên tới khi buông
    let d = raftEdgeX(r, 1) + (S.cling ? 0 : 52) - p.x; if (d >= -60 && d <= g + 6) return [r, 1];
    d = p.x - raftEdgeX(r, -1) + (S.cling ? 0 : 52); if (d >= -60 && d <= g + 6) return [r, -1];
  }
  return null;
}
function updCling(p, dt, mv) {   // trả về: 0 không bám, 1 bám yên, 2 đang đẩy
  const ed = !p.dip && !p.jprep && !p.wj && p.z < -30 && p.state !== 'dead' ? raftEdge(p) : null;
  if (!ed || p.face !== ed[1] || mv === -ed[1]) { p.cling = null; return 0; }
  const [r, sd] = ed; p.cling = r; p.clingSd = sd;
  if (mv !== sd) return 1;
  if (sd * (r.vxr || 0) < CLG.vmax) r.vxr = (r.vxr || 0) + sd * Math.min(CLG.acc * dt, CLG.vmax - sd * (r.vxr || 0));
  p.vx = 0; return 2;
}
function ghostHere(p, T = GHOST_T) { const pos = p.sheet === 'cling' && p.clA ? [p.clA[0], p.clA[1]] : [p.x, GROUND + bobAt(p.x) - hz(p)]; p.ghost = { sheet: p.sheet, anim: p.anim, frame: p.rev && S[p.sheet].anims[p.anim] ? S[p.sheet].anims[p.anim].count - 1 - p.frame : p.frame, face: p.face, dz: 0, t: T, T, at: pos }; }   // hình cũ mờ dần đúng chỗ cũ
function setCling(p, on) {   // đổi sheet bơi <-> bám (hình cũ mờ dần)
  if ((p.sheet === 'cling') === on) return;
  ghostHere(p); p.tab = p.sheet = on ? 'cling' : 'swim'; p.anim = ''; p.rev = false; p.clG = on;
  if (on) { p.clR = p.cling; setAnim(p, 'cgrab'); p.clA = clingPos(p); } else { p.clR = null; setAnim(p, (keys.right || keys.left) ? 'swim' : 'idle'); }
}
function updSwim(p, dt) {
  if (p.carryE) releaseCarry();
  if (p.qc) dropHeld(true);
  if (QSH.has(p.sheet)) setQuaSheet(false);
  if (p.sheet === 'carry') setCarrySheet(false);
  p.inv = Math.max(0, p.inv - dt); p.flash = Math.max(0, p.flash - dt * 5);
  if (p.state === 'dead') { p.wf = null; adv(p, dt); p.vx *= Math.pow(0.05, dt); phys(p, dt); p.deadT += dt; return; }
  p.state = 'swim'; p.cling = null;
  if (p.wf) {   // đang chìm xuống rồi chuyển sang bơi (namwf): không nhận lệnh, trôi chậm lại
    p.wf.f += dt * WF.fps; p.vx *= Math.pow(0.25, dt); phys(p, dt);
    if (p.wf && (p.wf.f >= S.namwf.anims.a.count - 1 || !p.wet || p.sheet !== 'swim')) p.wf = null;
    return; }   // bám bè: updCling đặt lại mỗi khung
  if (S.swim && p.sheet !== 'swim' && p.sheet !== 'cling' && !p.dip) { p.tab = p.sheet = 'swim'; p.anim = ''; p.rev = false; }
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), SA = S.swim && S.swim.anims;
  if (!p.swS && pressed.attack && SA && SA.slash && p.sheet === 'swim' && !p.dip && !p.jprep && !(/^turn/.test(p.anim) && !p.done)) {   // chém khi bơi: rút kiếm chém ngang trước ngực
    if (mv) p.face = mv; p.swS = true; p.anim = ''; setAnim(p, 'slash'); p.hitSet.clear(); p.swung = false;
  }
  if (p.swS) {
    adv(p, dt); p.vx *= Math.pow(0.04, dt);
    if (p.frame >= SWSL.hit[0] && p.frame <= SWSL.hit[1]) {
      if (!p.swung) { p.swung = true; sfx('swoosh'); arc(p.x + p.face * 40, GROUND - hz(p) - 8, p.face, SWSL.arc, '110,180,255', 0.34); waveBit(p.x + p.face * 70, 0.45, p.face); waterForce(p.x + p.face * 60, 0.25); }
      doPlayerHits(SWSL);
    }
    if (p.done) { p.swS = false; p.anim = ''; setAnim(p, mv ? 'swim' : 'idle'); }
    phys(p, dt);
    if (!p.wet) { p.swS = false; p.state = 'idle'; p.wasAir = true; if (p.sheet === 'swim') { p.tab = p.sheet = 'hero'; p.anim = ''; setAnim(p, 'jump'); } }
    return;
  }
  let turning = p.sheet === 'swim' && /^turn/.test(p.anim) && !p.done;
  if (!turning && mv && mv !== p.face && SA && SA.turn && p.sheet === 'swim' && !p.dip && !p.wj) { p.anim = ''; setAnim(p, SA.turn2 && Math.random() < 0.5 ? 'turn2' : 'turn'); turning = true; }   // quay qua mặt trước hoặc qua lưng (ngẫu nhiên)   // quay người dưới nước
  else if (mv && !turning && !p.wj && p.sheet !== 'cling') p.face = mv;   // đang bám / buông bè: giữ mặt hướng vào bè (buông xong mới quay người bơi đi)
  p.vx += ((turning ? 0 : mv) * SPEED * SWIM_K - p.vx) * Math.min(1, dt * 4);
  if (pressed.jump && p.vz === 0 && !p.dip && !p.jprep && !p.wj && p.sheet === 'cling' && S.namwj && p.clR && p.state !== 'dead') {   // đang bám bè mà bấm nhảy: buông nhanh về dáng bơi đứng rồi bật lên (khung cuối cgrab chạy ngược = khung đầu namwj = bơi đứng)
    if (!p.clOut) { ghostHere(p, CLG.jfade); p.anim = ''; setAnim(p, 'cgrab'); p.rev = true; p.clG = false; p.clOut = true; }
    p.clJump = true; }
  else if (pressed.jump && p.vz === 0 && !p.dip && !p.jprep && !p.wj) {   // bấm nhảy: có anim bật khỏi nước thì dùng (namwj / namwj2), chưa có thì nhún một nhịp rồi bật
    if (S.namwj && S.namwj2 && p.sheet === 'swim' && !turning) { ghostHere(p, WJ.gh); p.str = null; p.wj = { sh: p.anim === 'swim' && Math.abs(p.vx) > WJ.mvV ? 'namwj2' : 'namwj', f: 0, up: false, fx: 0 }; }
    else { p.jprep = JPREP; p.jo = 0; } }
  if (p.wj && !p.wj.up) {   // lấy đà dưới nước (khung 0 .. WJ.go): đứng tại chỗ, té nước nhẹ theo nhịp quạt tay
    const W0 = p.wj.f; p.wj.f += dt * WJ.fps[0]; p.vx *= Math.pow(0.2, dt);
    if (W0 < WJ.kick && p.wj.f >= WJ.kick) { waveBit(p.x, 0.45, 0, 'radial'); waterDisturb(p.x, 0.3, 1); }
    if (p.wj.f >= WJ.go) { p.wj.up = true; p.dip = true; p.wjm = WJ.end[p.wj.sh] || 1; p.tab = p.sheet = 'hero'; p.anim = ''; p.rev = false; p.z -= DIP_C; p.ghost = null;   // bật: đổi sang sheet nhảy (anim chuyển tiếp vẽ chồng tới hết)
      p.vz = Math.sqrt(2 * G * (-p.z + 120)); if (mv) p.vx = mv * SPEED; else if (p.wj.sh === 'namwj2') p.vx = p.face * SPEED * 0.6; else if (p.wj.toR) { p.vx = p.wj.toR * SPEED * CLG.jvx; p.clVault = p.vx; } wjumpFx(p.x); sfx('jump'); }
  }
  if (p.jprep) {
    p.jprep = Math.max(0, p.jprep - dt); const u = 1 - p.jprep / JPREP; p.jo = 22 * Math.sin(u * Math.PI * 0.5);
    if (!p.jprep) {   // bật lên khỏi mặt nước: đủ cao để lên bè / bờ
      p.jo = 0;
      p.wjm = 1; if (S.swim) { ghostOf(p, DIP_C); p.dip = true; p.tab = p.sheet = 'hero'; p.anim = ''; p.rev = false; p.z -= DIP_C; }   // đổi sang sheet đứng, giữ cằm tại chỗ
      p.vz = Math.sqrt(2 * G * (-p.z + 120)); if (mv) p.vx = mv * SPEED; wjumpFx(p.x); sfx('jump');
    }
  }
  if (p.dip) { setAnim(p, 'jump'); const n = S[p.sheet].anims.jump.count; p.frame = clamp(Math.round(((JUMPV - clamp(p.vz, -JUMPV, JUMPV)) / (2 * JUMPV)) * (n - 1)), p.wjm || 0, n - 1); if (S.namwf && p.vz <= 0 && !p.wj && p.state !== 'rfall') p.frame = WF.from; }   // rơi tới mặt nước: giữ khung đầu namwf
  else if (turning) { adv(p, dt); swimWater(p, dt, mv, p.frame, !p.done); if (p.done) { p.face = -p.face; setAnim(p, mv ? 'swim' : 'idle'); } }   // quay xong: lật hướng (khung cuối đã quay mặt sang bên kia)
  else if (SA && SA.idle) {
    let cl = updCling(p, dt, mv);   // bám bè: sheet 'cling' nếu có, chưa có thì tạm dùng khung bơi
    if (S.cling) {
      if (p.sheet === 'cling' && !cl && !p.clOut && p.clR && mv === -p.clingSd && p.state !== 'dead') {   // buông bè: chạy ngược anim bám -> đầu về đúng chỗ bơi đứng rồi mới đổi sang bơi
        p.clOut = true; ghostHere(p, CLG.fade); p.anim = ''; setAnim(p, 'cgrab'); p.rev = true; p.clG = false;
      }
      if (p.clOut) {
        if (p.sheet !== 'cling' || !p.clR || p.jprep || p.state === 'dead') { p.clOut = false; p.clJump = false; }
        else { p.cling = p.clR; p.x = raftEdgeX(p.clR, p.clingSd) - p.clingSd * clGrab(); p.vx = 0; adv(p, dt * (p.clJump ? CLG.jout : CLG.out)); p.clA = clingPos(p);
          if (p.done) { p.clOut = false; setCling(p, false); p.anim = ''; setAnim(p, 'idle'); p.str = null; p.clDone = true; cl = 0;   // vừa buông: khung này không bám lại
            if (p.clJump) { p.clJump = false; p.ghost = null; p.wj = { sh: 'namwj', f: 0, up: false, fx: 0, toR: p.clingSd }; } } }   // nhảy từ bè: bật khỏi nước ngay (khung đầu namwj trùng dáng vừa buông)   // về bơi đứng (khung cuối cgrab chạy ngược khớp đầu bơi đứng), rồi mới quay / bơi đi   // setCling tự bỏ rev SAU khi lưu hình cũ (đang chạy ngược: khung hiện = count-1-frame)
      }
      if (!p.clOut) setCling(p, !!cl);
      if (p.clOut) { /* đang buông */ }
      else if (cl) {
        p.x = raftEdgeX(p.cling, p.clingSd) - p.clingSd * clGrab(); p.vx = 0;   // giữ chỗ bám (bè trôi thì đi theo bè)
        if (p.clG && p.done) p.clG = false;
        const want = cl === 2 ? 'cpush' : 'cling';
        if (!p.clG && p.anim !== want) { ghostHere(p, CLG.fade); p.anim = ''; setAnim(p, want); }   // đổi dáng bám <-> đẩy: hình cũ mờ dần
        adv(p, dt); p.clA = clingPos(p);
        if (cl === 2) { const sd = p.clingSd; waveEmit(p, 'wKick', 0.35, dt, () => [p.x - sd * rand(10, 60), -sd]); }   // đạp chân đẩy bè: sóng sau chân (bè trôi tự có sóng mũi / đuôi)
      } else if (p.clDone) p.clDone = false;   // vừa buông xong: khung này đứng yên ở dáng bơi đứng (khung sau mới quay người / bơi đi)
      else namSwim(p, dt, mv);
    } else { setAnim(p, cl === 2 ? 'swim' : cl === 1 ? 'idle' : mv ? 'swim' : 'idle'); const pf = p.frame; adv(p, dt); swimWater(p, dt, cl === 1 ? 0 : mv, pf, false); }
  }      // bấm di chuyển: sải tay bơi; đứng yên: bơi đứng      // bấm di chuyển: sải tay bơi; đứng yên: bơi đứng
  else { setAnim(p, S.swim ? 'swim' : 'idle'); adv(p, mv ? dt : dt * 0.35); }
  if (!S.fxwwake && mv && Math.random() < dt * 2.5) parts.push({ k: 'ripple', x: p.x - mv * 40, y: GROUND + RV.waterTop + 8, l: 0, m: 0.8, r: 24 });
  phys(p, dt);
  if (!p.wet) { p.cling = null; setCling(p, false); p.state = 'idle'; p.wasAir = true; if (p.sheet === 'swim') { p.tab = p.sheet = 'hero'; p.anim = ''; setAnim(p, 'jump'); } }
}
// Nam: dáng chuyển đứng bơi <-> bơi (namgo / namstop, chạy nhanh ~0.3s). Chỉ là hình: Nam lao đi / hãm lại ngay khi bấm (vận tốc không chờ anim).
// Đổi ý giữa chừng: chạy dáng ngược lại từ khung tương ứng (không giật). Quay đầu / chém / nhảy / bám bè: bỏ dáng chuyển.
const SWT = { fps: 40 };
function namSwim(p, dt, mv) {
  const want = mv ? 'swim' : 'idle', sh = mv ? 'namgo' : 'namstop', T = p.str;
  if (T && clock - p.strC > 0.1) p.str = null;   // nhánh khác (quay, chém, nhảy...) đã chen vào: bỏ
  if (p.str && p.str.to !== want) {
    p.str = S[sh] ? { sh, to: want, f: (S[sh].anims.a.count - 1) * (1 - p.str.f / (S[p.str.sh].anims.a.count - 1)) } : null;
  } else if (!p.str && p.anim !== want && (p.anim === 'swim' || p.anim === 'idle') && S[sh]) p.str = { sh, to: want, f: 0 };
  setAnim(p, want); const pf = p.frame;
  if (p.str) { p.strC = clock; p.str.f += dt * SWT.fps; p.frame = 0; p.ft = 0; if (p.str.f >= S[p.str.sh].anims.a.count - 1) p.str = null; }   // xong: anim đích chạy tiếp từ khung 0 (khung cuối dáng chuyển = khung 0 của nó)
  else adv(p, dt);
  swimWater(p, dt, mv, pf, false);
}
function drown(e) {
  e.wet = false; e.z = 0; e.vz = 0; e.vx = 0;
  if (e === P && P.state === 'dead') { P.fade = 0; return; }
  if (e !== P) { e.hp = 0; e.state = 'dead'; e.fade = 1.5; score += 100; text(e.x, GROUND - 60, 'Rơi sông! +100', '#bfe9ff', 22); return; }
  // đưa Nam lên lại chỗ đứng chắc chắn gần nhất, mất 1 máu
  if (P.carryE) releaseCarry();
  if (P.qc) dropHeld(true);
  let x = P.safeX || P.x; const r = raftAt(x); if (r) x = clamp(x, r.x + 180, r.x + r.w - 180);
  P.x = x; P.state = 'idle'; setAnim(P, 'idle'); P.inv = 1.4; P.flash = 1; redFlash = 1; sfx('hurt');
  text(P.x, GROUND - 260, 'Rơi xuống sông!', '#bfe9ff', 26); P.hp -= 1;
  if (P.hp <= 0) { P.hp = 0; P.state = 'dead'; setAnim(P, 'death'); sfx('death'); slow = 0.35; slowT = 1; P.deadT = 0; }
}
/* ---- nhặt xác quạ (sheet 'cqua'): đi tới chỗ đứng -> qpick -> qidle/qrun; E: đặt xuống (qpick chạy ngược);
   chém: ném (qthrow, quạ rời tay ở khung QREL) trúng địch thì địch mất máu; nhảy / bị đánh / rơi sông: buông quạ rơi xuống */
const QREL = 7, QTHROW_V = [650, -260];
/* giữ nút chém lúc cầm quạ (có sheet namqw/namqh/namqt): namqw giơ quạ lấy đà -> namqh gồng giữ (lặp) -> nhả nút: namqt ném, quạ rời tay ở khung S.namqt.qrel.
   Lực ném theo thời gian giữ: bấm nhả nhanh = lo, giữ hết namqw (vào namqh) = mạnh nhất. Nhả sớm lúc đang giơ: namqw chạy nhanh (x fast) tới khung cuối rồi mới ném (khung đầu namqt khớp khung cuối namqw).
   mix: thời gian hoà (xfade) chỗ nối namqw -> namqh / namqt (hoạ sĩ vẽ dáng lệch nhau); mix0: qidle (khung bất kỳ) -> namqw
   v0 / v: vận tốc quạ bay [ngang, đứng] lúc nhẹ nhất (lo) / mạnh nhất (tay ném cao ngang đầu nên bay gần như thẳng); mạnh nhất thì trúng địch mất dmg máu, bị hất kb (ngã nặng) */
const QH = { mix: 0.12, mix0: 0.08, lo: 0.55, fast: 2.5, v0: [900, -110], v: [1350, -50], dmg: 2, kb: 480, wind: 0.6 };
const QSH = new Set(['cqua', 'namqw', 'namqh', 'namqt']);
function crowCorpseNear() {
  if (!S.cqua || P.carryE || P.qc || P.z > 0 || P.wet || !(P.state === 'idle' || P.state === 'run' || P.state === 'land')) return null;
  let best = null, bd = 140;
  for (const c of CROWS) { if (c.st !== 'dead' || c.sink || !solidAt(c.x)) continue; const d = Math.abs(c.x - P.x); if (d < bd) { bd = d; best = c; } }
  return best;
}
function setQuaSheet(on, mix) {   // mix: hoà từ khung đang vẽ sang sheet mới trong mix giây
  P.qx = mix && S[P.sheet] && S[P.sheet].anims[P.anim] ? { sh: P.sheet, an: P.anim, f: P.frame, t: mix, T: mix } : null;
  P.tab = P.sheet = on === true ? 'cqua' : on || 'hero'; P.rev = false; P.anim = ''; }   // on: true = cqua, tên sheet, false = hero
function pickCrow(c) {
  const f = Math.sign(c.x - P.x) || P.face, tx = c.x - f * S.cqua.dxPick;
  if (!solidAt(tx)) return false;
  P.qc = c; P.qf = f; P.goX = tx; P.state = 'qgo'; P.vx = 0; return true;
}
function quaHand() { const r = (P.sheet === 'namqt' && S.namqt.rel) || S.cqua.rel || [60, -120]; return [P.x + P.face * r[0], GROUND + bobAt(P.x) - hz(P) + r[1]]; }
function dropHeld(fall) {      // fall: buông tay, quạ rơi từ tay xuống; không: đặt xuống đất (cuối anim đặt)
  const c = P.qc; if (!c) return; P.qc = null;
  if (c.st === 'held') {
    if (fall) { const [hx, hy] = quaHand(); Object.assign(c, { st: 'die', x: hx, y: hy, vx: P.vx * 0.5, vy: -40, gy: 0, kf: 5, kt: 0, dir: P.face, face: P.face, thrown: false }); }
    else { c.x = P.x + P.face * S.cqua.dxPick; c.y = c.gy = deckY(c.x); c.dy = 0; c.st = 'dead'; c.kf = 11; c.face = P.face; }
  }
  if (QSH.has(P.sheet)) { setQuaSheet(false); setAnim(P, 'idle'); if (P.state !== 'dead' && P.state !== 'hurt') P.state = 'idle'; }
}
function throwHeld(pw) {   // pw: lực ném 0..1 (kiểu giữ nút); không có = ném thường
  const c = P.qc; if (!c) return; P.qc = null;
  const [hx, hy] = quaHand(), u = pw == null ? 0 : clamp((pw - QH.lo) / (1 - QH.lo), 0, 1), v = pw == null ? QTHROW_V : [QH.v0[0] + (QH.v[0] - QH.v0[0]) * u, QH.v0[1] + (QH.v[1] - QH.v0[1]) * u];
  Object.assign(c, { st: 'die', x: hx, y: hy, vx: P.face * v[0], vy: v[1], gy: 0, kf: 4, kt: 0, dir: P.face, face: -P.face, thrown: true, pw: pw || 0 });
  sfx('swoosh');
  if (pw != null) {   // gió quất theo tay + bụi dưới chân trụ, mạnh dần theo lực
    if (pw > 0.5) sfx('swoosh');
    arc(hx - P.face * 30, hy + 20, P.face, [-1.3, 0.5, 70 + 50 * pw, 10 + 10 * pw], '235,240,255', 0.5);
    dustBit(P.x - P.face * 30, 0.25 + 0.6 * pw, -P.face); dustBit(P.x + P.face * 40, 0.15 + 0.5 * pw, P.face);
  }
}
function qhurl(p) { p.state = 'qhurl'; setQuaSheet('namqt', p.sheet === 'namqw' ? QH.mix : 0); setAnim(p, 'a'); p.qPw = QH.lo + (1 - QH.lo) * clamp(p.qT / qwindDur(), 0, 1); }
const qwindDur = () => S.namqw.anims.a.count / ANIM.namqw.a.fps;
function updQua(p, dt) {
  if (p.qx && (p.qx.t -= dt) <= 0) p.qx = null;
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), c = p.qc;
  if (p.state === 'qgo') {
    if (c.st !== 'dead') { p.qc = null; p.state = 'idle'; return false; }
    const d = p.goX - p.x;
    if (Math.abs(d) <= 7) { p.x = p.goX; p.vx = 0; p.face = p.qf; c.st = 'held'; setQuaSheet(true); setAnim(p, 'qpick'); p.state = 'qpick'; sfx('swoosh'); }
    else { p.face = Math.sign(d); p.vx = Math.sign(d) * Math.min(SPEED, Math.abs(d) / dt); setAnim(p, 'run'); adv(p, dt); }
    if (mv && mv !== Math.sign(d) && p.state === 'qgo') { p.qc = null; p.state = 'idle'; }     // bấm đi hướng khác: huỷ
    phys(p, dt); return true;
  }
  if (p.state === 'qpick' || p.state === 'qdrop') {
    p.vx = 0; adv(p, dt);
    if (p.done) { if (p.state === 'qdrop') dropHeld(false); else { p.state = 'qhold'; setAnim(p, 'qidle'); } }
    phys(p, dt); return true;
  }
  if (p.state === 'qwind' || p.state === 'qcock') {   // giữ nút chém: giơ quạ lấy đà rồi gồng giữ; nhả nút: ném
    p.vx = 0; if (keys.attack && !p.qGo) p.qT += dt; else p.qGo = true;
    if (p.state === 'qwind') { adv(p, p.qGo ? dt * QH.fast : dt); if (p.done) { if (p.qGo) qhurl(p); else { p.state = 'qcock'; setQuaSheet('namqh', QH.mix); setAnim(p, 'a'); } } }
    else if (p.qGo) qhurl(p); else adv(p, dt);
    phys(p, dt); return true;
  }
  if (p.state === 'qhurl') {
    p.vx = 0; adv(p, dt);
    if (p.qc && p.frame >= (S.namqt.qrel || 5)) throwHeld(p.qPw);
    if (p.done) { if (p.qc) throwHeld(p.qPw); setQuaSheet(false); setAnim(p, 'idle'); p.state = 'idle'; }
    phys(p, dt); return true;
  }
  if (p.state === 'qthrow') {
    p.vx = 0; adv(p, dt);
    if (p.qc && p.frame >= QREL) throwHeld();
    if (p.done) { setQuaSheet(false); setAnim(p, 'idle'); p.state = 'idle'; }
    phys(p, dt); return true;
  }
  // qhold: đứng / chạy cầm quạ
  if (pressed.jump) { dropHeld(true); return false; }                      // nhảy: buông quạ, nhảy như thường
  if (pressed.carry) { p.state = 'qdrop'; p.anim = ''; setAnim(p, 'qpick'); p.rev = true; p.vx = 0; phys(p, dt); return true; }
  if (pressed.attack) {
    if (S.namqw && S.namqh && S.namqt) { p.state = 'qwind'; p.qT = 0; p.qGo = false; setQuaSheet('namqw', QH.mix0); setAnim(p, 'a'); p.vx = 0; }
    else if (S.cqua.anims.qthrow) { p.state = 'qthrow'; setAnim(p, 'qthrow'); p.vx = 0; }
    else { throwHeld(); setQuaSheet(false); setAnim(p, 'idle'); p.state = 'idle'; }
    phys(p, dt); return true;
  }
  if (mv) { p.face = mv; setAnim(p, 'qrun'); p.vx = solidAt(p.x + mv * 60) ? mv * SPEED : 0; }
  else { setAnim(p, 'qidle'); p.vx = 0; }
  adv(p, dt); phys(p, dt); return true;
}
/* ---- bê xác: chỉ xác ninja đen (ảnh bê vẽ ninja đen)
   Chuỗi anim (khung nối t1..t5 vẽ riêng để không giật):
   đi tới chỗ đứng -> t1 -> cpick -> t2 -> cidle  |  cidle <-> t3 <-> cwalk  |  cidle -> t4 -> cdrop -> t5 -> idle */
const CARRY_SPEED = 130;
function corpseNear() {
  if (P.carryE || P.z > 0 || P.wet || !(P.state === 'idle' || P.state === 'run' || P.state === 'land')) return null;
  let best = null, bd = 150;
  for (const e of enemies) {
    if (e.state !== 'dead' || e.anim === 'deathstar' || e.fade || e.wet || e.carried || e.elite || e.boss || e.sheet !== 'ninja' || e.deadT < 0.8 || !solidAt(e.x)) continue;
    const d = Math.abs(e.x - P.x); if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function setCarrySheet(on) { P.tab = P.sheet = on ? 'carry' : 'hero'; P.rev = false; }
function carryAnim(p, a, rev) { p.anim = ''; setAnim(p, a); p.rev = !!rev; }
function pickCorpse(e) {
  const tx = e.x - e.face * S.carry.dxPick;
  if (!solidAt(tx)) return false;
  P.carryE = e; P.goX = tx; P.state = 'cgo'; P.vx = 0; return true;
}
function releaseCarry() {
  const e = P.carryE; if (!e) return;
  if (e.carried) {
    e.carried = false; e.face = P.face; e.x = P.x + P.face * S.carry.dxDrop; e.z = 0; e.vx = 0; e.vz = 0; e.deadT = Math.max(e.deadT, 1);
    if (e.frame !== undefined) e.frame = S[e.sheet].anims.death.count - 1;
  }
  P.carryE = null; P.seq = null; P.dropPending = false; setCarrySheet(false); P.anim = ''; setAnim(P, 'idle'); P.state = 'idle';
}
function startSeq(p, list) { p.seq = list.slice(1); p.state = 'cseq'; carryAnim(p, list[0]); }
function updCarry(p, dt, onG) {
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), e = p.carryE;
  if (p.state === 'cgo') {                      // đi tới chỗ đứng chuẩn bên chân xác (hero sheet)
    const d = p.goX - p.x;
    if (Math.abs(d) <= 7) {
      p.x = p.goX; p.vx = 0;
      if (p.face !== e.face) { p.state = 'cturn'; setAnim(p, Math.random() < 0.5 ? 'turnf' : 'turnb'); }
      else { e.carried = true; e.pierced = false; setCarrySheet(true); startSeq(p, ['t1', 'cpick', 't2']); sfx('swoosh'); }
    } else { p.face = Math.sign(d); p.vx = Math.sign(d) * Math.min(SPEED, Math.abs(d) / dt); setAnim(p, 'run'); adv(p, dt); }
    if (mv && mv !== Math.sign(d) && p.state === 'cgo') { p.carryE = null; p.state = 'idle'; }   // bấm đi hướng khác: huỷ
    phys(p, dt); return;
  }
  if (p.state === 'cturn') { p.vx = 0; adv(p, dt); if (p.done) { p.face = -p.face; e.carried = true; e.pierced = false; setCarrySheet(true); startSeq(p, ['t1', 'cpick', 't2']); sfx('swoosh'); } phys(p, dt); return; }
  if (p.state === 'cseq') {
    p.vx = p.anim === 't9' ? p.vx * Math.pow(0.02, dt) : 0; adv(p, dt);
    if ((p.anim === 't5' && p.frame >= 4 || p.anim === 't9' && p.frame >= 8) && (pressed.attack || pressed.jump || mv)) { const atk = pressed.attack; releaseCarry(); if (atk) startAttack('slash', 0); return; }
    if (p.done) {
      if (p.seq.length) carryAnim(p, p.seq.shift());
      else if (p.anim === 't5' || p.anim === 't9') { releaseCarry(); }
      else { p.state = 'carry'; carryAnim(p, 'cidle'); }
    }
    phys(p, dt); return;
  }
  // p.state === 'carry': đứng / bắt đầu đi (t3) / đi / dừng (t3 ngược)
  if (pressed.carry) p.dropPending = true;
  const walking = p.anim === 'cwalk' || (p.anim === 't3' && !p.rev);
  if (p.dropPending && p.anim === 'cidle') { p.dropPending = false; startSeq(p, ['t4', 'cdrop', 't5']); sfx('swoosh'); phys(p, dt); return; }
  if (p.anim === 't8') { p.vx = 0; adv(p, dt); if (p.done) { p.face = -p.face; carryAnim(p, 'cidle'); } phys(p, dt); return; }
  if (mv && mv !== p.face && !p.dropPending && p.anim === 'cidle') { carryAnim(p, 't8'); p.vx = 0; phys(p, dt); return; }
  const want = mv === p.face && !p.dropPending && solidAt(p.x + mv * 60);
  if (p.anim === 'cidle' && want) carryAnim(p, 't3');
  else if (p.anim === 'cwalk' && !want) carryAnim(p, 't3', true);
  else if (p.anim === 't3' && p.rev && want) { const f = p.frame; carryAnim(p, 't3'); p.frame = S.carry.anims.t3.count - 1 - f; }
  else if (p.anim === 't3' && !p.rev && !want) { const f = p.frame; carryAnim(p, 't3', true); p.frame = S.carry.anims.t3.count - 1 - f; }
  adv(p, dt);
  if (p.done && p.anim === 't3') carryAnim(p, p.rev ? 'cidle' : 'cwalk');
  const n = S.carry.anims.t3.count, u = (p.frame + 1) / (n + 1);
  const sp = p.anim === 'cwalk' ? 1 : p.anim === 't3' ? (p.rev ? 1 - u : u) : 0;
  p.vx = sp && solidAt(p.x + p.face * 60) ? p.face * CARRY_SPEED * sp : 0;
  phys(p, dt);
}
function startAttack(name, step) {
  P.swing = (P.swing || 0) + 1;   // mã nhát chém (để kẻ địch tung xúc xắc né/đỡ 1 lần mỗi nhát)
  if (name === 'slash') {
    const opts = Object.keys(SLASH).filter(k => k !== P.lastSlash); name = opts[Math.floor(Math.random() * opts.length)]; P.lastSlash = name;
    const B = SLASH[name], T = STEP[step], L = {};
    for (const k in B.lunge) L[k] = B.lunge[k] * (T.lungeK || 1);
    P.atk = Object.assign({}, B, T, { lunge: L, step, range: [B.range[0], B.range[1] + (T.range2 || 0)], next: step < 2 ? 'slash' : null, chain: step < 2 ? B.chain : 99,
      arc: T.heavy ? [B.arc[0], B.arc[1], B.arc[2] + 18, B.arc[3] + 8] : B.arc });
  } else P.atk = PATK[name];
  P.state = 'attack'; setAnim(P, P.atk.gl ? 'jump' : name); P.hitSet = new Set(); P.buf = false; P.swung = false;
}
const ROLL = { fps: 20, near: 360, wall: 300, past: 240 };   // bị dồn vào góc (Bi khổng lồ chắn trước, tường sau lưng): bấm chạy về phía nó -> lăn qua
function tryRoll(p, mv) {
  if (!S.proll || !mv || latch || cine || p.wet || p.z > 0 || p.carryE || p.qc) return false;
  const lo = lock ? lock.min + 40 : 60, hi = lock ? lock.max - 40 : WORLD_END - 60;
  if ((mv > 0 ? p.x - lo : hi - p.x) > ROLL.wall) return false;
  let g = null; for (const o of enemies) if (o.sheet === 'bigbi' && o.state === 'giant' && (o.x - p.x) * mv > -40 && (o.x - p.x) * mv < ROLL.near && (!g || Math.abs(o.x - p.x) < Math.abs(g.x - p.x))) g = o;
  if (!g) return false;
  p.state = 'roll'; p.face = mv; p.rT = 0; p.rD = S.proll.anims.roll.count / ROLL.fps; p.rX0 = p.x; p.rX1 = clamp(g.x + mv * ROLL.past, lo, hi); p.rollF = 0;
  p.vx = 0; p.inv = Math.max(p.inv, p.rD + 0.2); p.hurtT = 0; return true;
}
function updRoll(p, dt) {
  p.rT += dt; const t = Math.min(1, p.rT / p.rD), k = t * t * (3 - 2 * t);
  p.x = p.rX0 + (p.rX1 - p.rX0) * k; p.vx = 0; p.z = 0; p.vz = 0;
  p.rollF = Math.min(S.proll.anims.roll.count - 1, Math.floor(p.rT * ROLL.fps));
  if (t >= 1) { p.state = 'idle'; p.anim = ''; setAnim(p, 'idle'); }
}
const RTURN_FPS = 26;
// bấm đúp nút di chuyển (trong DTAP giây): lao lên đâm kiếm (sheet ncrouch 'dash', đứng tại chỗ trong sheet -> game đẩy người theo DASH_V từng khung)
// giữ nút xuống: cúi thủ thế ('crouch': khung 0-5 hạ người, 6-17 lặp); đang cúi mà di chuyển: bò ('crawl': vào từ khung 2, lặp 10-19)
const DTAP = 0.25, DASH_FPS = 30, DASH_V = [0, 0, 0, 120, 380, 800, 1100, 1150, 1050, 880, 680, 480, 300, 170, 80, 30], DASH_HIT = [6, 14];
const DASH_ATK = { dmg: 2, kb: 620, range: [0, 240], heavy: true };
const CRAWL_L = 10;   // sheet bò: khung 0-9 hạ người vào thế bò, 10-19 là vòng bò khép kín (khung 19 nối về 10 khít như 2 khung liền nhau)
const CR_DOWN = 22, CR_LOOP = 11, CRAWL_FPS = 13, CRAWL_V = 0.32, CR_UP = 26;
let tap = { k: '', t: -1 };
function startDash(p, dir) {
  p.state = 'dash'; p.face = dir; p.dT = 0; p.dF = 0; p.swung = false; p.hitSet = new Set(); p.vx = 0;
}
function updDash(p, dt, onG) {
  const n = S.ncrouch.anims.dash.count; p.dT += dt; const f = Math.floor(p.dT * DASH_FPS);
  if (f >= n) { p.state = 'idle'; setAnim(p, 'idle'); p.vx = 0; phys(p, dt); return; }
  p.dF = f; p.vx = onG ? p.face * (DASH_V[f] || 0) : p.vx;
  if (f >= DASH_HIT[0] - 1 && !p.swung) { p.swung = true; sfx('heavy'); grassKick(p.x + p.face * 60, 6, 170); }
  if (f >= DASH_HIT[0] && f <= DASH_HIT[1]) doPlayerHits(DASH_ATK);
  phys(p, dt);
}
// trả true nếu đã xử lý xong khung này (đang cúi / bò / đứng dậy)
function updCrouch(p, dt, mv) {
  const C = S.ncrouch.anims;
  if (p.state === 'crup') {   // đứng dậy: chạy ngược khung hạ người rồi về thủ thế
    if (keys.down) { p.state = 'crouch'; p.crT = 0; p.crF = Math.min(p.crF, 5); }
    else {
      p.crT += dt; const f = p.crF0 - Math.floor(p.crT * CR_UP); p.vx = 0;
      if (f < 0 || mv || pressed.attack || pressed.jump || keys.block) { p.state = 'idle'; setAnim(p, mv ? 'run' : 'idle'); return false; }
      p.crF = f; phys(p, dt); return true;
    }
  }
  if (!keys.down || pressed.attack || pressed.jump || keys.block) {   // thả nút xuống (hoặc làm việc khác): đứng dậy
    if (pressed.attack || pressed.jump || keys.block) { p.state = 'idle'; return false; }
    p.crA = p.state === 'crawl' ? 'crawl' : 'crouch'; p.crF0 = p.crA === 'crawl' ? Math.min(p.crF, CRAWL_L - 1) : Math.min(p.crF, 5);
    p.state = 'crup'; p.crT = 0; p.crF = p.crF0; p.vx = 0; phys(p, dt); return true;
  }
  if (mv) {
    if (p.state !== 'crawl') { p.state = 'crawl'; p.crT = 2 / CRAWL_FPS; }
    p.face = mv; p.crA = 'crawl'; p.crT += dt; const k = p.crT * CRAWL_FPS;
    p.crF = k < CRAWL_L ? Math.floor(k) : CRAWL_L + Math.floor(k - CRAWL_L) % (C.crawl.count - CRAWL_L);
    p.vx = k < 4 ? 0 : mv * SPEED * CRAWL_V;
  } else {
    if (p.state !== 'crouch') { p.state = 'crouch'; p.crT = p.crA === 'crawl' ? 6 / CR_DOWN : 0; }
    p.crA = 'crouch'; p.crT += dt; const d = 6 / CR_DOWN;
    p.crF = p.crT < d ? Math.floor(p.crT * CR_DOWN) : 6 + Math.floor((p.crT - d) * CR_LOOP) % (C.crouch.count - 6);
    p.vx = 0;
  }
  phys(p, dt); return true;
}
// đang trên không bấm xuống: dậm đất (sheet ncrouch 'stomp': 0-3 co người treo lơ lửng, 4-8 lao thẳng xuống, 9+ chạm đất ngồi thụp rồi đứng dậy)
const ST_HANG = 0.13, ST_V = 1700, ST_FPS = 24, ST_IMP = 9;
function startStomp(p) { p.state = 'stomp'; p.stP = 0; p.stT = 0; p.stF = 0; p.gO = 0; p.glideT = GLIDE_MAX; }
function updStomp(p, dt) {
  p.stT += dt;
  if (p.stP === 0) {   // khựng lại giữa không, co chân
    p.stF = Math.min(3, Math.floor(p.stT * ST_FPS)); p.vz = 0; p.gs = 0; p.vx *= Math.pow(0.02, dt);
    if (p.stT >= ST_HANG) { p.stP = 1; p.stT = 0; p.vz = -ST_V; sfx('swoosh'); }
    phys(p, dt); return;
  }
  if (p.stP === 1) {   // lao thẳng xuống
    p.stF = Math.min(ST_IMP - 1, 4 + Math.floor(p.stT * ST_FPS)); p.vz = Math.min(p.vz, -ST_V); p.vx = 0;
    phys(p, dt);
    if (p.wet) { p.state = 'idle'; p.stompW = true; return; }   // rơi xuống sông: té nước riêng lúc chạm mặt nước (swimPhys)
    if (p.z <= 0) { p.stP = 2; p.stT = 0; p.stF = ST_IMP; p.wasAir = false; stompGround(p.x); }
    return;
  }
  p.vx = 0; const f = ST_IMP + Math.floor(p.stT * ST_FPS);
  if (f >= S.ncrouch.anims.stomp.count) { p.state = 'idle'; setAnim(p, 'idle'); } else p.stF = f;
  phys(p, dt);
}
function stompGround(x) { if (raftAt(x)) { sfx('heavy'); sfx('land'); shake = Math.max(shake, 14); hitstop = Math.max(hitstop, 0.05); return; }   // dậm trên bè: bè chìm, nghiêng, té nước (raftKick lúc chạm) — không có bụi đất
  sfx('heavy'); sfx('land'); shake = Math.max(shake, 16); hitstop = Math.max(hitstop, 0.05); grassKick(x, 10, 230); fx('fxstomp', x, 1.6, 20); }
// bổ kiếm (gồng) xuống nước: lực rất mạnh. Nếu có sheet chính fxwstrike* thì dùng; chưa có thì ghép từ thư viện sóng:
// nước bị lưỡi kiếm xẻ -> bắn mạnh về phía trước (hướng chém) + vòng loang tại chỗ + sóng to hai bên + xao động lan xa; đẩy bè, lá rất mạnh
function strikeWater(x, face, full) {
  const k = full ? 1 : 0.7, y = GROUND + RV.waterTop + 8;
  sfx('land'); shake = Math.max(shake, full ? 15 : 10); waterForce(x, full ? 1.4 : 0.95);
  const nm = mainVar('fxwstrike');
  if (nm) parts.push({ k: 'fx', nm, x, y, vx: 0, vy: 0, l: 0, m: S[nm].count / 24, sc: 1.45 * (0.8 + 0.2 * k), fl: face, still: 1 });
  else {
    const sp = mainVar('fxstompw'); if (sp) parts.push({ k: 'fx', nm: sp, x, y, vx: 0, vy: 0, l: 0, m: S[sp].count / 26, sc: 1.05 * (0.75 + 0.25 * k), fl: face, still: 1 });   // cột nước chính
    if (S.fxwstroke) for (let i = 0; i < 2 + k * 2; i++) parts.push({ k: 'fx', nm: 'fxwstroke', x: x + face * rand(10, 60), y, vx: 0, vy: 0, l: -i * 0.05, m: S.fxwstroke.count / 22, sc: rand(0.7, 1) * (0.7 + 0.3 * k), fl: -face, still: 1 });   // nước té về phía trước nhát chém (sheet té sang trái -> lật)
  }
  for (let i = 0; i < 2; i++) waveBit(x + rand(-20, 20), 0.7 * k + 0.2, 0, 'radial');
  for (const sd of [face, -face]) for (let i = 0, n = sd === face ? 4 : 2; i < n; i++) waveBit(x + sd * rand(40, 140), (sd === face ? 1 : 0.7) * k, sd);
  waterDisturb(x, k, full ? 1.9 : 1.5);
}
function stompWater(x) {
  sfx('land'); sfx('heavy'); shake = Math.max(shake, 10); waterForce(x, 1);
  const nm = mainVar('fxstompw'); parts.push({ k: 'fx', nm, x, y: GROUND + RV.waterTop + 8, vx: 0, vy: 0, l: 0, m: S[nm].count / 24, sc: 1.5 * mainK(nm), still: 1, fl: Math.random() < 0.5 ? 1 : -1 });
  waterDisturb(x, 1, 1.6);
}
function updPlayer(dt) {
  wjStep(P, dt);
  const p = P, onG = p.z <= 0;
  p.gs = 1; if (onG && p.state !== 'attack') p.airAtk = false;
  p.airT = onG ? 0 : (p.airT || 0) + dt;
  if (onG && !p.wet && solidAt(p.x - 50) && solidAt(p.x + 50)) p.safeX = p.x;
  if (p.wet && p.state === 'rfall' && p.dip && S.prhit) p.hF = Math.min(S.prhit.anims.raftfall.count - 1, p.hF + dt * PRH.fps);   // đang chìm xuống: anim ngã chạy tiếp
  if (p.wet) { if (p.state === 'stomp' || p.state === 'stagger' || (p.state === 'rfall' && !(p.dip && S.prhit))) p.state = 'idle'; p.stBuf = 0; const rfk = p.state === 'rfall'; updSwim(p, dt); if (rfk && p.dip) p.state = 'rfall'; return; }
  // bấm xuống lúc nào khi đang ở trên không cũng dậm (kể cả lúc đang chém trên không: nhớ lệnh tới khi chém xong, nếu còn ở trên không)
  p.stBuf = onG ? 0 : pressed.down ? 0.6 : Math.max(0, (p.stBuf || 0) - dt);
  if (p.state === 'swim') p.state = 'idle';
  p.wf = null;   // anim rơi xuống nước chỉ chạy khi đang ở dưới nước
  p.inv = Math.max(0, p.inv - dt); p.flash = Math.max(0, p.flash - dt * 5);
  p.comboT -= dt; if (p.comboT <= 0) p.combo = 0;
  if (p.state === 'dead') { adv(p, dt); p.vx *= Math.pow(0.05, dt); phys(p, dt); p.deadT += dt; return; }
  if (p.state === 'roll') { updRoll(p, dt); return; }
  if (p.state === 'pierce') { updPierce(p, dt); return; }
  if (onG && (['idle', 'run', 'land', 'turn', 'block'].includes(p.state) || (p.state === 'hurt' && p.hurtT < 0.2)) && tryRoll(p, (keys.right ? 1 : 0) - (keys.left ? 1 : 0))) { updRoll(p, dt); return; }
  if (p.state === 'stagger') { p.stT = (p.stT || 0) + dt; p.vx *= Math.pow(0.02, dt);   // bè bị húc: lùi loạng choạng (không điều khiển được)
    if (S.prhit) { p.hF += dt * PRH.fps; if (p.hF >= S.prhit.anims.stagger.count) { p.state = 'idle'; setAnim(p, 'idle'); } } else { adv(p, dt); if (p.done || p.stT > 1.4) p.state = 'idle'; }
    phys(p, dt); return; }
  if (p.state === 'rfall') { if (S.prhit) p.hF = Math.min(S.prhit.anims.raftfall.count - 1, p.hF + dt * PRH.fps); else adv(p, dt);   // ngã khỏi bè: rơi xuống nước thì sang bơi (updSwim)
    if (!p.rfGo && p.hF >= PRH.off) { p.rfGo = true; p.vz = PRH.vz; p.vx = p.rfD * PRH.vx; }   // hết chới với: bật ngửa ra ngoài mép bè
    phys(p, dt); if (p.rfGo && !p.wet && p.z <= 0 && p.vz === 0) { p.state = 'idle'; setAnim(p, 'idle'); } return; }
  if (p.state === 'hurt') { adv(p, dt); p.hurtT -= dt; p.vx *= Math.pow(0.02, dt); if (p.hurtT <= 0) { p.state = 'idle'; } phys(p, dt); return; }
  if (p.carryE) { updCarry(p, dt, onG); return; }
  if ((p.qc || p.state === 'qthrow' || p.state === 'qhurl') && updQua(p, dt)) return;
  if (p.state === 'rstop' && updStop(p, dt)) return;
  if ((p.state === 'prep' || p.state === 'charge' || p.state === 'strike') && updCharge(p, dt, onG)) return;
  if (pressed.carry && onG) { const q = crowCorpseNear(), c = corpseNear(); if (q && (!c || Math.abs(q.x - p.x) < Math.abs(c.x - p.x)) && pickCrow(q)) { phys(p, dt); return; } if (c && pickCorpse(c)) { phys(p, dt); return; } }
  if (S.ncrouch && p.stBuf > 0 && !onG && p.state === 'attack') { p.state = 'idle'; p.gO = 0; }   // đang chém trên không mà bấm xuống: bỏ đòn chém, dậm luôn
  if (p.state === 'attack' && p.atk.gl) { updGslash(p, dt, onG); return; }
  if (p.state === 'attack') {
    const A = p.atk; adv(p, dt);
    if (pressed.attack) p.buf = true;
    if (A.air) {
      // treo người lúc vung kiếm, chém xong thì lao xuống nhanh
      p.gs = p.frame < 12 ? 0.45 : 1.7;
      if (onG) { p.vx = 0; if (p.frame > 19) { p.wasAir = false; p.state = 'land'; setAnim(p, 'land'); phys(p, dt); return; } }
    } else if (onG) p.vx = p.face * (A.lunge[p.frame] || 0);
    if (p.frame >= A.hit[0] - 1 && !p.swung) { p.swung = true; sfx(A.heavy ? 'heavy' : 'swoosh'); grassKick(p.x + p.face * 60, A.heavy ? 7 : 4, 160); arc(p.x + p.face * 40, GROUND - hz(p) - (A.air ? 100 : A.sy ? 135 : 120), p.face, A.arc, A.heavy ? '150,215,255' : '110,180,255', A.sy); }
    if (p.frame >= A.hit[0] && p.frame <= A.hit[1]) doPlayerHits(A);
    if (A.next && p.buf && p.frame >= A.chain && onG) {
      const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); if (mv) p.face = mv;
      startAttack(A.next, A.step + 1);
    } else if (p.done) { p.x += p.face * ((ROOT[p.tab][p.anim] || [0, 0])[1]); p.state = 'idle'; if (onG) p.wasAir = false; setAnim(p, onG ? 'idle' : 'jump'); }
    phys(p, dt); return;
  }
  if (p.state === 'dash') { updDash(p, dt, onG); return; }
  if (p.state === 'stomp') { updStomp(p, dt); return; }
  if (S.ncrouch && p.stBuf > 0 && !onG && p.state === 'idle') { p.stBuf = 0; startStomp(p); updStomp(p, dt); return; }
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (S.ncrouch && p.dashReq && onG && ['idle', 'run', 'land', 'turn', 'rturn', 'crouch', 'crawl', 'crup'].includes(p.state)) { const d = p.dashReq; p.dashReq = 0; startDash(p, d); updDash(p, dt, onG); return; }
  p.dashReq = 0;
  if (S.ncrouch && onG && (['crouch', 'crawl', 'crup'].includes(p.state) || (keys.down && ['idle', 'run', 'land', 'turn', 'rturn'].includes(p.state) && !pressed.attack && !pressed.jump && !keys.block))) {
    if (!['crouch', 'crawl', 'crup'].includes(p.state)) { p.state = 'crouch'; p.crT = 0; p.crF = 0; p.crA = 'crouch'; if (mv) p.face = mv; }
    if (updCrouch(p, dt, mv)) return;
  }
  if (keys.block && onG) {
    if (p.state !== 'block') { p.state = 'block'; p.blockT = 0; }
    p.blockT += dt; p.vx = 0; if (mv) p.face = mv; setAnim(p, 'block');
    p.frame = p.blockT < 8 / 40 ? Math.floor(p.blockT * 40) : 8 + Math.floor((p.blockT - 8 / 40) * 12) % 14; phys(p, dt); return;
  }
  if (p.state === 'block') p.state = 'idle';
  // đang chạy mà bấm ngược chiều: phanh trượt, xoay người rồi chạy về hướng mới (sheet prturn: khung đầu quay phải, khung cuối quay trái)
  if (p.state === 'rturn') {
    if (pressed.jump || pressed.attack || keys.block) { p.face = -p.face; p.state = 'idle'; }
    else {
      const n = S.prturn.anims.rturn.count; p.rtT += dt; p.rtF = Math.min(n - 1, Math.floor(p.rtT * RTURN_FPS)); const t = p.rtT * RTURN_FPS / n;
      p.vx = t < 0.55 ? p.face * SPEED * 0.85 * (1 - t / 0.55) : -p.face * SPEED * 0.6 * Math.min(1, (t - 0.55) / 0.45);
      if (t >= 1) { p.face = -p.face; p.state = 'idle'; setAnim(p, mv ? 'run' : 'idle'); } else { phys(p, dt); return; }
    }
  }
  if (S.prturn && mv && mv !== p.face && onG && !p.wasAir && p.anim === 'run' && p.state === 'idle' && Math.abs(p.vx) > SPEED * 0.6 && !pressed.attack && !pressed.jump) {
    p.state = 'rturn'; p.rtT = 0; p.rtF = 0; phys(p, dt); return;
  }
  // xoay người khi đang đứng yên mà bấm hướng ngược lại: 50/50 xoay qua mặt trước hoặc qua sau lưng.
  // Khung vẽ xoay từ phải sang trái; quay từ trái sang phải thì lật cả chuỗi (giữ face cũ tới khi xoay xong).
  if (p.state === 'turn') {
    if (pressed.jump || pressed.attack || keys.block) { p.face = -p.face; p.state = 'idle'; }
    else { adv(p, dt); p.vx = 0; if (p.done) { p.face = -p.face; p.state = 'idle'; setAnim(p, mv ? 'run' : 'idle'); } else { phys(p, dt); return; } }
  }
  if (mv && mv !== p.face && onG && !p.wasAir && (p.anim === 'idle' || p.state === 'land') && S[p.sheet].anims.turnf && !pressed.attack && !pressed.jump) {
    p.state = 'turn'; p.vx = 0; setAnim(p, Math.random() < 0.5 ? 'turnf' : 'turnb'); phys(p, dt); return;
  }
  if (p.state === 'land') {
    if (mv || pressed.attack || pressed.jump) p.state = 'idle';
    else { adv(p, dt); if (p.done) { p.state = 'idle'; setAnim(p, 'idle'); } phys(p, dt); return; }
  }
  if (pressed.attack) { if (mv) p.face = mv; if (onG) { if (S.pcharge && keys.attack) { p.state = 'prep'; p.chT = 0; p.vx = 0; phys(p, dt); return; } startAttack('slash', 0); return; }
    if (keys.jump && (p.gO || 0) >= 3 && S.gslash) { startAttack('gslash'); p.gsT = 0; p.gsF = 0; phys(p, dt); return; }
    if (!p.airAtk) { p.airAtk = true; p.vz = Math.max(p.vz, 140); startAttack('jattack'); return; } }
  const spd = SPEED * (1 - KH_SLOW * (p.gw || 0));   // lách qua khóm cỏ: đi chậm lại
  namJTurn(p, dt, mv, onG);
  if (onG || mv) p.clVault = false;
  if (mv) { p.face = mv; p.vx = mv * spd; } else if (p.clVault) p.vx = p.clVault;   // nhảy từ bè không bấm hướng: giữ đà về phía bè tới lúc đáp
  else p.vx = p.anim === 'run' && onG && !p.wasAir ? p.face * spd : 0;
  if (pressed.jump && onG) { p.vz = JUMPV; sfx('jump'); if (dusty(p.x)) fx(jumpFx(), p.x, 1, 26, p.vx); else if ((p.base || 0) > 0) raftKick(p.x, -420); }
  // giữ nút nhảy khi đang rơi: Nam lơ lửng lâu hơn rồi rơi chậm dần (tối đa GLIDE_MAX giây, chạm đất mới dùng lại)
  if (onG) { p.glideT = 0; p.wjm = 0; }
  const glide = keys.jump && !onG && !p.wet && p.vz < 80 && (p.glideT || 0) < GLIDE_MAX;
  p.gs = glide ? GLIDE_G : 1;
  if (glide) { p.glideT = (p.glideT || 0) + dt; p.vz = Math.max(p.vz, -GLIDE_V * Math.min(1, 0.2 + 0.8 * p.glideT)); }   // mới đầu treo gần như đứng yên, sau rơi dần nhanh lên tới GLIDE_V
  phys(p, dt);
  // hình lơ lửng (sheet glide): gO = độ mở áo 0..6 (khung 0-5 chuyển tiếp), mở dần khi lượn, khép nhanh khi thả nút; xong thì lặp khung 6-23
  // bấm nhả nút nhảy liên tục: hình giữ dáng lượn thêm GLIDE_HOLD giây sau khi thả (không mở/khép áo liên tục gây nháy); vòng lặp áo chỉ chạy lại từ đầu khi đã khép hẳn
  p.gRel = glide ? 0 : (p.gRel || 0) + dt; p.gLand = p.z > 0 && p.vz < 0 && p.z < GLIDE_LAND && (p.gO > 0 || p.gLand);   // sắp chạm đất: khép áo trước khi đáp
  const gOpen = (glide || (p.gO > 0 && p.gRel < GLIDE_HOLD)) && !p.gLand;
  p.gO = clamp((p.gO || 0) + (gOpen ? 1 : -1.6) * GLIDE_FPS * dt, 0, 6); p.gL = p.gO >= 6 ? (p.gL || 0) + dt : p.gO > 0 ? (p.gL || 0) : 0;
  if (p.z <= 0 || p.wet) { p.gO = 0; p.gLand = false; }   // đã chạm đất (sau phys, không dùng onG của đầu khung): bỏ hình lượn ngay, không vẽ đè lên anim tiếp đất
  if (p.z > 0 || p.wet) { setAnim(p, 'jump'); const n = S[p.sheet].anims.jump.count; p.frame = clamp(Math.round(((JUMPV - clamp(p.vz, -JUMPV, JUMPV)) / (2 * JUMPV)) * (n - 1)), p.wjm || 0, n - 1);
    if (p.gLand) p.frame = Math.max(p.frame, Math.round(n - 1 - 3 * clamp(p.z / GLIDE_LAND, 0, 1)));   // lượn xuống chậm: theo độ cao còn lại mà vào khung chuẩn bị đáp
    p.wasAir = true; }   // vừa rơi xuống nước: giữ dáng nhảy, không lộ 1 khung tiếp đất
  else if (p.wasAir && !mv && S[p.sheet].anims.land) { p.wasAir = false; p.state = 'land'; setAnim(p, 'land'); if (p.clVault) { p.clVault = false; p.vx = 0; } }
  else if (!mv && p.anim === 'run') {   // thả nút chạy: chạy nốt (nhanh gấp đôi) tới khung 0/10 rồi nối t6/t7 về thủ thế
    p.wasAir = false; adv(p, dt); if (p.frame % 10) adv(p, dt);
    if (p.frame % 10 === 0) { const a = p.frame ? 't7' : 't6'; setCarrySheet(true); p.anim = ''; setAnim(p, a); p.state = 'rstop'; } }
  else { p.wasAir = false; setAnim(p, mv ? 'run' : 'idle'); adv(p, dt); }
}
// xoay người giữa không trung khi đang nhảy mà bấm hướng ngược lại (sheet namjturn, build_nam_jturn.py: vẽ xoay phải -> trái,
// khung đầu = khung 9 anim jump, khung cuối = khung đó lật gương). Chỉ là hình: hướng / vận tốc đổi ngay khi bấm, không khựng.
// Dáng nhảy đổi theo vận tốc rơi nên đầu / cuối hoà (mix khung) với khung jump đang có. Đổi hướng lần nữa giữa chừng: xoay ngược lại từ chỗ đang xoay.
const JTN = { fps: 44, mix: 2 };
function namJTurn(p, dt, mv, onG) {
  const m = S.namjturn; if (!m) return; const n = m.anims.a.count;
  if (onG || p.wet || p.sheet !== 'hero' || p.state !== 'idle' || p.gO > 0) { p.jt = null; return; }   // tiếp đất / xuống nước / chém / lượn: bỏ
  if (mv && mv !== p.face) p.jt = p.jt ? { from: -p.jt.from, f: n - 1 - p.jt.f } : { from: p.face, f: 0 };
  else if (p.jt) { p.jt.f += dt * JTN.fps; if (p.jt.f >= n - 1) p.jt = null; }
}
function updCharge(p, dt, onG) {   // bấm nhanh = chém thường; giữ = gồng (đứng yên), nhả = bổ mạnh
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); p.vx = 0;
  if (p.state === 'prep') {
    if (!keys.attack) { p.state = 'idle'; if (mv) p.face = mv; startAttack('slash', 0); phys(p, dt); return true; }
    if (pressed.jump || keys.block || !onG) { p.state = 'idle'; return false; }
    p.chT += dt; if (p.chT >= CHARGE_HOLD) { p.state = 'charge'; p.chT = 0; p.chF = 0; p.chFull = false; }
    setAnim(p, 'idle'); adv(p, dt); phys(p, dt); return true;
  }
  if (p.state === 'charge') {
    if (pressed.jump || keys.block || !onG) { p.state = 'idle'; setAnim(p, 'idle'); return false; }
    p.chT += dt; const up = 8 * CH_UP;
    p.chF = p.chT < up ? Math.floor(p.chT / CH_UP) : 8 + Math.floor((p.chT - up) / CH_LOOP) % 10;
    if (!p.chFull && p.chT >= CHARGE_FULL) { p.chFull = true; sfx('swoosh'); }
    if (!keys.attack) {
      const F = p.chFull; p.state = 'strike'; p.stT = 0; p.chF = 0; p.swung = false; p.stImp = false; p.hitSet = new Set();
      p.atkS = { dmg: F ? 3 : 2, kb: F ? 720 : 450, range: [0, F ? 260 : 230], heavy: true, full: F };
      if (S.fxstrike) parts.push({ k: 'fxs', x: p.x + p.face * STRIKE_TIP, h: hz(p), face: p.face, l: 0, m: 2, sc: F ? 1 : 0.78, a: F ? 1 : 0.7 });
    }
    phys(p, dt); return true;
  }
  // bổ xuống
  const A = p.atkS; p.stT += dt; let f = 0, t = p.stT;
  while (f < ST_D.length && t >= ST_D[f]) { t -= ST_D[f]; f++; }
  if (f >= ST_D.length) { p.state = 'idle'; setAnim(p, 'idle'); phys(p, dt); return true; }
  p.chF = f;
  if (f >= 2 && !p.swung) { p.swung = true; sfx('heavy'); }
  if (f >= 3 && f <= 6) doPlayerHits(A);
  if (f >= 5 && !p.stImp) {   // kiếm chạm đất: rung màn hình, bụi, chậm thời gian
    p.stImp = true; const ix = p.x + p.face * STRIKE_TIP;
    shake = Math.max(shake, A.full ? 16 : 10); hitstop = Math.max(hitstop, 0.05); slow = 0.35; slowT = A.full ? 0.28 : 0.14;
    grassKick(ix, A.full ? 10 : 7, A.full ? 200 : 150);
    if (dusty(ix)) { if (S.fxsmash) parts.push({ k: 'fxd', x: ix, y: GROUND + 2, l: 0, m: 0.95, sc: A.full ? 1 : 0.75 }); }
    else if (overWater(ix) && dropAt(ix) === null) strikeWater(ix, p.face, A.full);
    else if (raftAt(ix)) raftKick(ix, A.full ? -2200 : -1500);   // bổ xuống mặt bè: bè chìm, nghiêng về phía nhát chém
  }
  phys(p, dt); return true;
}
function updGslash(p, dt, onG) {   // chém khi lướt: vẫn lơ lửng, chém xong về dáng lướt (còn giữ nhảy) hoặc rơi (đã thả)
  const A = p.atk; p.gsT += dt; let f = 0, t = p.gsT;
  while (f < GSL_D.length && t >= GSL_D[f]) { t -= GSL_D[f]; f++; }
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  p.vx = mv * SPEED * 0.7; p.gs = GLIDE_G; p.vz = Math.max(p.vz, -GLIDE_V * 0.6);
  if (f >= GSL_D.length || onG) {
    p.state = 'idle'; p.gO = onG ? 0 : 6; p.gL = 0; setAnim(p, 'jump');
    if (onG) { p.wasAir = false; p.state = 'land'; setAnim(p, 'land'); }
    phys(p, dt); return;
  }
  p.gsF = f;
  if (f >= A.hit[0] - 1 && !p.swung) { p.swung = true; sfx('swoosh'); arc(p.x + p.face * 40, GROUND - hz(p) - 110, p.face, A.arc, '110,180,255'); }
  if (f >= A.hit[0] && f <= A.hit[1]) doPlayerHits(A);
  phys(p, dt);
}
function updStop(p, dt) {          // khung nối chạy -> thủ thế (nằm trong sheet carry); bấm gì cũng huỷ ngay
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (mv || pressed.attack || pressed.jump || keys.block || pressed.carry || p.z > 0) { setCarrySheet(false); p.state = 'idle'; p.anim = ''; setAnim(p, mv ? 'run' : 'idle'); return false; }
  adv(p, dt); const n = S.carry.anims[p.anim].count; p.vx = p.face * SPEED * Math.max(0, 1 - (p.frame + 1) / (n * 0.6));
  if (p.done) { setCarrySheet(false); p.state = 'idle'; p.anim = ''; setAnim(p, 'idle'); }
  phys(p, dt); return true;
}
// ===== NINJA NƯỚC: chỉ ở dưới sông (không lên bè / bến / bờ) =====
// trồi lên từ dưới nước -> bơi tới Nam. Nam đang bơi: áp sát chém ngang. Nam đứng trên bè / bến / bờ: chỉ bơi rình sát mép, không đánh
// (Nam chém xuống từ trên bè / bến được, hoặc xuống nước rút kiếm chém khi bơi). Chết: nổi xác úp mặt trên sông, nhấp nhô theo sóng.
const WN = { lurk: 125, edge: 60, sep: 90 };
const wnZ = () => -(S.swim ? S.swim.depth : 92);                 // neo sheet = điểm mặt nước trên người, cùng độ chìm như Nam bơi
function wnOk(x) { return !!RV && overWater(x) && x > RV.pierEnd + 50 && x < RV.bank.solid - 50 && !RV.rafts.some((r) => x > r.x - WN.edge && x < r.x + r.w + WN.edge); }
function wnNear(x, from) {   // điểm nước gần x nhất, dò dần về phía from
  if (wnOk(x)) return x; const d = Math.sign(from - x) || 1;
  for (let k = 20; k < 900; k += 20) { if (wnOk(x + d * k)) return x + d * k; if (wnOk(x - d * k)) return x - d * k; }
  return null;
}
function spawnWN(side) {
  const x = wnNear(P.x + side * rand(230, 380), P.x + side * 300); if (x === null) return;
  enemies.push({ tab: 'wninja', sheet: 'wninja', type: 'wninja', T: TYPES.wninja, x, z: wnZ(), base: 0, vz: 0, vx: 0, face: x < P.x ? 1 : -1, anim: 'rise', frame: 0, ft: 0,
    hp: TYPES.wninja.hp, maxhp: TYPES.wninja.hp, flash: 0, state: 'rise', cd: rand(0.8, 1.4), tcd: 9, wind: 1, scale: 1, deadT: 0, wn: true, wet: true, ph: rand(0, 6) });
  waterForce(x, 0.35); waveBit(x, 0.6, 0, 'radial'); waveBit(x, 0.5); waterDisturb(x, 0.45, 1.1); sfx('land');   // nước bị đẩy lên lúc trồi
}
function wnMove(e, dt) { const nx = e.x + e.vx * dt; if (wnOk(nx)) e.x = nx; else e.vx = 0; }
function wnWater(e, dt) {   // sóng theo chuyển động: bơi -> sóng mũi + đuôi; bơi đứng -> gợn nhẹ hai bên; không động -> không sóng
  if (!S.fxwwake) return;
  const u = clamp(Math.abs(e.vx) / e.T.speed, 0, 1), mf = Math.sign(e.vx) || e.face;
  waveEmit(e, 'wBow', u * 0.4, dt, () => [e.x + mf * rand(60, 95), mf, 'bow']);
  waveEmit(e, 'wWake', u * 0.3, dt, () => [e.x - mf * rand(60, 110), 0]);
  if (e.anim === 'idle') waveEmit(e, 'wSide', (0.1 + 0.1 * Math.abs(Math.sin(Math.PI * e.frame / 15))) * (1 - u), dt, () => { const sd = Math.random() < 0.5 ? -1 : 1; return [e.x + sd * rand(20, 60), sd]; });
  foamLight(e, e.x, FOAMB.wn, dt, 1 - u);
}
function updWN(e, dt) {
  dt0 = dt;
  e.flash = Math.max(0, e.flash - dt * 5); e.wet = true; e.base = 0;
  if (e.state !== 'idle') wnTrCut(e);
  e.z = wnZ() + Math.sin(clock * 1.7 + e.ph) * (e.state === 'dead' ? 2.5 : 1.5);   // nhấp nhô theo sóng
  if (e.eaten) return;   // cá sấu đang ngoạm (krEat lo mờ / bỏ xác)
  if (e.state === 'dead') {   // xác nổi: trôi theo lực sóng, nặng nề (hãm nhanh hơn bè), chạm bè / bến / bờ thì dừng
    const D = wnD(e.dsh);
    if (!e.bw && S.fxbloodwater && e.sheet === 'wninja' && (D ? e.df >= D.blood : e.frame >= 4)) { e.bw = true;   // máu loang ra sông quanh xác, trôi theo xác (chìm: loang tại chỗ)
      parts.push({ k: 'fx', nm: 'fxbloodwater', x: e.x, y: GROUND - wnZ() + 18, vx: 0, vy: 0, l: 0, m: BWT.life, sc: 1, fl: Math.random() < 0.5 ? 1 : -1, still: 1, a: 0.6, fol: D && D.sink ? null : e }); }
    if (D) { wnDeathStep(e, D, dt); if (D.sink) return; } else
    adv(e, dt); e.deadT += dt; e.vx *= Math.exp(-CORPSE_W.drag * dt); if (Math.abs(e.vx) < 1) e.vx = 0; wnMove(e, dt);
    foamLight(e, e.x, FOAMB.corpse, dt, 1);   // xác nổi nhấp nhô: lác đác bọt nhẹ
    if (Math.abs(e.vx) > 14 && e.x - camX > -80 && e.x - camX < W + 80) { const sd = Math.sign(e.vx), I = clamp(Math.abs(e.vx) / 300, 0, 0.5);   // đang trôi: gợn nhẹ phía trước, đuôi gợn phía sau
      waveEmit(e, 'wDF', I, dt, () => [e.x + sd * rand(70, 100), sd]); waveEmit(e, 'wDB', I * 0.6, dt, () => [e.x - sd * rand(60, 100), 0]); }
    return; }
  if (e.state === 'rise') { e.vx = 0; adv(e, dt); if (e.done) { e.state = 'idle'; e.mode = 'idle'; setAnim(e, 'idle'); } return; }
  if (e.state === 'hurt') { adv(e, dt); e.hurtT -= dt; e.vx *= Math.pow(0.02, dt); wnMove(e, dt); if (e.done) { e.state = 'idle'; e.mode = 'idle'; e.cd = Math.max(e.cd, 0.4); setAnim(e, 'idle'); } return; }
  const T = e.T;
  if (e.state === 'attack') {
    adv(e, dt);
    e.vx = e.frame >= 8 && e.frame <= 11 ? e.face * 210 : 0; wnMove(e, dt);
    if (e.frame >= 8 && !e.swung) { e.swung = true; sfx('swoosh'); waveBit(e.x + e.face * 40, 0.55, e.face); arc(e.x + e.face * 30, GROUND - hz(e) - 25, e.face, [170, -5, 130, 24], '255,150,140', 0.34); }
    if (e.frame >= 9 && e.frame <= 12 && !e.hitDone) {
      const d = (P.x - e.x) * e.face;
      if (P.wet && d > -20 && d < T.reach + 30 && Math.abs(hz(P) - hz(e)) < 120) { e.hitDone = true; damagePlayer(T.dmg, e, false); }
    }
    if (e.done) { e.state = 'idle'; e.mode = 'idle'; e.cd = rand(1.0, 2.0); setAnim(e, 'idle'); }
    wnWater(e, dt); return;
  }
  e.cd -= dt;
  const dx = P.x - e.x, ad = Math.abs(dx), inW = P.wet && !P.dip && P.state !== 'dead';
  let tx = e.x;
  if (inW) {   // Nam ở dưới nước: áp sát rồi chém
    if (ad <= T.reach && e.cd <= 0 && attackers() < 1 && (!S.nnstop || (!e.tr && e.mode !== 'swim' && e.face === (dx > 0 ? 1 : -1)))) { wnTrCut(e); e.face = dx > 0 ? 1 : -1; e.state = 'attack'; e.anim = ''; setAnim(e, 'attack'); e.hitDone = false; e.swung = false; e.vx = 0;
      parts.push({ k: 'warn', x: e.x + e.face * 10, y: GROUND - hz(e) - 130, l: 0, m: 0.35 }); return; }
    tx = ad > T.reach ? P.x - Math.sign(dx) * (T.reach - 20) : ad < 70 ? P.x - Math.sign(dx || 1) * 110 : e.x;
  } else if (P.state !== 'dead') {   // Nam trên bè / bến / bờ: bơi rình sát mép nước gần Nam nhất, không đánh
    const d = -Math.sign(dx || 1); for (let k = WN.lurk; k < 1400; k += 15) if (wnOk(P.x + d * k)) { tx = P.x + d * k; break; }   // cùng phía với ninja, chỗ nước gần Nam nhất
    if (!e.tr && e.mode !== 'swim' && wnTryJump(e, tx)) return;
  }
  const gap = tx - e.x, spd = T.speed * (inW ? 1 : 0.65);
  e.wantS = Math.abs(gap) > (e.wantS ? 26 : WNT.go) ? Math.sign(gap) : 0;   // muốn bơi đi về phía nào (0: bơi đứng); có trễ để khỏi bơi / dừng liên tục
  if (e.tr) wnTrStep(e, dt, spd);
  else if (e.mode === 'swim') {   // đang bơi: hết đích hoặc đích ở phía sau -> phanh (W14) trước, xoay sau
    if (e.wantS !== e.face) wnTrStart(e, 'nnstop'); else e.vx += (e.face * spd - e.vx) * Math.min(1, dt * 5);
  } else {   // bơi đứng: cần bơi đi -> W13 (đích phía sau: xoay W15 trước); đứng yên thì quay mặt về Nam
    const want = e.wantS || (Math.abs(dx) > WNT.faceD ? Math.sign(dx) : e.face);
    e.vx *= Math.exp(-4 * dt);
    if (want !== e.face) wnTrStart(e, 'nnturn'); else if (e.wantS) wnTrStart(e, 'nngo');
  }
  for (const o of enemies) { if (o === e || !o.wn || o.state === 'dead') continue; const d = e.x - o.x; if (Math.abs(d) < WN.sep) e.vx += (Math.sign(d) || 1) * 160 * dt * 8; }
  wnMove(e, dt);
  if (!e.tr) { setAnim(e, e.mode); adv(e, dt); }
  wnWater(e, dt);
}
// dáng chết ninja nước dưới sông: chọn ngẫu nhiên dáng cũ ('death' trong sheet wninja, nổi úp mặt) hoặc 3 dáng thêm (build_wndeath.py):
// wndeath2 chém ngực ngã ngửa, nổi ngửa mặt; wndeath3 đâm bụng chìm thẳng xuống (hết anim thì mờ hẳn); wndeath4 xoay nửa vòng, đổ nghiêng, nổi nghiêng.
// d: thời gian từng khung; blood: khung bắt đầu loang máu; fall: khung thân đập xuống mặt nước (té nước, sóng) [khung, độ mạnh, lệch x theo hướng mặt];
// rip: khung gợn nước nhẹ (chìm dần); sink: chìm mất, không nổi xác.
const WND = {
  wndeath2: { d: [...Array(7).fill(.055), ...Array(5).fill(.06), ...Array(6).fill(.07), ...Array(6).fill(.15)], blood: 3, fall: [9, 0.75, -25] },
  wndeath3: { d: [...Array(8).fill(.06), ...Array(16).fill(.1)], blood: 2, rip: [4, 9, 14, 19], sink: true },
  wndeath4: { d: [...Array(6).fill(.05), ...Array(10).fill(.06), ...Array(8).fill(.12)], blood: 4, fall: [15, 0.7, 30] } };
function wnDeathPick() { const L = Object.keys(WND).filter((k) => S[k]); const i = Math.floor(Math.random() * (L.length + 1)); return i < L.length ? L[i] : null; }
function wnDeathStep(e, D, dt) {
  const n = D.d.length; e.dft += dt;
  while (e.df < n - 1 && e.dft >= D.d[e.df]) { e.dft -= D.d[e.df]; e.df++; }
  if (D.fall && e.df >= D.fall[0] && !e.dev.fall) { e.dev.fall = 1; splash(e.x + e.face * D.fall[2], D.fall[1]); waveBit(e.x, 0.6, 0, 'radial'); }
  if (D.rip) for (const f of D.rip) if (e.df >= f && !e.dev[f]) { e.dev[f] = 1; waveBit(e.x, 0.35, 0, 'radial'); waterDisturb(e.x, 0.25, 0.8); }
  if (D.sink) { e.vx *= Math.exp(-3 * dt); wnMove(e, dt); e.deadT += dt; if (e.df >= n - 1 && !e.fade) e.fade = 0.001; }
}
// anim chuyển tiếp ninja nước (build_wninja_tr.py): nngo bơi đứng -> bơi (W13), nnstop bơi -> bơi đứng (W14), nnturn xoay người tại chỗ (W15).
// Khung đầu / cuối khớp khung 0 của idle / swim -> hết anim thì vào thẳng khung 0 anim sau. Thiếu sheet: đổi ngay như cũ.
const WNT = { fps: { nngo: 30, nnstop: 28, nnturn: 28 }, go: 60, faceD: 30 };
function wnTrStart(e, sh) {
  e.tr = { sh, f: 0, v0: e.vx };
  if (!S[sh]) wnTrEnd(e);
}
function wnTrEnd(e) {
  const sh = e.tr.sh; e.tr = null;
  if (sh === 'nnturn') { e.face = -e.face; e.mode = 'idle'; } else e.mode = sh === 'nngo' ? 'swim' : 'idle';
  e.anim = ''; setAnim(e, e.mode);
}
function wnTrStep(e, dt, spd) {
  const t = e.tr, n = S[t.sh].anims.a.count; t.f += dt * WNT.fps[t.sh]; const u = Math.min(1, t.f / n);
  if (t.sh === 'nngo') e.vx = e.face * spd * u * u * (3 - 2 * u);   // đạp nước tăng tốc dần
  else if (t.sh === 'nnstop') e.vx = t.v0 * (1 - u) * (1 - u);    // còn trôi tới một đoạn rồi dừng
  else e.vx *= Math.exp(-4 * dt);
  if (t.f >= n) wnTrEnd(e);
}
function wnTrCut(e) {   // bị cắt ngang (trúng đòn, chém, chết, nhảy lên bè): xoay quá nửa thì coi như đã quay
  if (!e.tr) return; if (e.tr.sh === 'nnturn' && S.nnturn && e.tr.f >= S.nnturn.anims.a.count / 2) e.face = -e.face;
  e.tr = null; e.mode = 'idle';
}
// ===== CÁ SẤU (bè cá sấu giữa sông) =====
// Bè cá sấu (sprites: river.rafts nm 'crocraft', build_croc.py): cá sấu bị trói nằm trên bè. Nam tới gần -> dây chân đứt, rọ mõm rơi, cá sấu gầm (krfree)
// -> nhảy khỏi bè lao xuống nước (krleap) về phía Nam -> bơi (krswim) tới đớp (krbite); bị chém: giật mình (krhurt); chết: lật bụng nổi xác (krdeath), máu loang, trôi theo sóng.
// Chỉ ở dưới nước, không chui qua bè (thân dài KR.half mỗi bên). Nam đứng trên bè: cá sấu rình ở mép bè gần Nam, đớp lên mép bè (trúng nếu Nam đứng sát mép).
// Mọi sheet cá sấu quay mặt sang TRÁI (krturn: từ trái xoay sang phải), cùng điểm neo (giữa thân, đáy bụng khi nằm thẳng; sheet vẽ lại krswim / krtread / krturn: đỉnh lưng cao hơn neo 143px như krswim cũ). (Có 3 ninja: cởi trói theo lượt ninja, xem CN.)
const KR = { hp: 10, speed: 165, dmg: 2, reach: [60, 380], cd: [0.9, 1.8], trig: 700, half: 262, edgeHit: 175, fade: 0.22, turn: 0.7, depth: 66, deadDepth: 52,
  fps: { krtied: 10, krfree: 13, krleap: 20, krswim: 13, krbite: 20, krbite2: 22, krbite3: 20, krdive: 22, krsmash: 18, krgo: 18, krstop: 18, krhurt: 22, krdeath: 12, krtread: 12, krturn: 20, krram: 20, krxe: 14, krngam: 13, krcang: 14, krcand: 14, krnuot: 14 }, lungeV: 230,
  chase: 250, far: 420, diveSub: 150, diveV: 170, hideSub: 80,   // đuổi: Nam xa > far -> bơi nhanh (Nam bơi 165); bè chắn đường -> lặn sâu diveSub chui qua rồi nổi lên
  tread: [45, 75], pickT: 0.35,   // |vx| < 45 -> bơi đứng (krtread, chân quạt giữ mình), > 75 -> bơi (krswim, quẫy đuôi); giữa: giữ sheet đang dùng; đổi sheet cách nhau >= pickT s
  back: 85, backMax: 320, turnCost: 280,   // chỗ cần tới ở sau lưng, gần hơn backMax: lùi (chân quạt ngược, tối đa back px/s), xa hơn mới quay đầu (krturn); chọn phía đớp: quay đầu tính như thêm turnCost px
  // khung có động tác đẩy nước (đếm theo sheet): bơi -> đuôi quẫy lên / quét xuống; bơi đứng -> chân trước / chân sau quạt; xoay người -> xem krStrokeFx
  swimFx: [5, 11, 17, 23], treadFx: { front: [3, 15], hind: [9, 21] },
  // Nam đứng trên bè gỗ thường, cá sấu rình quanh đó cộng dồn smash giây -> lặn xuống ngay dưới giữa bè, rình smashHold giây (bong bóng) rồi ngoi thẳng lên
  // cắn nát bè (krsmash + raftbreak cùng nhịp). Khung bè vỡ smashBreak: bè mất (Nam rơi xuống sông), Nam đang đứng trên bè mất smashDmg máu.
  ram: [2.6, 1.8], ramN: 3, ramHit: 10, ramPush: 170, ramKb: 430, ramEdge: 70,   // húc bè (lần đầu Nam lên bè): rình [0] s (lần sau [1]) rồi húc, tối đa ramN lần; khung chạm; bè trôi; Nam lùi; gần mép bè bấy nhiêu px thì ngã xuống sông
  smash: 3, smashHold: 0.7, smashBreak: 9, smashDmg: 3,   // cắn vỡ bè: rình [smash] s, nằm dưới bè [smashHold] s, bè vỡ ở khung smashBreak; cắn xong đổ người nổi lên mặt nước, khung cuối = bơi đứng
  };
let CROC = null;
// 3 kiểu đớp (chọn ngẫu nhiên theo p): rise: khung chồm lên (nước kéo theo đầu), lunge: lao tới, hit: khung ngoạm (trúng thì mất dmg máu),
const KB = { krbite: { p: 0.5, rise: [6], lunge: [[6, 11]], hit: [[11, 12]], dmg: 2 },
  krbite2: { p: 0.35, rise: [7, 16], lunge: [[7, 10], [16, 19]], hit: [[10, 11], [19, 20]], dmg: 1 },   // đớp nhanh 2 phát, mỗi phát nhẹ
  krbite3: { p: 0.15, rise: [7], lunge: [[7, 12]], hit: [[12, 13]], dmg: 4, lungeK: 1.3 } };   // vồ cực mạnh (bỏ đoạn lăn tử thần): hiếm, đau
function krBitePick() { const ks = Object.keys(KB).filter((k) => S[k]); let r = Math.random() * ks.reduce((s, k) => s + KB[k].p, 0);
  for (const k of ks) { r -= KB[k].p; if (r <= 0) return k; } return ks[0] || 'krbite'; }
const krIn = (c, sp, pad = 0) => sp.some(([a, b]) => c >= a && c < b + pad);
let DEBRIS = [];   // bè gỗ bị cá sấu cắn nát: mảnh vỡ (sheet raftbreak) chạy tiếp tới khung cuối rồi nổi dập dềnh, tan dần
const KRAFT = () => RV && RV.rafts.find((r) => r.croc);
const krN = (e) => S[e.sheet].anims.a.count;
function krSet(e, st, sh, fade = KR.fade) {   // đổi trạng thái + sheet, hoà hình cũ mờ dần (không giật)
  if (sh !== e.sheet || fade) e.gh = { sheet: e.sheet, f: Math.floor(e.cf), face: krFace(e), y: krY(e), x: e.x, t: fade, T: fade };
  if (e.sheet === 'krturn' && sh !== 'krturn' && e.turnTo) { e.face = e.cf >= krN(e) / 2 ? e.turnTo : e.tface; e.turnTo = 0; }   // bị cắt ngang lúc đang xoay: quay theo phía đã xoay quá nửa
  e.state = st; e.sheet = sh; e.cf = 0; e.done = false; e.hitDone = false; if (sh !== 'krstop') e.turnQ = 0;   // xoay người chờ sau anim dừng: bị cắt ngang thì bỏ
}
const krFace = (e) => (e.sheet === 'krturn' ? e.tface : e.face);   // sheet xoay người vẽ từ trái -> phải: hướng lúc bắt đầu xoay (ngược lại thì lật)
function krPick(e) {   // sheet khi bơi: bơi đứng lúc gần như đứng yên trên mặt nước, còn lại bơi (lặn sâu luôn bơi)
  if (!S.krtread || e.dive || (e.sub || 0) > 40) return 'krswim';
  if (e.vx * e.face < -10) return 'krtread';   // lùi: chân quạt ngược (không quẫy đuôi bơi giật lùi)
  const v = Math.abs(e.vx); return e.sheet === 'krtread' ? (v > KR.tread[1] ? 'krswim' : 'krtread') : e.sheet === 'krswim' ? (v < KR.tread[0] ? 'krtread' : 'krswim') : v < (KR.tread[0] + KR.tread[1]) / 2 ? 'krtread' : 'krswim';
}
function krStep(e, dt, loop) { e.cf += dt * KR.fps[e.sheet]; const n = krN(e); if (e.cf >= n) { if (loop) e.cf %= n; else { e.cf = n - 1; e.done = true; } } }
const krWL = () => GROUND + RV.waterTop + 10;   // mép trên lớp nước phủ (drawWaterLip)
function krY(e) {   // y điểm neo khi vẽ
  const r = KRAFT();
  if (e.sheet === 'krsmash') return krWL() + Math.sin(clock * 1.5 + (e.ph || 0)) * 2;   // thân dọc: neo = mặt nước
  if (e.onR && r) return GROUND + rDrop(r) + bobOf(r) + (r.tilt || 0) * (e.x - r.x - r.w / 2) + (e.ly || 0);
  const ey = e.state === 'eat' && KE[e.sheet] ? (e.edy || 0) * (1 - smooth01(e.cf / KE[e.sheet].bite)) : 0;   // ăn xác: khớp độ cao xác trong sheet với xác thật, hết dần tới lúc ngoạm
  return ey + krWL() + (e.state === 'dead' ? KR.depth + (KR.deadDepth - KR.depth) * clamp((e.cf - 11) / 6, 0, 1) : KR.depth) + (e.sub || 0) + Math.sin(clock * 1.5 + (e.ph || 0)) * 2;
}
function crocOk(x) {   // thân cá sấu nằm gọn trong nước, không đè lên bè nào
  return crocWater(x) && !RV.rafts.some((r) => x + KR.half > r.x - 10 && x - KR.half < r.x + r.w + 10);
}
function crocWater(x) { return !!RV && x - KR.half >= RV.pierEnd + 30 && x + KR.half <= RV.bank.solid - 30; }   // trong lòng sông (bỏ qua bè: lặn sâu thì chui được)
function crocTick() {   // tạo cá sấu trên bè khi camera tới gần (giữ nguyên trạng thái nếu đã có)
  const r = KRAFT(); if (!r || !S.krswim || scene !== 'world') return;
  if (!CROC) { if (Math.abs(r.x - camX) > 3200) return;
    CROC = { croc: true, tab: 'croc', sheet: 'krtied', type: 'croc', T: { name: 'Cá sấu', speed: KR.speed }, x: r.x + r.w / 2, z: 0, base: rDrop(r), vz: 0, vx: 0, face: -1, cf: 0, anim: 'a', frame: 0, ft: 0,
      hp: KR.hp, maxhp: KR.hp, flash: 0, state: 'tied', scale: 1, deadT: 0, onR: true, ph: rand(0, 6), cd: 1 }; if (S.cnAkeo) cnInit(r); }
  if (!enemies.includes(CROC) && !(CROC.fade > 0)) enemies.push(CROC);
}
function crocVuln(e) { return ((e.state === 'swim' || e.state === 'bite' || e.state === 'hurt' || e.state === 'ram' || e.state === 'eat') && (e.sub || 0) < KR.hideSub) || (e.state === 'smash' && e.smP === 'up' && e.cf >= 9); }   // ngoi lên cắn bè: đầu trên mặt nước thì chém được   // lặn sâu dưới bè: chém không tới
function crocHit(e, dmg, dir, heavy) {
  if (!crocVuln(e)) return false;
  e.hp -= dmg; e.flash = 1;
  const hx = clamp(P.x + P.face * 110, e.x - KR.half + 40, e.x + KR.half - 40), hy = krWL() - 30;
  burst(hx, hy, dir, heavy ? 16 : 11, heavy); bleed(hx, hy, dir, heavy); sfx('hit'); hitstop = heavy ? 0.11 : 0.07; shake = Math.max(shake, heavy ? 13 : 8);
  P.combo++; P.comboT = 1.8; waveBit(hx, 0.55, dir);
  if (e.hp <= 0) {
    krSet(e, 'dead', 'krdeath', 0.12); e.vx = dir * 60; e.deadT = 0; sfx('death'); sfx('heavy');
    const pts = 1500 * (1 + Math.floor(P.combo / 5)); score += pts; text(e.x, hy - 90, '+' + pts, '#ffe6a8', 26);
    if (enemies.filter((o) => o.state !== 'dead').length === 0) { slow = 0.25; slowT = 0.8; }
    return true;
  }
  if ((e.state === 'bite' && KB[e.sheet] && krIn(e.cf, KB[e.sheet].lunge, 3)) || e.state === 'smash' || e.state === 'ram' || e.state === 'eat') return true;   // đang lao lên đớp: trúng vẫn mất máu nhưng không khựng
  krSet(e, 'hurt', 'krhurt', 0.1); e.vx = dir * 70; e.cd = Math.max(e.cd, 0.5);
  return true;
}
function krWater(e, dt) {   // sóng theo chuyển động: bơi -> sóng mũi trước mõm + đuôi sóng sau đuôi; đứng yên -> không sóng
  if (!S.fxwwake) return;
  const deep = clamp(((e.sub || 0) - 20) / (KR.diveSub - 20), 0, 1), u = clamp(Math.abs(e.vx) / KR.speed, 0, 1) * (1 - 0.65 * deep), mf = Math.sign(e.vx) || e.face;   // lặn sâu: chỉ còn gợn nước theo đường bơi
  waveEmit(e, 'wBow', u * 0.55, dt, () => [e.x + mf * (KR.half + rand(-10, 25)), mf, 'bow']);
  waveEmit(e, 'wWake', u * 0.4, dt, () => [e.x - mf * (KR.half + rand(-40, 20)), 0]);
  waveEmit(e, 'wSide', u * 0.25, dt, () => [e.x + rand(-KR.half, KR.half) * 0.7, Math.random() < 0.5 ? -1 : 1]);
  if ((e.sub || 0) < 40) foamLight(e, e.x, KR.half * FOAMB.croc, dt, 1 - u);   // nổi gần như im: lác đác bọt nhẹ dọc thân (lặn sâu: không)
}
// sóng theo từng khung động tác khi bơi (gọi sau krStep, p = khung trước đó): lặn sâu -> nhỏ dần, mất hẳn
function krStrokeFx(e, p) {
  const c = e.cf, ev = (k) => (p < k && c >= k) || (c < p && (p < k || c >= k)), deep = 1 - clamp(((e.sub || 0) - 20) / 60, 0, 1);   // (c < p: vòng lặp quay về đầu)
  if (deep <= 0) return;
  const f = e.face, tl = e.x - f * (KR.half - 40);
  if (e.sheet === 'krswim') {   // đuôi quẫy: sóng chạy ra sau đuôi, mạnh theo tốc độ bơi (đứng yên -> không có)
    const u = clamp(Math.abs(e.vx) / KR.speed, 0, 1.4); if (u < 0.15) return;
    for (const k of KR.swimFx) if (ev(k)) { waveBit(tl, (0.18 + 0.3 * u) * deep, -f); if (u > 0.6) waveBit(tl + f * 40, 0.2 * u * deep, 0, 'radial'); }
  } else if (e.sheet === 'krtread') {   // chân quạt giữ mình tại chỗ: gợn nhỏ loang quanh chân
    for (const k of KR.treadFx.front) if (ev(k)) waveBit(e.x + f * 85 + rand(-15, 15), 0.26 * deep, 0, 'radial');
    for (const k of KR.treadFx.hind) if (ev(k)) { waveBit(e.x - f * 95 + rand(-15, 15), 0.24 * deep, 0, 'radial'); waveBit(tl, 0.14 * deep, -f); }
  } else if (e.sheet === 'krturn') {   // xoay người (k9b, tf: hướng lúc đầu, to: hướng mới): chân trước quạt, đầu vòng về phía người xem, thân cong chữ U, đầu vươn ra phía mới, đuôi quét theo
    const tf = e.tface, to = e.turnTo || -tf;
    if (ev(3)) waveBit(e.x + tf * (KR.half - 90), 0.35 * deep, -tf);   // chân trước quạt, đầu bắt đầu vòng
    if (ev(5)) waveBit(e.x - tf * (KR.half - 60), 0.3 * deep, tf);   // đuôi quét ngược lại
    if (ev(10)) { waveBit(e.x, 0.4 * deep, 0, 'radial'); waveBit(e.x + tf * 70, 0.28 * deep, 0, 'radial'); }   // thân cong chữ U giữa lượt xoay
    if (ev(14)) waveBit(e.x + to * (KR.half - 110), 0.4 * deep, to);   // đầu vòng ra phía mới
    if (ev(18)) waveBit(e.x - to * (KR.half - 60), 0.38 * deep, -to);   // đuôi quét theo ra sau
    if (ev(21)) waveBit(e.x, 0.25 * deep, 0, 'radial');   // duỗi thẳng, lắng lại
  }
}
// nước theo từng động tác cá sấu (thư viện sóng ghép + sheet té nước của Nam, cỡ theo lực): ngóc đầu khỏi nước -> nước kéo lên (fxwjump);
// đầu / đuôi / thân đập xuống -> nước té (fxwfall); đẩy nước ngang -> sóng chạy (waveBit push); nhấn tại chỗ -> vòng loang (radial)
// ----- cá sấu ăn xác ninja nước (build_croc_eat.py): krxe đớp lắc xé nuốt; krngam rình dưới nước trồi lên đớp, đổ ập, ngậm xác chìm.
// Xác vẽ sẵn trong sheet (meta corpse: giữa x, đáy y, rộng so với neo, cá sấu quay trái): cá sấu dừng đúng chỗ xác trong sheet trùng xác thật,
// xác thật mờ đi nhanh. Đầu xác trong sheet hướng về cá sấu -> ưu tiên tới từ phía đầu xác. Khung (theo sheet): bite = khung ngoạm.
const smooth01 = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const KE = { see: 650, namGo: 600, namBack: 450, near: 45,   // namGo: Nam cách xa hơn mới bỏ Nam đi ăn xác; đang tới xác mà Nam lại gần hơn namBack -> quay lại cắn Nam
  wait: 4, give: 12, hide: 0.25,   // near: tới gần chỗ ăn trong khoảng này là ăn (trượt nốt cho khớp); wait: lâu chưa tới đúng chỗ -> ăn luôn nếu đã gần (< 150); give: quá lâu -> tạm bỏ xác
  krxe: { bite: 6, ev: { 6: [0.6, 'clamp'], 9: [0.8, 'shake'], 11: [0.9, 'shake'], 13: [0.8, 'shake'], 15: [1, 'gulp'], 18: [0.5, 'gulp'], 21: [0.3, 'calm'] } },
  krngam: { bite: 8, ev: { 3: [0, 'sink'], 7: [0.9, 'surge'], 8: [0.7, 'clamp'], 12: [1.3, 'slam'], 15: [0.7, 'shake'], 18: [0.6, 'shake'], 21: [1, 'under'], 25: [0.3, 'rise'] } },
  // cắn chết ninja nước còn sống (K17 cắn ngang, K18 trồi từ dưới cắn, K19 nuốt)
  krcang: { bite: 6, ev: { 3: [0, 'lunge'], 6: [0.8, 'clamp'], 8: [0.8, 'shake'], 10: [0.9, 'shake'], 13: [0.8, 'shake'], 16: [1, 'under'], 19: [0.4, 'sink'], 24: [0.3, 'rise'] } },
  krcand: { bite: 8, ev: { 2: [0, 'sink'], 8: [0.9, 'surge'], 9: [0.8, 'clamp'], 11: [0.9, 'shake'], 13: [0.8, 'shake'], 15: [0.7, 'shake'], 18: [0.9, 'under'], 24: [0.3, 'rise'] } },
  krnuot: { bite: 7, ev: { 4: [0, 'lunge'], 7: [0.8, 'clamp'], 9: [0.9, 'shake'], 11: [0.8, 'shake'], 14: [0.9, 'gulp'], 17: [0.6, 'gulp'], 22: [0.3, 'calm'] } } };
const KEL = ['krcang', 'krcand', 'krnuot'], KED = ['krxe', 'krngam'];
KE.preyKeep = 120;
function krPrey(e) {   // ninja nước sống gần nhất trong tầm nhìn
  if (!KEL.some((n) => S[n])) return null; let best = null, bd = KE.see;
  for (const o of enemies) if (wnPrey(o) && !(o.noEat > clock)) { const d = Math.abs(o.x - e.x); if (d < bd) { bd = d; best = o; } }
  return best;
}   // KEL: cắn ninja sống; KED: ăn xác
const wnPrey = (o) => o.wn && !o.onRaft && !o.rf && !o.latched && !o.eaten && !o.fade && (o.state === 'idle' || o.state === 'hurt' || o.state === 'attack');   // ninja nước đang bơi dưới sông
function wnCorpseDone(o) { const D = wnD(o.dsh); return o.dsh ? D && !D.sink && o.df >= D.d.length - 1 : o.done && o.anim === 'death'; }
function krCorpse(e) {
  const dOk = KED.some((n) => S[n]), lOk = KEL.some((n) => S[n]); if (!dOk && !lOk) return null; let best = null, bd = KE.see;   // xác nổi hoặc ninja nước còn sống, gần nhất
  for (const o of enemies) if (!(o.noEat > clock) && ((dOk && o.wn && o.state === 'dead' && !o.onRaft && !o.falling && !o.eaten && !o.fade && wnCorpseDone(o)) || (lOk && wnPrey(o)))) { const d = Math.abs(o.x - e.x); if (d < bd) { bd = d; best = o; } }
  return best;
}
function wnCorpseBox(o) {   // xác thật đang vẽ: [giữa x, đáy y, hướng đầu]
  const sh = o.dsh || 'wninja', m = S[sh], an = o.dsh ? 'a' : 'death', f = o.dsh ? o.df : o.frame, idx = m.anims[an].frames[Math.min(f, m.anims[an].count - 1)];
  const r = m.fr[String(idx)], cx = r[4] - m.anchor[0] + r[2] / 2, by = r[5] - m.anchor[1] + r[3];
  return [o.x + o.face * cx, GROUND + bobAt(o.x) - hz(o) + by, o.dsh === 'wndeath2' ? -o.face : o.face];   // dáng cũ / nghiêng: đầu về phía mặt; ngửa: ngược lại
}
function wnLiveBox(o) {   // ninja sống đang vẽ: [x, y đỉnh đầu]
  let m = S[o.sheet], A = m && m.anims[o.anim]; if (!A) { m = S.wninja; A = m.anims.idle; }
  const r = m.fr[String(A.frames[Math.min(o.frame | 0, A.count - 1)])];
  return [o.x, GROUND + bobAt(o.x) - hz(o) + r[5] - m.anchor[1]];
}
function krEatSpot(e, o) {
  const live = o.state !== 'dead', L0 = live ? KEL : KED;
  if (!e.ish || !L0.includes(e.ish)) { const L = L0.filter((n) => S[n]); e.ish = L[Math.floor(Math.random() * L.length)]; }   // chọn ngẫu nhiên 1 cách ăn / cắn
  const sh = e.ish;
  if (live) {   // ninja sống: trong sheet ninja quay mặt về cá sấu -> ưu tiên phía ninja đang nhìn
    const at = (f) => o.x + f * S[sh].ninja[0], cost = (f) => Math.abs(at(f) - e.x) + (f !== e.face ? KR.turnCost : 0) + (o.face !== -f ? 120 : 0);
    const F = [1, -1].filter((f) => crocOk(at(f))); if (!F.length) return null;
    const f = F.length > 1 && cost(F[1]) < cost(F[0]) ? F[1] : F[0];
    return { tx: at(f), f, sh, live };
  }
  const [cx, , hd] = wnCorpseBox(o), c = S[sh].corpse, at = (f) => cx + f * c[0];   // vẽ với mặt f: x thế giới = e.x - f * corpse.x
  // chọn phía đứng ăn: gần nhất, ít phải quay đầu nhất (không bơi vòng qua xác); khớp hướng đầu xác trong sheet chỉ là ưu tiên nhẹ
  const cost = (f) => Math.abs(at(f) - e.x) + (f !== e.face ? KR.turnCost : 0) + (f !== -hd ? 120 : 0);
  const F = [1, -1].filter((f) => crocOk(at(f))); if (!F.length) return null;   // xác sát bè / bờ, cá sấu không chen vào được: bỏ qua
  const f = F.length > 1 && cost(F[1]) < cost(F[0]) ? F[1] : F[0];
  return { tx: at(f), f, sh };
}
function krEatStart(e, o, t) {
  if (t.live) {   // cắn chết ninja sống: ninja thật đứng khựng, mờ nhanh, ninja trong sheet thay chỗ (đỉnh đầu trùng nhau)
    const sh = t.sh, [nx, top] = wnLiveBox(o); e.etx = t.tx; krSet(e, 'eat', sh, 0.15); e.vx = 0; e.ec = o; e.ecx = nx; e.ish = null;
    e.edy = 0; e.edy = top - (krY(e) + S[sh].ninja[1]);
    if (o.tr) wnTrCut(o); o.face = -t.f; o.state = 'dead'; o.hp = 0; o.eaten = true; o.eatT = 0; o.vx = 0; o.deadT = 0;
    return;
  }
  const sh = t.sh, [cx, by] = wnCorpseBox(o); e.etx = t.tx; krSet(e, 'eat', sh, 0.15); e.vx = 0; e.ec = o; e.ecx = cx; e.ish = null;   // e.etx: trượt nốt tới chỗ ăn (krEat), không giật
  e.edy = 0; e.edy = by - (krY(e) + S[sh].corpse[1]);   // độ cao xác trong sheet -> trùng xác thật lúc đầu
  o.eaten = true; o.eatT = 0; o.vx = 0;
}
// mảnh máu fx_bw*: cỡ lớn nhất so với chiều dài xác ninja (~210px), thời gian sống (giây). Không phóng to hơn ảnh gốc.
const BWP = { len: 210, S1: [0.25, 4, 6], S2: [0.33, 4, 6], M1: [0.67, 6, 8], M2: [1, 6, 8], L1: [1.5, 8, 11], L2: [2, 8, 11], R1: [1, 4.5, 6], R2: [0.67, 4, 5.5] };
function bwPiece(nm, x, y, k) {   // k: hệ số cỡ ngẫu nhiên (<= 1)
  const m = S[nm], P = BWP[nm.slice(4)], sc = Math.min(1, P[0] * BWP.len / m.bw) * k;
  parts.push({ k: 'fx', nm, x, y, vx: 0, vy: 0, l: 0, m: rand(P[1], P[2]), sc, fl: Math.random() < 0.5 ? 1 : -1, still: 1, a: 0.7 });
}
function bloodBurst(x, I, up) {   // máu loang trên sông: nhiều mảnh to nhỏ chồng lên nhau thành vũng (up: máu cuộn lên từ dưới nước)
  if (I <= 0) return; const y = GROUND - wnZ() + 18;
  const Sm = ['fxbwS1', 'fxbwS2'].filter((n) => S[n]), Md = ['fxbwM1', 'fxbwM2'].filter((n) => S[n]), Lg = ['fxbwL1', 'fxbwL2'].filter((n) => S[n]), Rs = ['fxbwR1', 'fxbwR2'].filter((n) => S[n]);
  const pick = (L) => L[Math.floor(Math.random() * L.length)];
  if (Sm.length || Md.length || Lg.length) {
    const n = Math.round(2 + I * 4);
    for (let k = 0; k < n; k++) {   // nhiều mảnh nhỏ, ít mảnh vừa, mảnh to chỉ khi mạnh
      const r = Math.random(), L = r < I * 0.25 && Lg.length ? Lg : r < 0.25 + I * 0.3 && Md.length ? Md : Sm.length ? Sm : Md;
      bwPiece(pick(L), x + rand(-1, 1) * (30 + I * 80), y, rand(0.75, 1));
    }
    if (up && Rs.length) for (let k = 0, c = I > 0.8 ? 2 : 1; k < c; k++) bwPiece(pick(Rs), x + rand(-1, 1) * 40, y, rand(0.8, 1));
    return;
  }
  const n = Math.round(2 + I * 4);   // chưa có sheet mảnh: dùng fxbloodwater thu nhỏ
  for (let k = 0; k < n; k++) {
    const big = Math.random() < I * 0.35, dx = rand(-1, 1) * (40 + I * 90);
    if (S.fxbloodwater) parts.push({ k: 'fx', nm: 'fxbloodwater', x: x + dx, y, vx: 0, vy: 0, l: rand(0, 0.15) * BWT.life, m: BWT.life * rand(0.35, 0.6), sc: (big ? rand(0.8, 1.3) : rand(0.3, 0.6)) * (0.6 + I * 0.4), fl: Math.random() < 0.5 ? 1 : -1, still: 1, a: 0.6 });
  }
}
function krEat(e, dt) {
  const K = KE[e.sheet], p = e.cf; krStep(e, dt);
  if (e.etx != null) { e.x += (e.etx - e.x) * Math.min(1, dt * 12); if (Math.abs(e.etx - e.x) < 0.5) { e.x = e.etx; e.etx = null; } }
  const o = e.ec; if (o) { o.eatT += dt; if (o.eatT > KE.hide + 0.05 && !o.fade) { o.fade = 1.01; e.ec = null; } }   // xác thật: mờ nhanh rồi bỏ (xác trong sheet thay chỗ)
  const x = e.ecx, sn = e.x + e.face * KR.half;
  for (const k in K.ev) if (p < +k && e.cf >= +k) { const [I, t] = K.ev[k];
    if (t === 'clamp') { krSplash(x, false, 0.55, e.face); waveBit(x, 0.6, e.face); sfx('hit'); bloodBurst(x, I); }
    else if (t === 'shake') { krSplash(x + rand(-30, 30), true, 0.45, Math.random() < 0.5 ? 1 : -1); waveBit(x, 0.6, -e.face); waterDisturb(x, 0.45, 1); bloodBurst(x, I); shake = Math.max(shake, 3); }
    else if (t === 'gulp') { waveBit(x, 0.45, 0, 'radial'); bloodBurst(x, I, true); }
    else if (t === 'calm') { waveBit(e.x, 0.35, 0, 'radial'); bloodBurst(x, I); }
    else if (t === 'sink') { waveBit(e.x, 0.4, 0, 'radial'); waterDisturb(e.x, 0.3, 1); }
    else if (t === 'surge') { krSplash(x, true, 0.9, e.face); waterForce(x, 0.5); waveBit(x, 0.8, 0, 'radial'); sfx('swoosh'); }
    else if (t === 'slam') { krSplash(x, false, 1.2, e.face); krSplash(e.x, false, 0.8, -e.face); waterForce(x, 0.8); waterDisturb(x, 0.8, 1.6); waveBit(x - 80, 0.9, -1); waveBit(x + 80, 0.9, 1); shake = Math.max(shake, 8); sfx('heavy'); bloodBurst(x, I); }
    else if (t === 'under') { waveBit(x, 0.6, 0, 'radial'); waterDisturb(x, 0.5, 1.4); bloodBurst(x, I, true); }
    else if (t === 'lunge') { krSplash(sn, false, 0.6, e.face); waveBit(sn, 0.6, e.face); sfx('swoosh'); }
    else if (t === 'rise') { for (const q of [-0.6, 0, 0.6]) waveBit(e.x + q * KR.half, 0.45, 0, 'radial'); bloodBurst(x, I); } }
  if (e.done) { krSet(e, 'swim', 'krtread', 0); e.gh = null; e.pickT = KR.pickT; e.cd = rand(KR.cd[0], KR.cd[1]); e.tt = 0.5; }
  krWater(e, dt);
}
function krSplash(x, up, s, fl) {
  const nm = mainVar(up ? 'fxwjump' : 'fxwfall'); if (!nm) { waveBit(x, s, fl); return; }
  parts.push({ k: 'fx', nm, x, y: GROUND + RV.waterTop + 8, vx: 0, vy: 0, l: 0, m: S[nm].count / 24, sc: s * mainK(nm), still: 1, fl: fl || (Math.random() < 0.5 ? 1 : -1) });
}
function updCroc(e, dt) {
  dt0 = dt; e.flash = Math.max(0, e.flash - dt * 5);
  if (e.gh) { e.gh.t -= dt; if (e.gh.vy) e.gh.y += e.gh.vy * dt; if (e.gh.t <= 0) e.gh = null; }
  const r = KRAFT(); if (!r) return;
  if (e.onR) { e.base = rDrop(r); e.z = 0; e.wet = false; } else { e.base = 0; e.z = wnZ(); e.wet = true; }
  const fc = Math.floor(e.cf);
  if (e.state === 'tied') {   // trói trên bè: trôi theo bè
    if (CNJ && r.x > CN.tow0) { const dx = -Math.min(CN.tow * dt, r.x - CN.tow0); r.x += dx; r.x0 = (r.x0 ?? r.x) + dx; }   // 3 ninja kéo bè sang trái
    e.x = r.x + r.w / 2; krStep(e, dt, true);
    if (P.state !== 'dead' && Math.abs(P.x - e.x) < KR.trig) { e.face = P.x < e.x ? -1 : 1; sfx('gong');
      if (CNJ) { cnStart(); e.state = 'wfree'; } else krSet(e, 'free', 'krfree', 0.35);
      const mid = (P.x + e.x) / 2; lock = { min: mid - W / 2, max: mid + W / 2, croc: true }; }   // khoá camera giữa Nam và bè cho thấy trọn cảnh cởi trói + nhảy xuống
    return;
  }
  if (e.state === 'wfree') {   // ninja đang vươn tới dây: vẫn giãy trong dây trói, bắt đầu cởi đúng lúc dây chân trước sắp đứt
    e.x = r.x + r.w / 2; krStep(e, dt, true);
    const A = CNJ.find((n) => n.id === 'A'); if (A.st === 'cut' && A.cf >= CN.P.A.ev - 4 * CN.fps.cut / KR.fps.krfree) krSet(e, 'free', 'krfree', 0.35);
    return;
  }
  if (e.state === 'free') {   // đứt dây chân trước / sau, rọ mõm bị giật ra, gầm
    e.x = r.x + r.w / 2; const p = e.cf;
    const gate = CNJ ? (!cnEv('A') ? 3.99 : !cnEv('C') ? 8.99 : !cnEv('B') ? 12.99 : 99) : 99;   // chờ ninja cắt / giật xong mới tới khung dây đứt / rọ rời
    if (CNJ && cnEv('B') && e.cf < 15 && e.cf >= 12) e.cf = 15;   // rọ mõm nằm trong tay B: bỏ khung rọ rơi của cá sấu
    krStep(e, dt); if (e.cf > gate) { e.cf = gate; e.done = false; }
    for (const k of [4, 9, 13]) if (!CNJ && p < k && e.cf >= k) sfx('swoosh');
    if (p < 18 && e.cf >= 18) { sfx('heavy'); shake = Math.max(shake, 9); }
    if (e.done && !cnGone()) return;   // đợi ninja lặn hết mới nhảy
    if (e.done) { krSet(e, 'leap', 'krleap', 0.12); e.lx0 = e.x; e.lx1 = e.face < 0 ? r.x - KR.half - 40 : r.x + r.w + KR.half + 40; }
    return;
  }
  if (e.state === 'leap') {   // bật khỏi bè (khung 4-9), lao chúi đầu xuống nước (10-16), chìm hẳn (17+)
    const p = e.cf; krStep(e, dt);
    const t = clamp((e.cf - 3) / 12, 0, 1), s = t * t * (3 - 2 * t);
    e.x = e.lx0 + (e.lx1 - e.lx0) * s;
    if (p < 5 && e.cf >= 5) { r.vy = (r.vy || 0) - 140; r.vxr = (r.vxr || 0) - e.face * 110; r.vt = (r.vt || 0) - e.face * 0.6; raftBurst(r, 0.9, -e.face); sfx('jump'); }   // đạp bè bật lên: bè nảy, trôi ngược, lắc
    const dk = GROUND + rDrop(r) + bobOf(r), wy = krWL() + KR.depth + 60;
    const v = clamp((e.cf - 8) / 9, 0, 1); e.ly = (wy - dk) * v * v;   // rơi dần từ mặt bè xuống dưới nước
    if (!e.splashed && e.cf >= 12) { e.splashed = true; const sx = e.x + e.face * (KR.half - 60);
      splash(sx, 1.9); waterForce(sx, 1.3); waterDisturb(sx, 0.9, 1.8); waveBit(sx, 1, 0, 'radial'); waveBit(sx - 80, 0.9, -1); waveBit(sx + 80, 0.9, 1); shake = Math.max(shake, 12); e.sx = sx; }
    if (e.splashed && p < 15 && e.cf >= 15) { waveBit(e.sx, 0.7, 0, 'radial'); waveBit(e.sx - e.face * 70, 0.6, -e.face); }   // thân trượt theo xuống: nước sủi quanh chỗ lặn
    if (e.splashed && p < 20 && e.cf >= 20) waveBit(e.sx, 0.45, 0, 'radial');   // đuôi lọt xuống sau cùng
    if (e.done) { if (lock && lock.croc) lock = null; e.onR = false; e.ly = 0; e.x = e.lx1; e.sub = 70; e.surf = true; krSet(e, 'swim', krPick(e), 0); e.gh = null; e.cd = 0.8; }
    return;
  }
  if (e.sub && !e.dive) e.sub = Math.max(0, e.sub - dt * 90);   // nổi dần lên sau cú lặn
  if (e.surf && e.sub < 25) { e.surf = false; for (const k of [-0.6, 0, 0.6]) waveBit(e.x + k * KR.half, 0.5, 0, 'radial'); waterDisturb(e.x, 0.4, 1.2); }   // lưng nhô lên mặt nước: nước loang dọc thân
  const sn = e.x + e.face * KR.half, tl = e.x - e.face * KR.half, ev = (k) => fc0 < k && e.cf >= k, fc0 = e.cf;
  if (e.state === 'dead') {   // xác nổi: trôi theo lực sóng, nặng nề
    if (!e.done) krStep(e, dt);
    if (ev(2)) { krSplash(sn - e.face * 50, true, 0.6, e.face); waveBit(sn, 0.6, e.face); }   // ngóc đầu há mõm khỏi nước
    if (ev(5)) waveBit(tl, 0.6, -e.face);   // đuôi cong vụt lên
    if (ev(8)) { krSplash(e.x, false, 1.05); krSplash(tl - e.face * 30, false, 0.7, -e.face); waveBit(e.x - KR.half * 0.5, 0.85, -1); waveBit(e.x + KR.half * 0.5, 0.85, 1);   // lật ngửa đập cả thân xuống nước
      waterDisturb(e.x, 0.8, 1.6); waterForce(e.x, 0.8); shake = Math.max(shake, 7); }
    if (fc <= 12 && Math.random() < dt * 3) waveBit(e.x + rand(-KR.half, KR.half) * 0.8, 0.55 * (1 - fc / 13), Math.random() < 0.5 ? -1 : 1);   // giãy chết: nước sủi
    if (!e.bw && S.fxbloodwater && fc >= 4) { e.bw = true;
      parts.push({ k: 'fx', nm: 'fxbloodwater', x: e.x, y: GROUND - wnZ() + 18, vx: 0, vy: 0, l: 0, m: BWT.life, sc: 1.9, fl: Math.random() < 0.5 ? 1 : -1, still: 1, a: 0.65, fol: e }); }
    e.deadT += dt; e.vx *= Math.exp(-CORPSE_W.drag * 1.3 * dt); if (Math.abs(e.vx) < 1) e.vx = 0;
    const nx = e.x + e.vx * dt; if (crocOk(nx)) e.x = nx; else e.vx = 0;
    foamLight(e, e.x, KR.half * FOAMB.croc, dt, 1);   // xác nổi: lác đác bọt nhẹ (lúc giãy thì sóng giãy để lại bọt)
    return;
  }
  if (e.state === 'hurt') { krStep(e, dt); e.vx *= Math.pow(0.05, dt); const nx = e.x + e.vx * dt; if (crocOk(nx)) e.x = nx; else e.vx = 0;
    if (ev(2)) { krSplash(sn - e.face * 40, true, 0.45, e.face); waveBit(sn, 0.5, e.face); waveBit(e.x + e.face * KR.half * 0.4, 0.45, 0, 'radial'); }   // giật mình ngóc đầu, chân trước văng ra quạt nước (k6b khung 3-6)
    if (ev(7)) { waveBit(tl, 0.55, -e.face); krSplash(tl, true, 0.4, -e.face); }   // quất đuôi vụt lên (khung 8-9)
    if (ev(11)) { krSplash(tl - e.face * 20, false, 0.6, -e.face); krSplash(sn - e.face * 40, false, 0.5, e.face); waveBit(sn, 0.5, 0, 'radial'); waterDisturb(e.x, 0.4, 1); }   // đầu, đuôi đập xuống nước (khung 12)
    if (e.done) { krSet(e, 'swim', 'krswim', 0.12); e.pickT = KR.pickT + 0.2; } return; }   // khung cuối = dáng bơi: về bơi trước, rồi mới phanh (krstop) sang bơi đứng
  if (e.state === 'smash') { krSmash(e, dt); return; }
  if (e.state === 'ram') { krRam(e, dt); return; }
  if (e.state === 'eat') { krEat(e, dt); return; }
  if (e.state === 'bite') {
    const B = KB[e.sheet], p = e.cf; krStep(e, dt); const ev = (k) => p < k && e.cf >= k;
    const ln = B.lunge.findIndex(([a, b]) => e.cf >= a && e.cf < b);
    if (ln >= 0 && e.hi !== ln) { e.hi = ln; e.hitDone = false; }   // mỗi cú đớp (krbite2: 2 cú) trúng riêng
    e.vx = ln >= 0 ? e.face * KR.lungeV * (B.lungeK || 1) : e.vx * Math.pow(0.02, dt);
    const nx = e.x + e.vx * dt; if (crocOk(nx)) e.x = nx; else e.vx = 0;
    const sn = e.x + e.face * KR.half, s3 = B.lungeK || 1;   // mõm
    for (const k of B.rise) if (ev(k)) { krSplash(sn - e.face * 70, true, 0.6 * s3, e.face); waveBit(sn, 0.7 * s3, e.face); waterForce(sn, 0.3 * s3); }   // chồm lên khỏi mặt nước: nước kéo theo đầu
    for (const k of B.rise) if (ev(k + 1)) sfx('swoosh');
    for (const [h] of B.hit) if (ev(h)) { waveBit(sn, 0.85 * s3, e.face); krSplash(sn - e.face * 50, false, 0.75 * s3, e.face); waterDisturb(sn, 0.55 * s3, 1.1); shake = Math.max(shake, 5 * s3 * s3);   // ngoạm, đầu đập xuống nước
      const rf = raftAt(sn + e.face * 30) || RV.rafts.find((q) => Math.abs((e.face > 0 ? q.x : q.x + q.w) - sn) < 90);
      if (rf) { rf.vy = (rf.vy || 0) + 70 * s3; rf.vt = (rf.vt || 0) + e.face * 0.5 * s3; raftBurst(rf, 0.6 * s3, e.face); } }   // đớp vào mép bè: bè chao
    if (!e.hitDone && krIn(e.cf, B.hit, 0.99) && P.state !== 'dead') {
      const d = (P.x - e.x) * e.face, onEdge = !P.wet && raftAt(P.x) && Math.abs(P.x - sn) < KR.edgeHit;
      if ((P.wet && d > KR.reach[0] && d < KR.reach[1] + KR.half - 200) || onEdge) { e.hitDone = true; damagePlayer(B.dmg, { x: sn, face: -e.face }); } }
    for (const [, h] of B.hit) if (ev(h + 1)) waveBit(e.x, 0.45, 0, 'radial');   // thân hạ xuống lại
    if (e.done) { krSet(e, 'swim', 'krswim', 0.12); e.pickT = KR.pickT + 0.2; e.cd = rand(KR.cd[0], KR.cd[1]); e.hi = -1; }
    krWater(e, dt); return;
  }
  // bơi: tới chỗ đớp được Nam (Nam dưới nước: mõm sát Nam; Nam trên bè: rình mép bè gần Nam)
  e.cd -= dt; e.tt = (e.tt || 0) - dt;
  let tx = e.x, want = e.face, canBite = false, smashR = null, ramR = null;
  if (P.state !== 'dead') {
    const rf = !P.wet && raftAt(P.x);
    const onR = rf && !rf.croc && P.z <= 0 && (P.base || 0) > 0;   // lượt lên bè: đếm khi Nam đứng lên bè sau khi đã xuống nước / lên bờ (nhảy bè này sang bè kia không tính)
    if (e.offR == null) e.offR = true;
    if (onR && e.offR) { e.visit = (e.visit || 0) + 1; e.offR = false; } else if (P.wet || (!rf && P.z <= 0)) e.offR = true;
    if (P.wet && !P.dip) {   // chọn phía đớp: bên trái Nam (quay phải) hoặc bên phải (quay trái), phía nào bơi tới được và gần hơn
      const A = P.x - (KR.half + 90), B = P.x + (KR.half + 90), oA = crocOk(A), oB = crocOk(B);
      const cA = Math.abs(A - e.x) + (e.face !== 1 ? KR.turnCost : 0), cB = Math.abs(B - e.x) + (e.face !== -1 ? KR.turnCost : 0);   // phía nào ít phải quay đầu hơn
      const pB = oA && oB ? cB < cA : oB || (!oA && cB < cA);
      tx = pB ? B : A; want = pB ? -1 : 1;
      const d = (P.x - e.x) * e.face; canBite = d > KR.half - 60 && d < KR.half + 150;
    } else if (rf) {   // rình mép bè phía cá sấu đang ở
      const left = e.x < rf.x; want = left ? 1 : -1; tx = left ? rf.x - KR.half - 14 : rf.x + rf.w + KR.half + 14;
      const ramMode = (e.visit || 0) <= 1 && (e.rams || 0) < KR.ramN;   // lượt lên bè đầu: húc bè (tối đa ramN lần); lượt 2 trở đi (hoặc đã húc đủ): cắn nát bè
      if (!rf.croc && ramMode) { e.lurk = (e.lurk || 0) + dt; if (e.lurk > KR.ram[e.rams ? 1 : 0] && e.cd <= 0 && !e.turnTo && !e.dive && want === e.face && Math.abs(tx - e.x) < 40 && e.sheet !== 'krgo' && e.sheet !== 'krstop') ramR = rf; }
      else if (!rf.croc && S.krsmash && S.raftbreak && Math.abs(rf.x + rf.w / 2 - e.x) < 1200) { e.lurk = (e.lurk || 0) + dt; if (e.lurk > KR.smash && e.cd <= 0 && !e.turnTo && !e.dive) smashR = rf; }
      canBite = Math.abs(P.x - (left ? rf.x : rf.x + rf.w)) < KR.edgeHit && Math.abs(tx - e.x) < 40;
    } else { want = P.x >= e.x ? 1 : -1; tx = clamp(P.x, RV.pierEnd + KR.half + 60, RV.bank.solid - KR.half - 60); }
  }
  const dN = Math.abs(P.x - e.x), namFar = P.state === 'dead' || dN > (e.eatGo ? KE.namBack : KE.namGo);   // ưu tiên cắn Nam; Nam ở xa mới đi ăn xác
  const lp = krPrey(e), lpd = lp ? Math.abs(lp.x - e.x) : 1e9;   // ninja nước sống: ngang hàng với Nam, ai gần hơn cắn trước (đang đuổi ninja thì Nam phải gần hơn hẳn KE.preyKeep mới đổi)
  const ec = lp && (namFar || lpd < dN + (e.eatC === lp ? KE.preyKeep : 0)) ? lp : namFar ? krCorpse(e) : null; e.eatGo = !!ec;
  const et = ec && krEatSpot(e, ec); if (ec && !et) ec.noEat = clock + 2;
  if (et) { const t = et; tx = t.tx; want = t.f; canBite = false; smashR = ramR = null;   // gặp xác ninja nổi: bơi tới ăn
    if (e.eatC !== ec) { e.eatC = ec; e.eatW = 0; } e.eatW = (e.eatW || 0) + dt; const d = Math.abs(tx - e.x), calm = !e.turnTo && !e.turnQ && !e.dive && want === e.face && e.sheet !== 'krturn';
    if (calm && ((d < KE.near && (e.sheet === 'krtread' || Math.abs(e.vx) < 70)) || (e.eatW > KE.wait && d < 150))) { e.eatW = 0; krEatStart(e, ec, t); return; }
    if (e.eatW > KE.give) { ec.noEat = clock + 4; e.eatW = 0; } }   // mãi không tới được chỗ ăn: tạm bỏ xác này
  else e.eatW = 0;
  if (Math.abs(tx - e.x) > (Math.sign(tx - e.x) === e.face ? 140 : KR.backMax)) want = Math.sign(tx - e.x);   // đang bơi xa: quay đầu theo hướng bơi (gần thì lùi)
  if (P.wet || !raftAt(P.x)) e.lurk = Math.max(0, (e.lurk || 0) - dt * 0.5);
  if (ramR) { e.lurk = 0; e.rr = ramR; e.rmT = 0; e.rx0 = e.x; e.vx = 0; krSet(e, 'ram', S.krram ? 'krram' : 'krtread', 0.15); return; }
  if (smashR) { e.lurk = 0; e.sr = smashR; e.smP = 'down'; e.smT = 0; krSet(e, 'smash', S.krdive ? 'krdive' : 'krswim', 0.15); waveBit(e.x, 0.5, 0, 'radial'); return; }   // lặn xuống, bơi tới dưới giữa bè
  if (e.dive) { want = e.dive; canBite = false; }   // đang lặn chui qua bè: giữ hướng tới khi ra khỏi bè
  const busy = e.sheet === 'krgo' || e.sheet === 'krstop' || e.turnQ;   // đang chuyển tiếp bơi <-> bơi đứng: xoay sau
  if (want !== e.face && e.tt <= 0 && !e.turnTo && !busy && S.krturn) {   // quay đầu: anim xoay người (bắt đầu, kết thúc ở dáng bơi đứng; sóng theo khung, krStrokeFx)
    if (e.sheet === 'krswim' && S.krstop) { krSet(e, 'swim', 'krstop', 0); e.gh = null; e.turnQ = want; }   // đang bơi: phanh lại (krstop) rồi mới xoay
    else { const fr = e.sheet; krSet(e, 'swim', 'krturn', fr === 'krtread' ? 0 : 0.15); if (fr === 'krtread') e.gh = null; e.tface = e.face; e.turnTo = want; e.tt = KR.turn; } }   // quay đầu: anim xoay người (sóng theo khung, krStrokeFx)
  else if (want !== e.face && e.tt <= 0 && !e.turnTo && !busy) { e.gh = { sheet: e.sheet, f: Math.floor(e.cf), face: e.face, y: krY(e), x: e.x, t: 0.3, T: 0.3 }; e.face = want; e.tt = KR.turn;   // quay đầu: hoà hình cũ; đầu, đuôi quét ngang đẩy nước 2 phía
    waveBit(e.x + e.face * KR.half * 0.6, 0.5, e.face); waveBit(e.x - e.face * KR.half * 0.6, 0.5, -e.face); waveBit(e.x, 0.35, 0, 'radial'); }
  if (canBite && e.cd <= 0 && want === e.face && !e.turnTo) { krSet(e, 'bite', krBitePick(), 0.12); e.hi = -1; e.vx *= 0.3; parts.push({ k: 'warn', x: e.x + e.face * KR.half, y: krWL() - 70, l: 0, m: 0.35 }); return; }
  const gap = tx - e.x, go = (e.turnTo || e.turnQ) && !e.dive ? 0 : e.dive || (Math.abs(gap) > (et ? 6 : 25) ? Math.sign(gap) : 0);   // đang xoay người: chậm lại, xoay gần như tại chỗ
  const far = P.state !== 'dead' && Math.abs(P.x - e.x) > KR.far, sp = e.dive ? (e.sub > 110 ? KR.chase : 40) : go && go !== e.face ? KR.back : far ? KR.chase : KR.speed;   // Nam ở xa: đuổi nhanh hơn Nam bơi; lùi: chậm
  e.vx += (go * sp - e.vx) * Math.min(1, dt * (far || e.dive ? 3 : 2.2));
  const nx = e.x + e.vx * dt;
  if (crocOk(nx) || (e.dive && e.sub > 110 && crocWater(nx))) e.x = nx;
  else if (!e.dive && go && crocWater(nx) && P.state !== 'dead') { e.dive = go; waveBit(e.x + go * KR.half * 0.6, 0.55, 0, 'radial'); waterDisturb(e.x, 0.35, 1); if (S.krdive && !e.turnTo) krSet(e, 'swim', 'krdive', 0.15); }   // bè chắn đường: lặn xuống chui qua
  else { e.vx = 0; if (e.dive && !crocWater(nx)) e.dive = -e.dive; }
  if (e.dive) {
    e.sub = Math.min(KR.diveSub, (e.sub || 0) + dt * KR.diveV);
    if (crocOk(e.x) && e.sub >= KR.diveSub - 1) { e.dive = 0; e.surf = true; }   // qua khỏi bè: nổi lên (sóng loang dọc thân khi lưng nhô lên)
  }
  const p0 = e.cf;
  if (e.sheet === 'krdive') { krStep(e, dt); if (e.done || !e.dive) { krSet(e, 'swim', 'krswim', 0.25); e.pickT = KR.pickT; } }   // lặn: chúi đầu xuống (một lượt) rồi bơi dưới nước
  else if (e.sheet === 'krgo' || e.sheet === 'krstop') {   // chuyển tiếp: chạy hết một lượt rồi sang sheet đích (khung 0 trùng khung cuối)
    const go = e.sheet === 'krgo', sn = e.x + e.face * KR.half, tl = e.x - e.face * KR.half, ev = (k) => p0 < k && e.cf >= k; krStep(e, dt);
    if (go && ev(3)) { waveBit(sn - e.face * 90, 0.45, -e.face); waveBit(e.x, 0.3, 0, 'radial'); }   // quạt chân trước lấy đà
    if (go && ev(13)) { waveBit(tl, 0.55, -e.face); waveBit(tl + e.face * 60, 0.4, 0, 'radial'); }   // quẫy đuôi phát đầu
    if (!go && ev(7)) { waveBit(sn - e.face * 80, 0.5, e.face); waveBit(sn - e.face * 80, 0.35, 0, 'radial'); }   // chân trước dang ra phanh nước
    if (!go && ev(12)) waveBit(tl, 0.35, 0, 'radial');   // hông chìm, đuôi chúc xuống
    if (e.done) { const q = !go && !e.dive ? e.turnQ : 0; krSet(e, 'swim', q ? 'krturn' : go ? 'krswim' : 'krtread', 0); e.gh = null; e.pickT = KR.pickT;
      if (q) { e.tface = e.face; e.turnTo = q; e.tt = KR.turn; } } }
  else if (e.turnTo) { krStep(e, dt); krStrokeFx(e, p0); if (e.done) { const ps = krPick(e); krSet(e, 'swim', ps === 'krswim' && S.krgo ? 'krgo' : 'krtread', 0); e.gh = null; e.tt = 0.9; e.pickT = KR.pickT; } }   // khung cuối xoay = dáng bơi đứng: đi tiếp nhanh thì lấy đà (krgo)
  else {
    e.pickT = (e.pickT || 0) - dt; const ps = krPick(e);
    if (ps !== e.sheet && e.pickT <= 0) {   // bơi <-> bơi đứng: qua anim chuyển tiếp (krgo / krstop, khung đầu cuối khớp 2 sheet), không có thì hoà hình
      const tr = e.sheet === 'krtread' && ps === 'krswim' ? 'krgo' : e.sheet === 'krswim' && ps === 'krtread' ? 'krstop' : null;
      if (tr && S[tr]) { krSet(e, 'swim', tr, 0); e.gh = null; } else krSet(e, 'swim', ps, 0.3);
      e.pickT = KR.pickT; }
    else { krStep(e, e.sheet === 'krswim' ? dt * (0.45 + 0.75 * clamp(Math.abs(e.vx) / KR.speed, 0, 1.4)) : dt * (1 + 0.6 * clamp(Math.abs(e.vx) / KR.back, 0, 1)), true); krStrokeFx(e, p0); }   // bơi chậm: quẫy đuôi chậm lại
  }
  krWater(e, dt);
}
function krSmash(e, dt) {
  const r = e.sr, cx = r.x + r.w / 2;
  if (e.smP === 'down') {   // lặn sâu, bơi tới ngay dưới giữa bè
    if (e.sheet === 'krdive' && !e.done) krStep(e, dt);
    e.sub = Math.min(KR.diveSub, (e.sub || 0) + dt * KR.diveV);
    const gap = cx - e.x; e.vx += (Math.sign(gap) * KR.chase - e.vx) * Math.min(1, dt * 3);
    const mv = e.vx * dt; e.x += Math.abs(mv) > Math.abs(gap) ? gap : mv;
    if ((e.sub || 0) < 60) krWater(e, dt);
    if (e.sub >= KR.diveSub - 1 && Math.abs(cx - e.x) < 4) {
      e.vx = 0; e.smT += dt;
      if (Math.random() < dt * 7) waveBit(cx + rand(-r.w * 0.35, r.w * 0.35), 0.22, 0, 'radial');   // rình dưới bè: nước sủi nhẹ
      if (e.smT > KR.smashHold) { e.x = cx; e.face = P.x < cx ? -1 : 1; krSet(e, 'smash', 'krsmash', 0); e.gh = null; e.smP = 'up'; e.sub = 0; r.brk = e; }
    }
    return;
  }
  const p = e.cf; krStep(e, dt); e.x = cx; const ev = (k) => p < k && e.cf >= k, hx = cx + e.face * KR.half * 0.75;
  if (ev(4)) { waveBit(cx, 0.45, 0, 'radial'); waterDisturb(cx, 0.35, 1); r.vy = (r.vy || 0) - 40; }   // lao lên: nước dưới bè dâng
  if (ev(7)) { waveBit(cx - r.w * 0.4, 0.6, -1); waveBit(cx + r.w * 0.4, 0.6, 1); sfx('swoosh'); }   // bè bị húc phồng lên giữa
  if (ev(KR.smashBreak)) {   // bè vỡ tung: mất bè (ai đứng trên bè rơi xuống sông)
    const on = !P.wet && raftAt(P.x) === r && P.state !== 'dead';
    const i = RV.rafts.indexOf(r); if (i >= 0) RV.rafts.splice(i, 1);
    r.brk = null; DEBRIS.push({ x: cx, y: GROUND + rDrop(r), wl: RV.waterTop + 10 - rDrop(r), f: e.cf, t: 0, ph: (r.x0 ?? r.x) * 0.0013 });   // wl: mặt nước so với mặt sàn bè
    splash(cx, 2); waterForce(cx, 1.4); waterDisturb(cx, 1, 2); waveBit(cx, 1, 0, 'radial'); waveBit(cx - r.w * 0.5, 1, -1); waveBit(cx + r.w * 0.5, 1, 1);
    krSplash(cx - 60, true, 1, -1); krSplash(cx + 60, true, 1, 1); shake = Math.max(shake, 16); sfx('hit');
    if (on) damagePlayer(KR.smashDmg, { x: cx, face: P.x < cx ? 1 : -1 });
  }
  if (ev(11)) { waveBit(cx, 0.7, 0, 'radial'); shake = Math.max(shake, 9); }   // ngoạm sập hàm
  if (e.cf >= 13 && e.cf < 19 && Math.random() < dt * 8) waveBit(cx + rand(-80, 80), 0.6, Math.random() < 0.5 ? -1 : 1);   // lắc đầu giãy: nước toé quanh cổ
  if (ev(20)) { krSplash(cx - e.face * 190, false, 0.55, -e.face); waveBit(cx - e.face * 190, 0.5, 0, 'radial'); sfx('swoosh'); }   // hất khúc gỗ ra sau, rơi xuống nước
  if (ev(22)) { waveBit(cx, 0.5, 0, 'radial'); waveBit(cx - e.face * 80, 0.45, -e.face); }   // đổ người: thân nghiêng dần, đuôi quét
  if (ev(24)) { krSplash(hx, true, 1, e.face); krSplash(cx, true, 0.8, -e.face); waterForce(cx, 0.8, 0.2); waterDisturb(cx, 0.9, 1.6); waveBit(hx, 0.9, e.face); waveBit(cx, 0.8, 0, 'radial'); shake = Math.max(shake, 10); sfx('heavy'); }   // đập bụng xuống nước
  if (ev(26)) { waveBit(cx, 0.45, 0, 'radial'); waveBit(hx, 0.35, e.face); }   // nảy nhẹ rồi nổi
  if (e.done) { krSet(e, 'swim', 'krtread', 0); e.gh = null; e.sub = 0; e.pickT = KR.pickT; e.tt = 0.5; e.cd = rand(KR.cd[0], KR.cd[1]) + 0.6; e.sr = null; }   // khung cuối = dáng bơi đứng (build_smash khớp sẵn): nối thẳng
}
// ---- húc bè: cá sấu ở mép bè, lấy đà rồi húc đầu vào cạnh bè -> bè bị đẩy trôi, nghiêng; Nam mất thăng bằng lùi lại, gần mép thì ngã xuống sông
// có sheet krram: chạm ở khung KR.ramHit, hết anim về bơi đứng. Chưa có: tạm lùi lấy đà rồi lao tới (sheet bơi đứng)
function krRam(e, dt) {
  const r = e.rr, p0 = e.cf; e.rmT += dt;
  if (!r || RV.rafts.indexOf(r) < 0) { krSet(e, 'swim', 'krtread', 0.2); e.rr = null; return; }
  let hit;
  if (S.krram) { krStep(e, dt); hit = p0 < KR.ramHit && e.cf >= KR.ramHit; const sn = e.x + e.face * KR.half, tl = e.x - e.face * KR.half, ev = (k) => p0 < k && e.cf >= k;
    if (ev(2)) waveBit(sn, 0.3, 0, 'radial');   // lùi lấy đà, chìm thấp xuống
    if (ev(7)) { waveBit(tl, 0.6, -e.face); waveBit(tl + e.face * 60, 0.4, 0, 'radial'); sfx('swoosh'); }   // quẫy đuôi lao tới
    if (e.cf >= 11 && e.cf < 16 && Math.random() < dt * 9) waveBit(sn + rand(-30, 30), 0.45, e.face);   // dí đầu đẩy bè: nước sủi quanh cổ
    if (ev(17)) waveBit(sn - e.face * 60, 0.4, 0, 'radial'); }   // buông ra, lùi lại
  else { krStep(e, dt, true); const t = e.rmT; e.x = e.rx0 + e.face * (t < 0.45 ? -70 * Math.sin(t / 0.45 * Math.PI / 2) : t < 0.6 ? -70 + 90 * (t - 0.45) / 0.15 : 20 - 20 * Math.min(1, (t - 0.6) / 0.5)); hit = e.rmT - dt < 0.6 && e.rmT >= 0.6; e.done = e.rmT > 1.2; }
  if (hit) ramHit(e, r);
  krWater(e, dt);
  if (e.done) { e.x = S.krram ? e.x : e.rx0; krSet(e, 'swim', 'krtread', 0); e.gh = null; e.rr = null; e.cd = rand(KR.cd[0], KR.cd[1]); e.pickT = KR.pickT; }
}
const PRH = { fps: 20, off: 12, vz: 330, vx: 240 };   // sheet prhit (stagger / raftfall): ngã khỏi bè: chới với tại mép tới khung off rồi bật ngửa ra khỏi bè
function ramHit(e, r) {
  const d = e.face, sn = e.x + d * KR.half;
  e.rams = (e.rams || 0) + 1;
  r.vxr = (r.vxr || 0) + d * KR.ramPush; r.vy = (r.vy || 0) - 160; r.vt = (r.vt || 0) + d * 1.1; raftBurst(r, 1, -d);   // bè bị húc: trôi ra xa, mép phía cá sấu bị nâng lên
  waveBit(sn, 0.8, d); waveBit(sn, 0.6, 0, 'radial'); waterDisturb(sn, 0.6, 1.2); krSplash(sn, true, 0.8, -d); shake = Math.max(shake, 12); sfx('heavy'); sfx('hit');
  if (P.state === 'dead' || P.wet || raftAt(P.x) !== r || hz(P) > 30 || P.state === 'roll') return;
  const edge = d > 0 ? r.x + r.w - 55 : r.x + 55, room = (edge - P.x) * d;   // khoảng còn lại tới mép bè phía bị đẩy
  P.face = -d; P.vz = 0; P.combo = 0; P.buf = false;
  P.hF = 0; setAnim(P, 'hurt');   // hình tạm nếu thiếu sheet prhit
  if (room < KR.ramEdge) { P.state = 'rfall'; P.rfD = d; P.rfGo = !S.prhit; if (P.rfGo) { P.vz = 380; P.vx = d * Math.max(260, (room + 60) / (2 * P.vz / G)); } else P.vx = d * Math.max(0, room - 12) / (PRH.off / PRH.fps); }   // sát mép: chới với lùi tới mép rồi ngã ngửa xuống sông
  else { P.state = 'stagger'; P.stT = 0; P.vx = d * Math.min(KR.ramKb, (room - 15) * 3.9); }   // mất thăng bằng: lùi lại mấy bước
}
// mảnh bè vỡ trôi trên sông như lá (updLeaves) nhưng gỗ nặng hơn: ì hơn (lực cản nhỏ), bị đẩy yếu hơn, xoay chậm, dập dềnh chậm
// hết anim bè vỡ: hoà sang các mảnh rời (raftbits, build_debris.py: 16 mảnh, bày theo ảnh mẫu r3_demo); mảnh to (cặp khúc gỗ buộc dây) nặng hơn dăm / dây nhỏ
const BIT = { float: 0.15, under: 0.35, front: 10, fade: 0.45, drag: [0.3, 0.9], push: [0.3, 0.75], flow: 0.5, spin: 0.0015, y0: -16, y1: 34, spread: [3, 12] };   // spread: mảnh dạt ra nhẹ lúc vừa tách; cá sấu đập bụng ngay sau đó chỉ đẩy nhẹ (giữ cách bày như ảnh mẫu)
let BITS = [];
function updDebris(dt) {
  const m = S.raftbreak, n = m ? m.anims.a.count : 1, RB = S.raftbits;
  for (const d of DEBRIS) {
    d.f = Math.min(n - 1, d.f + dt * KR.fps.krsmash);
    if (d.f >= n - 1 && !d.split && RB && IMG.raftbits) { d.split = true;   // tách ra mảnh rời (hoà dần), loang vòng nước quanh từng mảnh
      for (const [sx, sy, w, h, ox, oy, rot, wt] of RB.items) {
        const b = { sx, sy, w: w / RB.st, h: h / RB.st, sw: w, sh: h, x: d.x + ox, y: d.y + d.wl, dy: oy, r: rot, vr: 0, wt, ph: rand(0, 6), a: 0,
          vx: (Math.sign(ox) || 1) * rand(BIT.spread[0], BIT.spread[1]) * (1.4 - wt), vy: rand(-4, 4) };
        BITS.push(b); parts.push({ k: 'ripple', x: b.x, y: b.y + b.dy + 3, l: 0, m: 1.3, r: 14 + b.w * 0.25 });
      }
      BITS.sort((p, q) => p.dy - q.dy); }   // mảnh xa (dy nhỏ) vẽ trước
    if (d.split) d.t = (d.t || 0) + dt;
  }
  DEBRIS = DEBRIS.filter((d) => !(d.split && d.t > BIT.fade) && !(d.f >= n - 1 && !RB));
  if (!BITS.length || !RV) return;
  const x0 = RV.pierEnd + 40, x1 = RV.bank.solid - 40;
  const sw = [P, ...enemies].filter((e) => e.wet && hz(e) < 40); if (CROC && CROC.state !== 'dead' && !CROC.onR && (CROC.sub || 0) < 60) sw.push(CROC);
  for (const b of BITS) {
    b.a = Math.min(1, b.a + dt / BIT.fade);
    const kd = 1 - Math.exp(-(BIT.drag[1] - (BIT.drag[1] - BIT.drag[0]) * b.wt) * dt), pk = BIT.push[1] - (BIT.push[1] - BIT.push[0]) * b.wt;   // nặng: ì hơn, bị đẩy yếu hơn
    let wx = 0, wy = 0;
    for (const e of sw) {   // người / cá sấu bơi qua: nước quanh mình chảy dạt ra, mảnh gỗ bám theo dòng nước đó qua lực cản (như lá)
      const Rr = (e === CROC ? 330 : 190) + b.w * 0.4, dx = b.x - e.x, dyy = b.dy * 0.9, d = Math.hypot(dx, dyy); if (d > Rr) continue;
      const u = 1 - d / Rr, s = u * u * (3 - 2 * u), nx = d ? dx / d : 1, ny = d ? dyy / d : 0, sp = Math.min(1, Math.abs(e.vx) / 120);
      wx += (nx * (25 + 50 * sp) + e.vx * 0.3) * s * BIT.flow * pk / 0.5; wy += ny * (10 + 18 * sp) * s * BIT.flow * pk / 0.5;
    }
    b.vx += (wx - b.vx) * kd; b.vy += (wy - b.vy) * kd; b.vr += (clamp(wx * BIT.spin * (1.5 - b.wt), -0.15, 0.15) - b.vr) * kd;
    b.x += b.vx * dt; b.dy += b.vy * dt; b.r = clamp(b.r + b.vr * dt, -0.6, 0.6);
    if (b.dy < BIT.y0) { b.dy = BIT.y0; b.vy = 0; } if (b.dy > BIT.y1) { b.dy = BIT.y1; b.vy = 0; }
    if (b.x < x0) { b.x = x0; b.vx = 0; } if (b.x > x1) { b.x = x1; b.vx = 0; }
    if (Math.abs(b.vx) > 28 && Math.random() < dt * (0.6 + b.wt)) parts.push({ k: 'ripple', x: b.x, y: b.y + b.dy + 4, l: 0, m: 1.1, r: 10 + b.w * 0.15 });
  }
}
function drawBits(front) {   // mảnh gỗ trôi: như lá, mảnh phía sau đường bơi vẽ trước người, phía trước vẽ sau lớp nước phủ (không bị che)
  const im = IMG.raftbits; if (!im || !BITS.length) return;   // mỗi mảnh: phần nổi rõ, phần chìm dưới mặt nước của nó mờ đi; dập dềnh chậm (mảnh to chậm hơn), xoay trên mặt nước (ép dẹt như lá)
  for (const b of BITS) {
    if ((b.dy > BIT.front) !== front) continue;   // chỉ mảnh hẳn phía trước người bơi mới vẽ đè lên người / cá sấu
    const sx = b.x - camX; if (sx < -300 || sx > W + 300) continue;
    const dxw = 1.5 * Math.sin(b.x * 0.013 - clock * 1.6 + b.ph), bob = Math.sin(clock * (1.6 - 0.6 * b.wt) + b.ph) * (2.6 - b.wt), wy = b.y + b.dy + bob;
    for (const under of [false, true]) {
      ctx.save(); ctx.beginPath(); ctx.rect(sx - 400, under ? wy : wy - 400, 800, 400); ctx.clip(); ctx.globalAlpha = b.a * (under ? BIT.under : 1);
      ctx.translate(sx + dxw, wy - b.h * BIT.float); ctx.rotate(Math.sin(clock * 0.9 + b.ph) * 0.03 * (1.5 - b.wt)); ctx.scale(1, 0.45); ctx.rotate(b.r); ctx.scale(1, 1 / 0.45);
      ctx.drawImage(im, b.sx, b.sy, b.sw, b.sh, -b.w / 2, -b.h / 2, b.w, b.h); ctx.restore();
    }
  }
}
function pushBits(x, R, k) {   // té nước mạnh: hất mảnh gỗ ra (yếu hơn lá: gỗ nặng)
  for (const b of BITS) { const dx = b.x - x, d = Math.abs(dx); if (d > R) continue; const u = 1 - d / R; b.vx += Math.sign(dx || 1) * k * (BIT.push[1] - (BIT.push[1] - BIT.push[0]) * b.wt) * u * u; b.vy += (Math.random() - 0.5) * k * 0.15 * u; b.vr += (Math.random() - 0.5) * 0.25 * u; }
}
function drawCroc(e) {
  const r = KRAFT(), tilt = e.onR && r ? r.tilt || 0 : 0;
  const one = (sh, f, x, y, face, a, fl) => { if (a <= 0.01) return; ctx.save(); ctx.translate(x - camX, y); ctx.rotate(tilt); drawSprite(sh, 'a', f, 0, 0, -face, 1, fl, a, null); ctx.restore(); };
  if (e.x - camX < -KR.half - 200 || e.x - camX > W + KR.half + 200) return;
  const g = e.gh, va = clamp(1 - ((e.sub || 0) - 75) / 60, 0, 1);   // lặn sâu dưới bè: mờ dần (nước đục che); sau cú nhảy (sub 70) vẫn rõ như cũ
  if (g) one(g.sheet, g.f, g.x, g.y, g.face, g.t / g.T * (g.va ?? va), 0);
  one(e.sheet, Math.floor(e.cf), e.x, krY(e), krFace(e), va, e.flash);
}
// ----- 3 ninja kéo bè cá sấu (sheet cnAkeo/cnAcut/cnAlan ..., build_cninja.py): A dao xăm rồng cắt dây chân TRƯỚC, B sẹo ngực tháo rọ MÕM, C búi tóc cắt dây chân SAU.
// Bơi kéo bè sang trái (dây từ tay nối tới cọc bè: nối dài bằng đoạn dây cắt từ ảnh); Nam tới gần -> quay lại cởi trói theo lượt (cá sấu chờ đúng lúc dây đứt / rọ bị giật),
// rồi lặn cắm đầu mất (khung CN.entry: tay chạm nước). Không phải địch (không đánh trúng).
// Neo sheet = ngực ở mặt nước (như wninja); mọi sheet vẽ đúng hướng gốc (kéo: quay trái; cắt / lặn: quay phải).
const CN = { tow: 28, tow0: 17800, fps: { keo: 12, cut: 12, lan: 12 }, fade: 0.3, sinkT: 0.55, sink: 150, entry: 9,
  // lệch so với mép trái bè: chỗ bơi, cọc buộc dây kéo; khung cắt/giật: lúc dây đứt / rọ bị giật khỏi mõm; bắt đầu cởi sau Nam tới (s)
  P: { B: { dx: -55, post: 80, ev: 9, t0: 1.05 }, A: { dx: 195, post: 360, ev: 14, t0: 0 }, C: { dx: 350, post: 560, ev: 13, t0: 0.45 } } };
let CNJ = null;
function cnInit(r) { CNJ = ['B', 'A', 'C'].map((id) => ({ id, st: 'tow', sh: 'cn' + id + 'keo', cf: rand(0, 24), gh: null, t: 0, sub: 0, a: 1, ph: rand(0, 6), ev: false })); }
const cnX = (n, r) => r.x + CN.P[n.id].dx;
function cnSet(n, st, kind) { n.gh = { sh: n.sh, f: Math.floor(n.cf), t: CN.fade }; n.st = st; n.sh = 'cn' + n.id + kind; n.cf = 0; n.t = 0; }
function cnEv(id) { return CNJ && CNJ.find((n) => n.id === id).ev; }
function updCNinja(dt) {
  const r = KRAFT(); if (!CNJ || !r) return;
  for (const n of CNJ) {
    if (n.gh) { n.gh.t -= dt; if (n.gh.t <= 0) n.gh = null; }
    if (n.st === 'gone') continue;
    const x = cnX(n, r), cnt = S[n.sh].anims.a.count, p = n.cf;
    if (n.st === 'tow' || n.st === 'wait' || n.st === 'cut') { n.x = x; foamLight(n, x, FOAMB.cn, dt, 1); }   // đạp nước giữ người: lác đác bọt nhẹ quanh ngực
    if (n.st === 'tow') { n.cf = (n.cf + dt * CN.fps.keo) % cnt; waveEmit(n, 'wBow', 0.22, dt, () => [x - 45 + rand(-10, 10), -1]); continue; }   // bơi kéo: sóng mũi trước ngực
    if (n.st === 'wait') { n.t += dt; if (n.t >= CN.P[n.id].t0) { n.st = 'cut'; n.cf = 0; } continue; }   // đã quay lại, chờ lượt
    if (n.st === 'cut') { n.cf = Math.min(cnt - 1, n.cf + dt * CN.fps.cut);
      if (p < 5 && n.cf >= 5) waveBit(x, 0.35, 1);   // đạp nước vươn lên với dây
      if (p < CN.P[n.id].ev && n.cf >= CN.P[n.id].ev) { n.ev = true; sfx('swoosh'); waveBit(x + 60, 0.45, 1); }
      if (n.cf >= cnt - 1 - 3) cnSet(n, 'dive', 'lan'); continue; }   // bỏ vài khung đứng nước cuối: lặn luôn
    if (n.st === 'dive') { n.cf = Math.min(cnt - 1, n.cf + dt * CN.fps.lan);
      if (cnt >= 18) {   // sheet lặn cắm đầu trọn vẹn: tay chạm nước -> té nước; chân lọt xuống -> gợn nhỏ
        if (p < CN.entry && n.cf >= CN.entry) { splash(x + 30, 0.7); waveBit(x + 30, 0.6, 0, 'radial'); }
        if (p < CN.entry + 5 && n.cf >= CN.entry + 5) waveBit(x + 20, 0.35, 0, 'radial');
        if (n.cf >= cnt - 1) n.st = 'gone'; continue; }
      if (n.cf >= cnt - 1) { n.st = 'sink'; n.t = 0; splash(x, 0.6); waveBit(x, 0.55, 0, 'radial'); }   // (sheet lặn thiếu khung: dìm bằng code)
      continue; }
    if (n.st === 'sink') { n.t += dt; const u = clamp(n.t / CN.sinkT, 0, 1); n.sub = CN.sink * u * u; n.a = 1 - clamp((u - 0.6) / 0.4, 0, 1); if (u >= 1) n.st = 'gone'; }
  }
}
function cnStart() { if (CNJ) for (const n of CNJ) if (n.st === 'tow') { cnSet(n, 'wait', 'cut'); n.cf = 0; } }   // Nam tới: cả 3 quay lại phía bè
const cnGone = () => !CNJ || CNJ.every((n) => n.st === 'gone' || n.st === 'sink' || (n.st === 'dive' && n.cf >= CN.entry + 5));   // chân đã lọt xuống nước
function cnRope(n, r, f, a) {   // dây kéo nối từ mép ô sheet tới cọc bè: lát đoạn dây cắt từ ảnh dọc đường nối
  const m = S[n.sh], rp = m && m.rope; if (!rp || !IMG.cnrope || a <= 0.01) return;
  const x0 = cnX(n, r) + rp[f][0], y0 = cnY(n) + rp[f][1], px = r.x + CN.P[n.id].post, py = GROUND + rDrop(r) + bobOf(r) + (r.tilt || 0) * (px - r.x - r.w / 2) + 6;
  const L = Math.hypot(px - x0, py - y0); if (px <= x0 + 2) return;
  const tw = S.cnrope.w, th = S.cnrope.h, im = IMG.cnrope;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x0 - camX - 2, y0); ctx.rotate(Math.atan2(py - y0, px - x0));
  for (let s = 0; s < L + 2; s += tw - 1) { const w = Math.min(tw, L + 2 - s); ctx.drawImage(im, 0, 0, im.width * w / tw, im.height, s, -th / 2, w, th); }
  ctx.restore();
}
const cnY = (n) => GROUND - wnZ() + (n.sub || 0) + Math.sin(clock * 2.2 + n.ph) * 2;
function drawCNinjas() {
  const r = KRAFT(); if (!CNJ || !r || r.x - camX > W + 400 || r.x + r.w - camX < -400) return;
  for (const n of CNJ) {
    const x = cnX(n, r) - camX, y = cnY(n), g = n.gh;
    const G = (a) => { cnRope({ id: n.id, sh: g.sh }, r, g.f, a); drawSprite(g.sh, 'a', g.f, x, y, 1, 1, 0, a, null); };
    if (n.st === 'gone') { if (g) G(g.t / CN.fade); continue; }   // lặn mất: hình cuối mờ dần
    const f = Math.floor(n.cf), N = (a) => { if (n.st === 'tow') cnRope(n, r, f, a); drawSprite(n.sh, 'a', f, x, y, 1, 1, 0, a, null); };
    if (g) xfade(G, N, 1 - g.t / CN.fade, n.a); else N(n.a);   // đổi sheet: hoà không nhìn xuyên
  }
}
// ----- ninja nước nhảy lên bè chiến đấu (sheet 'wninja2') -----
// Nam đứng trên bè, ninja đã rình sát mép bè: thỉnh thoảng bật khỏi nước, lộn một vòng, đáp xuống mép bè rồi đánh như ninja thường (chỉ trong mặt bè).
// Trúng nhát chết trên bè: loạng choạng lùi rồi văng khỏi bè, rơi úp xuống sông -> thành xác nổi như khi chết dưới nước.
// Nam xuống nước: ninja trên bè chạy ra mép, nhảy ùm xuống nước, đánh tiếp dưới nước.
const WNR = { max: 2, p: 0.9, land: 70, zIn: -166, rise: [4, 9], fly: [4, 18], out: 430 };   // tối đa 2 con trên bè; zIn: độ cao (so mặt đường) lúc còn ngâm nước, ngực ngang mặt nước
const onRaftN = () => enemies.filter((o) => o.wn && o.onRaft && o.state !== 'dead').length;
function wnTryJump(e, tx) {
  const r = !P.wet && P.state !== 'dead' && raftAt(P.x); if (!r || !S.wninja2 || e.cd > 0 || Math.abs(tx - e.x) > 40 || onRaftN() >= WNR.max || Math.random() >= dt0 * WNR.p) return false;
  const side = e.x < r.x + r.w / 2 ? -1 : 1, x1 = side < 0 ? r.x + 55 + WNR.land - 50 : r.x + r.w - 55 - WNR.land + 50;
  e.onRaft = true; e.state = 'jumpup'; e.tab = e.sheet = 'wninja2'; e.anim = ''; setAnim(e, 'jumpup'); e.jx0 = e.x; e.jr = r; e.jo = x1 - r.x; e.base = 0; e.z = WNR.zIn; e.vx = 0;
  e.face = P.x > x1 ? 1 : -1; e.wet = true; e.hitDone = false; e.swung = false;
  return true;
}
let dt0 = 0.016;
function wnToWater(e, big) {   // về lại dưới nước (nhảy / rơi khỏi bè)
  e.onRaft = false; e.tab = e.sheet = 'wninja'; e.anim = ''; e.tr = null; e.mode = 'idle'; e.base = 0; e.z = wnZ(); e.wet = true; e.vz = 0; e.air = false;
  if (!wnOk(e.x)) { const x = wnNear(e.x, e.x); if (x !== null) e.x = x; }
  if (big) splash(e.x, big); if (e.state !== 'dead') { e.state = 'idle'; setAnim(e, 'idle'); e.cd = rand(0.8, 1.5); }
}
// bị chém trên bè (build_wn_raft.py): wnraftfall văng qua mép bè -> ngã ngửa xuống nước -> trồi lên bơi đứng (khung cuối = wninja idle 0);
// wnraftdie chết: lùi loạng choạng ra mép bè -> ngã xuống nước -> nổi xác (khung trong nước nối tiếp thành xác, như WND).
// meta fall [bắt đầu rơi, chạm nước]: trước fall[0] neo = chân trên mặt bè, sau fall[1] neo = điểm mặt nước trên người, giữa: dời theo smoothstep.
const WNF = { fps: 15, in: 3, gh: 0.12, slide: [60, 430], out: 180, dip: 8, sink: { wnraftfall: 4, wnraftdie: 4 } };   // dip: lúc rơi đáy người chạm mặt nước tối đa bao nhiêu px; sink: số khung sau khi chạm nước để chìm dần xuống độ nổi   // in: khung bắt đầu khi bị đánh văng qua mép; gh: hoà dáng cũ (giây); slide: tốc độ lùi ra mép lúc chết; out: rơi xa mép bè bao nhiêu
const WNDX = { wnraftdie: { d: Array(24).fill(1 / 15), blood: 11 } };   // xác ngã khỏi bè: không để trong WND (wnDeathPick không chọn)
const wnD = (sh) => (sh && (WND[sh] || WNDX[sh])) || null;
const raftNear = (x) => RV.rafts.reduce((a, r) => (!a || Math.abs(r.x + r.w / 2 - x) < Math.abs(a.x + a.w / 2 - x) ? r : a), null);
const wnBot = (sh, k) => { const m = S[sh], r = m.fr ? m.fr[m.anims.a.frames[k]] : null; return r ? r[5] + r[3] - m.anchor[1] : 0; };   // đáy hình khung k so với neo
function wnFallStart(e, sh, f0, dir) {
  const y = GROUND + bobAt(e.x) - hz(e);
  e.rf = { sh, f: f0, r: raftNear(e.x), dir, x0: null, x1: null, gh: { sheet: e.sheet, anim: e.anim, frame: e.frame, face: e.face, at: [e.x, y], t: WNF.gh } };
  e.face = -dir; e.vx = 0;   // cả 2 sheet ngã ngửa ra sau: lưng về phía rơi
}
function wnFall(e, dt) {
  const R = e.rf, r = R.r, n = S[R.sh].anims.a.count, [fa, fb] = S[R.sh].fall;
  const zTop = (k, bob = bobAt(e.x)) => GROUND + bob - (GROUND + RV.waterTop + 10) + wnBot(R.sh, k) - WNF.dip;   // z để đáy hình khung k vừa chạm mặt nước
  e.flash = Math.max(0, e.flash - dt * 5); if (R.gh && (R.gh.t -= dt) <= 0) R.gh = null;
  if (R.x0 === null) {   // chưa rơi: lùi ra mép bè theo hướng bị đánh (văng qua mép rồi thì rơi luôn)
    const xe = R.dir < 0 ? r.x + 55 : r.x + r.w - 55, left = (xe - e.x) * R.dir;
    if (left > 0.5) { const v = clamp(left / Math.max(dt, (fa - R.f) / WNF.fps), WNF.slide[0], WNF.slide[1]); e.x += R.dir * Math.min(left, v * dt); }
    if ((xe - e.x) * R.dir <= 0.5) { R.x0 = e.x; const x = wnNear(e.x + R.dir * WNF.out, e.x + R.dir * 600); R.x1 = x === null ? e.x + R.dir * WNF.out : x;
      R.fc = fb; for (let k = fa; k < fb; k++) if (-rDrop(r) + (wnZ() + rDrop(r)) * smooth01((k - fa) / (fb - fa)) < zTop(k, 0)) { R.fc = k; break; } }   // khung chạm nước (đoán trước): bay ngang tới chỗ rơi xong đúng lúc đó
  }
  if (R.x0 !== null || R.f < fa) R.f = Math.min(n - 1, R.f + dt * WNF.fps);   // chưa tới mép: giữ khung trước lúc rơi
  if (R.x0 === null) R.f = Math.min(R.f, fa);
  const f = Math.floor(R.f), u = smooth01((f - fa) / (fb - fa));
  if (R.x0 !== null) e.x = R.x0 + (R.x1 - R.x0) * smooth01((f - fa) / Math.max(1, R.fc - fa));
  // neo: mặt bè -> điểm mặt nước trên người. Chưa chạm nước: cả người ở trên mặt nước (không để lớp nước che mất chân).
  // Chạm nước = lúc đáy người tới mặt nước (hoặc tới khung fb): té nước, rồi chìm dần trong WNF.sink khung xuống độ nổi (không đứng trên mặt nước)
  const z0 = -rDrop(r) + (wnZ() + rDrop(r)) * u, zt = zTop(f);
  if (R.wf == null && f >= fa && (z0 < zt || f >= fb)) R.wf = f;   // khung chạm nước
  let z = z0;
  if (R.wf == null) z = Math.max(z0, zt);
  else if (zt > z0) z = zt + (z0 - zt) * smooth01((f - R.wf + 1) / WNF.sink[R.sh]);
  e.base = 0; e.z = z;
  if (f >= fa && !R.go) { R.go = true; sfx('swoosh'); raftKick(R.x0, -300); }
  if (R.wf != null && !R.wet) { R.wet = true; const m = S[R.sh], q = m.fr && m.fr[m.anims.a.frames[f]], sx = q ? e.x + e.face * (q[4] + q[2] / 2 - m.anchor[0]) : e.x;   // té nước đúng giữa thân đang vẽ
    splash(sx, 0.85); waveBit(sx, 0.6, 0, 'radial'); waterDisturb(sx, 0.5); }
  if (R.wet && f >= Math.max(fb, R.wf + WNF.sink[R.sh] - 1)) {
    if (R.sh === 'wnraftdie') { e.rf = null; wnToWater(e, 0); e.dsh = R.sh; e.df = f; e.dft = 0; e.dev = {}; e.vx = R.dir * 25; return; } }   // thành xác nổi, khung tiếp tục trong updWN
  if (R.f >= n - 1) { e.rf = null; wnToWater(e, 0); }   // trồi lên xong: bơi đứng (khung cuối = idle 0)
}
function wnRaft(e, dt) {
  const r = RV && RV.rafts[0];
  if (e.rf) { wnFall(e, dt); return true; }
  if (e.state === 'jumpup') {
    adv(e, dt); const f = e.frame;
    const u = clamp((f - WNR.fly[0]) / (WNR.fly[1] - WNR.fly[0]), 0, 1), w = clamp((f - WNR.rise[0]) / (WNR.rise[1] - WNR.rise[0]), 0, 1);
    const x1 = e.jr.x + e.jo;   // điểm đáp theo bè (bè có thể đang trôi)
    e.x = e.jx0 + (x1 - e.jx0) * (u * u * (3 - 2 * u)); if (!e.landed) e.z = WNR.zIn + (-rDrop(e.jr) - WNR.zIn) * (w * w * (3 - 2 * w));   // (đã đáp: đứng trên mặt bè, base = độ thấp của bè, z = 0)   // bật lên khỏi nước (thân sheet tự vẽ đường bay), dời dần lên mép bè
    if (f >= WNR.rise[0] && !e.jumped) { e.jumped = true; sfx('jump'); waterForce(e.jx0, 0.5); const nm = mainVar('fxwjump'); if (nm) parts.push({ k: 'fx', nm, x: e.jx0, y: GROUND + RV.waterTop + 8, vx: 0, vy: 0, l: 0, m: S[nm].count / 24, sc: 0.9 * mainK(nm), still: 1, fl: e.face }); else splash(e.jx0, 0.7); waterDisturb(e.jx0, 0.5); }
    if (f >= 18 && !e.landed) { e.landed = true; e.wet = false; e.base = rDrop(e.jr); e.z = 0; raftKick(e.x, -600); sfx('land'); }
    if (e.done) { e.jumped = e.landed = false; e.state = 'idle'; e.anim = ''; setAnim(e, 'idle'); e.cd = rand(0.5, 1.0); }
    return true;
  }
  if (e.state === 'dead' && S.wnraftdie && !e.falling && raftAt(e.x)) { wnFallStart(e, 'wnraftdie', 0, -e.face); wnFall(e, dt); return true; }   // chết trên bè: anim ngã chết xuống nước
  if (e.state === 'dead') {   // (dự phòng khi thiếu sheet) văng khỏi bè rồi rơi xuống sông
    adv(e, dt); e.deadT += dt;
    if (e.outD == null) e.outD = Math.sign(e.vx) || -e.face;
    if (!e.falling) {
      e.vx = e.frame < 10 ? e.outD * 90 : e.outD * WNR.out; e.x += e.vx * dt;
      if (!raftAt(e.x) || (r && (e.x < r.x - 10 || e.x > r.x + r.w + 10))) { e.falling = true; e.z = hz(e); e.base = 0; e.vz = 120; }
      return true;
    }
    e.x += e.vx * dt * 0.6; e.vz -= G * dt; e.z += e.vz * dt;
    if (e.z <= wnZ()) { const keep = e.deadT; wnToWater(e, 0.9); e.anim = ''; setAnim(e, 'death'); e.frame = 11; e.deadT = keep; e.vx *= 0.15; e.falling = false; }   // chạm nước: nổi xác úp mặt
    return true;
  }
  if (!raftAt(e.x) && e.z <= 0) { if (e.state === 'hurt' && S.wnraftfall) { wnFallStart(e, 'wnraftfall', WNF.in, Math.sign(e.vx) || -e.face); wnFall(e, dt); } else wnToWater(e, 0.7); return true; }   // bị đánh văng ra khỏi bè: ngã xuống nước   // bị đánh văng ra khỏi bè: rơi lại xuống nước
  if (P.wet && P.state !== 'dead' && (e.state === 'idle' || e.state === 'run')) {   // Nam xuống nước: chạy ra mép, nhảy ùm theo
    e.face = P.x > e.x ? 1 : -1; e.vx = e.face * e.T.speed; e.x += e.vx * dt; setAnim(e, 'run'); adv(e, dt);
    if (!raftAt(e.x)) wnToWater(e, 0.8);
    return true;
  }
  return false;
}
function attackers() { let n = 0; for (const e of enemies) if (e.state === 'attack' || e.state === 'leap') n++; return n; }
function onScreen(e) { return e.x > camX + 30 && e.x < camX + W - 30; }
function updEnemy(e, dt) {
  if (e.carried) return;
  if (e.croc) { updCroc(e, dt); return; }
  if (e.chu) { updChu(e, dt); return; }
  if (e.bi) { updBi(e, dt); return; }
  if (e.wn) { if (!e.onRaft) { updWN(e, dt); return; } if (wnRaft(e, dt)) return; }   // ninja nước trên bè: nhảy lên / chết văng / về nước tự xử lý, còn lại đánh như ninja thường
  if (!e.wet && !e.air && e.z <= 0 && e.state !== 'leap') { const d = dropAt(e.x); if (d !== null) e.base = d; }   // bám mặt cầu / bè
  e.flash = Math.max(0, e.flash - dt * 5);
  if (e.state !== 'leap' && (e.z > 0 || e.air)) { e.air = false; e.vz -= G * dt; e.z = Math.max(0, e.z + e.vz * dt); if (e.z === 0) { if ((e.base || 0) > 0 && e.vz < -150) raftKick(e.x, e.vz); e.vz = 0; } }
  if (e.wet || (RV && e.z <= 0 && e.state !== 'leap' && !solidAt(e.x))) {   // rơi xuống sông
    if (!e.wet) { e.wet = true; splash(e.x); if (e.state === 'dead') e.fade = 0.001; }
    e.z -= 300 * dt; e.vx *= Math.pow(0.03, dt); e.x += e.vx * dt; adv(e, dt);
    if (e.z < -170 && e.state !== 'dead') drown(e);
    return;
  }
  if (e.state === 'dead') { adv(e, dt); e.vx *= Math.pow(0.05, dt); e.x += e.vx * dt; e.deadT += dt; return; }
  if (e.state === 'hurt') { adv(e, dt); e.hurtT -= dt; e.vx *= Math.pow(0.01, dt); e.x += e.vx * dt; if (e.hurtT <= 0) { e.state = 'idle'; e.cd = Math.max(e.cd, 0.35); } return; }
  const T = e.T, reach = T.reach * e.scale;
  if (e.state === 'attack') {
    adv(e, dt);
    e.vx = e.frame >= 7 && e.frame <= 9 ? e.face * (e.boss ? 320 : 250) : 0;
    if (!solidAt(e.x + e.face * 60)) e.vx = 0;
    if (e.frame === 8 && !e.swung) { e.swung = true; sfx('swoosh'); arc(e.x + e.face * 35 * e.scale, GROUND - 110 * e.scale, e.face, [-110, 40, 110 * e.scale, 20], '255,150,140'); }
    if (e.frame >= 8 && e.frame <= 10 && !e.hitDone) {
      const d = (P.x - e.x) * e.face;
      if (d > -20 && d < reach + 30 && hz(P) - hz(e) < 120) { e.hitDone = true; damagePlayer(T.dmg, e, false); }
    }
    if (e.done) { e.x += e.face * ROOT.ninja.attack[1]; e.state = 'idle'; e.cd = rand(0.9, 1.9) * (e.elite ? 0.6 : 1); setAnim(e, 'idle'); }
    e.x += e.vx * dt; return;
  }
  if (e.state === 'leap') {   // nhảy xổ: thủ thế -> bật lên giơ kiếm -> lao xuống chém
    e.lt += dt; const n = S[e.sheet].anims.leap.count, V = 820;
    if (!e.air) {
      e.frame = Math.min(3, Math.floor(e.lt / 0.06)); e.vx = 0;
      if (e.lt >= 0.24) { e.air = true; e.vz = V; e.vx = e.face * clamp((e.dist - 60) / (2 * V / G), 160, 620); sfx('jump'); if (dusty(e.x)) fx('fxjump', e.x, 0.6 * e.scale, 26); }
      return;
    }
    phys(e, dt); if (e.state === 'dead' || e.wet) return;
    const p = clamp((V - e.vz) / (2 * V), 0, 1); e.frame = Math.min(n - 1, 4 + Math.round(p * (n - 5)));
    if (p > 0.5 && !e.swung) { e.swung = true; sfx('swoosh'); arc(e.x + e.face * 30 * e.scale, GROUND - hz(e) - 90 * e.scale, e.face, [-80, 80, 120 * e.scale, 22], '255,150,140'); }
    if (p > 0.55 && !e.hitDone) { const d = (P.x - e.x) * e.face; if (d > -30 && d < reach + 40 && hz(P) - hz(e) < 140) { e.hitDone = true; damagePlayer(T.dmg, e, false); } }
    if (e.z <= 0 && e.vz === 0) { e.air = false; e.state = 'idle'; e.cd = rand(0.8, 1.6); setAnim(e, 'idle'); }
    return;
  }
  if (e.state === 'throw') {
    adv(e, dt);
    if (e.frame >= 10 && !e.thrown) { e.thrown = true; sfx('throw'); shots.push({ x: e.x + e.face * 50, h: 120 - (e.base || 0), vx: e.face * (e.elite ? 620 : 520), rot: 0, own: 'e' });
      if (e.boss) { shots.push({ x: e.x + e.face * 50, h: 50 - (e.base || 0), vx: e.face * 560, rot: 1, own: 'e' }); } }
    if (e.done) { e.state = 'idle'; setAnim(e, 'idle'); }
    return;
  }
  e.cd -= dt; e.tcd -= dt;
  const dx = P.x - e.x, ad = Math.abs(dx);
  e.face = dx > 0 ? 1 : -1;
  let want = 0;
  if (P.state !== 'dead') {
    const canThrow = (T.thrower || T.throws) && e.tcd <= 0 && onScreen(e) && ad > 260 && ad < 760;
    if (canThrow && (T.thrower || Math.random() < 0.02)) { e.state = 'throw'; setAnim(e, 'throw'); e.thrown = false; e.tcd = T.thrower ? rand(2.0, 3.2) : rand(3, 5); return; }
    if (!T.thrower && !e.boss && S[e.sheet].anims.leap && e.cd <= 0 && ad > 230 && ad < 430 && P.z <= 0 && solidAt(P.x) && dropAt(P.x) === dropAt(e.x) && attackers() < 1 && Math.random() < dt * 0.9) {
      e.state = 'leap'; setAnim(e, 'leap'); e.lt = 0; e.air = false; e.hitDone = false; e.swung = false; e.dist = ad; return; }
    if (T.thrower && ad > 160) { want = ad < 300 ? -1 : ad > 540 ? 1 : 0; }
    else if (ad > reach) want = 1;
    else if (e.cd <= 0 && attackers() < (e.boss ? 2 : 1)) { e.state = 'attack'; setAnim(e, 'attack'); e.hitDone = false; e.swung = false;
      parts.push({ k: 'warn', x: e.x + e.face * 10, y: GROUND - 205 * e.scale, l: 0, m: 0.35 }); return; }
    else if (ad < 70) want = -1;
  }
  e.vx = want * e.face * T.speed * (want < 0 ? 0.55 : 1);
  for (const o of enemies) { if (o === e || o.state === 'dead') continue; const d = e.x - o.x; if (Math.abs(d) < 64) e.vx += (Math.sign(d) || 1) * 140; }
  if (e.z <= 0 && !solidAt(e.x + Math.sign(e.vx) * 50)) e.vx = 0;
  e.x += e.vx * dt;
  // lùi (đi ngược hướng mặt): anim đi lùi riêng nếu sheet đã có
  const back = Math.abs(e.vx) > 25 && Math.sign(e.vx) !== e.face && S[e.sheet].anims.back;
  if (back && !/^back/.test(e.anim)) { const v = ['back', 'back2', 'back3'].filter((k) => S[e.sheet].anims[k]); e.bk = v[Math.floor(Math.random() * v.length)]; }   // mỗi lần lùi chọn ngẫu nhiên 1 trong 3 kiểu
  setAnim(e, back ? e.bk : Math.abs(e.vx) > 25 ? 'run' : 'idle'); adv(e, dt);
}
function updShots(dt) {
  for (const s of shots) {
    s.x += s.vx * dt; s.rot += dt * 26;
    if (s.own === 'e') {
      if (Math.abs(s.x - P.x) < 30 && s.h > hz(P) + 12 && s.h < hz(P) + 180) { if (damagePlayer(1, { x: s.x - Math.sign(s.vx) * 10 }, true)) s.dead = true; }
    } else {
      for (const e of enemies) if (e.state !== 'dead' && Math.abs(s.x - e.x) < (e.croc ? KR.half : 34) && (!e.croc || crocVuln(e))) { if (e.boss || e.bi || e.croc) hitEnemy(e, 5, Math.sign(s.vx), 300, true); else starKill(e, Math.sign(s.vx)); s.dead = true; break; }
    }
    if (s.x < camX - 300 || s.x > camX + W + 300) s.dead = true;
  }
  shots = shots.filter((s) => !s.dead);
}
function updWaves(dt) {
  // đi lại tự do: tới mốc ải nào thì ải đó ra quân (không khoá màn hình, không bắt dọn sạch mới được đi tiếp)
  const ni = wave ? waveIdx + 1 : waveIdx;
  if (ni < WAVES.length && P.x > WAVES[ni].at - 120 && !(wave && wave.w.boss)) {
    waveIdx = ni; const w = WAVES[waveIdx];
    wave = { w, t: 0, queue: w.list.map((l) => ({ type: l[0], side: l[1], at: l[2] })), reT: 18 };
    sfx('gong');
  }
  if (!wave) return;
  wave.t += dt;
  for (const q of wave.queue) if (!q.done && wave.t >= q.at) { q.done = true; spawnEnemy(q.type, q.side); }
  const alive = enemies.filter((e) => e.state !== 'dead');
  if (wave.w.boss && alive.some((e) => e.boss)) {
    wave.reT -= dt; if (wave.reT <= 0 && alive.length < 2) { wave.reT = 24; spawnEnemy(Math.random() < 0.5 ? 'ninja' : 'thrower', Math.random() < 0.5 ? 1 : -1); }
  }
  if (wave.queue.every((q) => q.done) && (alive.length === 0 || (wave.w.boss && !alive.some((e) => e.boss)))) {
    if (wave.w.boss) { for (const e of alive) { e.hp = 0; e.state = 'dead'; setAnim(e, 'death'); } state = 'win'; banner = null; t0 = 0; saveBest(); }
    lock = null; wave = null; waveIdx++;
  }
}
function saveBest() { if (score > best) { best = score; try { localStorage.setItem('ksrt-best', String(best)); } catch (e) { /* bỏ qua */ } } }
// máu loang trên sông: tự mờ chậm (BWT.life giây); sóng đi qua vùng máu làm máu mờ nhanh hơn và sóng đó nhuốm màu máu trộn màu nước;
// mỗi đợt sóng sau qua cùng vệt máu nhuốm ít hơn đợt trước (máu bị rửa dần) -> sóng về dần màu nước
const BW_RE = /^fx(bloodwater|bw[SMLR]\d)$/;   // các mảnh máu trên sông
const BWT = { life: 16, hit: 0.35, fade: 0.35, mix: 0.8, wash: 0.88, hw: 0.4 };
function bloodWash(dt) {
  const B = parts.filter((q) => q.k === 'fx' && BW_RE.test(q.nm)); if (!B.length) return;
  for (const b of B) { b.age = (b.age || 0) + dt; b.ov = false; }
  for (const w of parts) {
    if (w.k !== 'fx' || BW_RE.test(w.nm) || !WFX_RE.test(w.nm)) continue;
    for (const b of B) {
      if (w.l >= b.age || Math.abs(w.x - b.x) > S[b.nm].cell * b.sc * BWT.hw) continue;   // chỉ sóng đến sau khi máu loang
      b.ov = true;
      if (!(w.bwS || (w.bwS = new Set())).has(b)) { w.bwS.add(b); b.wash = (b.wash || 0) + 1;   // đợt sóng mới gặp vệt máu này: nhuốm màu máu (ít dần theo số đợt đã qua), máu tan bớt
        w.bt = Math.max(w.bt || 0, BWT.mix * Math.max(0, 1 - b.l / b.m) * Math.pow(BWT.wash, b.wash - 1)); b.l += BWT.hit * b.m / BWT.life; }   // mảnh máu đời ngắn: tan bớt theo tỉ lệ đời
    }
  }
  for (const b of B) if (b.ov) b.l += dt * BWT.fade * b.m / BWT.life;               // đang có sóng trên vệt máu: tan nhanh hơn (không cộng dồn theo số sóng)
}
let BWC = null;   // canvas nhỏ dùng lại để nhuộm màu máu cho 1 ô sóng (không giữ bản sheet nhuộm sẵn -> không tốn bộ nhớ)
// vùng ảnh của khung f trong sheet hiệu ứng: [x, y, w, h, ox, oy] (ox, oy = vị trí trong ô); sheet xếp gọn: khung trống -> null
function fxRect(m, f) { return m.fr ? m.fr[f] || null : [(f % m.cols) * m.cell, Math.floor(f / m.cols) * m.cellH, m.cell, m.cellH, 0, 0]; }
function bloodTint(src, sx, sy, w, h, dx, dy, dw, dh, a) {
  if (!BWC) BWC = document.createElement('canvas');
  const cw = Math.ceil(dw) + 2, ch = Math.ceil(dh) + 2; if (BWC.width < cw || BWC.height < ch) { BWC.width = Math.max(BWC.width, cw); BWC.height = Math.max(BWC.height, ch); }
  const g = BWC.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch);
  g.drawImage(src, sx, sy, w, h, 0, 0, dw, dh); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgb(138,26,30)'; g.fillRect(0, 0, cw, ch);
  ctx.globalAlpha = a; ctx.drawImage(BWC, 0, 0, dw, dh, dx, dy, dw, dh);
}
function updParts(dt) {
  for (const q of parts) {
    q.l += dt;
    if (q.k === 'ink') { q.vy += 1400 * dt; if (q.y > GROUND - 3) { q.y = GROUND - 3; q.vx = 0; q.vy = 0; } }
    if (q.k === 'blood') { q.vy += 1400 * dt; if (q.dz == null) q.dz = rand(-10, 10); if (q.vy > 0 && bloodLand(q)) q.l = q.m; }
    if (q.k === 'spark') { q.vx *= 0.9; q.vy *= 0.9; }
    if (q.k === 'fx') { q.vx *= Math.pow(0.15, dt); q.vy = q.still ? 0 : -14; if (q.fol) q.x = q.fol.x + (q.fo || 0); }   // fol: bám theo xác trôi
    if (q.k === 'fxs') { let f = 0, t = q.l; while (f < FXS_D.length && t >= FXS_D[f]) { t -= FXS_D[f]; f++; } q.f = f; if (f >= FXS_D.length) q.l = q.m; }
    if (q.k === 'puff') { const k = Math.pow(0.08, dt); q.vx *= k; q.vy = q.vy * k - 6 * dt; }
    if (q.k === 'drop') q.vy += 1500 * dt;
    if (q.k === 'pebble') { q.vy += 1700 * dt; if (q.y > GROUND - 2 && q.vy > 0) { q.y = GROUND - 2; q.vy *= -0.35; q.vx *= 0.5; q.b++; } }
    if (q.vx !== undefined) { q.x += q.vx * dt; q.y += q.vy * dt; }
  }
  bloodWash(dt);
  parts = parts.filter((q) => q.l < q.m);
  updStains(dt);
  for (const a of arcs) a.l += dt;
  arcs = arcs.filter((a) => a.l < a.m);
  // xác nằm lại trên đất; quá 12 xác thì xác cũ nhất mờ dần
  const corpses = enemies.filter((e) => e.state === 'dead' && !e.fade && !e.carried);
  if (corpses.length > 12) { corpses.sort((a, b) => b.deadT - a.deadT); corpses[0].fade = 0.001; }
  for (const e of enemies) if (e.fade) e.fade += dt;
  enemies = enemies.filter((e) => !(e.fade > 1));
  updGrass(dt);
  if (P) updKhom(P, dt);
}
function update(dt) {
  clock += dt;
  if (P && P.ghost && (P.ghost.t -= dt) <= 0) P.ghost = null;
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  redFlash = Math.max(0, redFlash - dt * 2.5); shake *= Math.pow(0.002, dt);
  if (slowT > 0) { slowT -= dt; if (slowT <= 0) slow = 1; }
  if (hitstop > 0) { hitstop -= dt; return; }
  updSeal(dt);
  const gdt = dt * slow;
  if (latch) updLatch(gdt);
  else if (cine) {   // Nam không điều khiển được: tự đi về góc trái, quay mặt sang phải, đứng nhìn
    const real = { ...keys }; for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false;
    if (cine.nam === 'walk') { if (P.x > cine.nx) keys.left = true; else cine.nam = 'turn'; }
    else if (cine.nam === 'turn') { if (P.face > 0 && P.state !== 'turn') cine.nam = 'done'; else if (P.state !== 'turn' && P.state !== 'attack' && P.z <= 0 && P.anim === 'idle') keys.right = true; }
    updPlayer(gdt); for (const k in keys) keys[k] = !!real[k];
    if (cine.nam !== 'done' && P.state !== 'turn' && P.face > 0 && P.x <= cine.nx) cine.nam = 'done';
    const b = enemies.find((o) => o.bi); if (b && b.state !== 'appear') cine = null;
  } else updPlayer(gdt);
  for (const e of enemies) updEnemy(e, gdt);
  updTrans(dt); updShots(gdt); updParts(gdt); if (scene === 'world') { updWaves(gdt); crocTick(); updCNinja(gdt); } updRafts(gdt); updWaterDist(gdt); updDust(gdt); updSocs(gdt); updLeaves(gdt); updCrows(gdt); updFeathers(gdt);
  const target = lock ? (lock.min + lock.max) / 2 - W / 2 : P.x - W * 0.42 + P.face * 60;
  if (window.DBG && DBG.camFix != null) camX = DBG.camFix; else if (scene === 'hall') camX = HX; else camX += (clamp(target, 0, WORLD_END - W) - camX) * Math.min(1, dt * (lock ? 3 : 5));
  if (scene === 'hall' && state === 'play' && enemies.some((e) => e.chu && e.state === 'dead' && e.deadT > 1.2)) { state = 'win'; t0 = 0; saveBest(); }
  if (P.state === 'dead' && P.deadT > 2.2 && state === 'play') { state = 'over'; saveBest(); }
}

/* ============================================================ render */
function drawArc(a) {
  const u = a.l / a.m, alpha = (1 - u) * (1 - u);
  const toRad = (d) => ((a.face > 0 ? d : 180 - d) * Math.PI) / 180;
  const sweep = Math.min(1, u * 3.2);
  const n = 24, pts = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * sweep, ang = toRad(a.a0 + (a.a1 - a.a0) * t);
    const th = a.w * Math.sin(Math.PI * (i / n)) * (0.4 + 0.6 * (i / n));
    pts.push([a.x - camX + Math.cos(ang) * a.r, a.y + Math.sin(ang) * a.r * a.sy]);
    inner.push([a.x - camX + Math.cos(ang) * (a.r - th), a.y + Math.sin(ang) * (a.r - th) * a.sy]);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); for (let i = inner.length - 1; i >= 0; i--) ctx.lineTo(inner[i][0], inner[i][1]);
  ctx.closePath(); ctx.fillStyle = `rgba(${a.col},${0.75 * alpha})`; ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.9 * alpha})`; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
  ctx.restore();
}
function shuriken(x, y, rot, own) {
  ctx.save(); ctx.translate(x, y);
  ctx.globalAlpha = 0.25; ctx.fillStyle = own === 'p' ? '#bfe9ff' : '#cfd5dd'; ctx.fillRect(own === 'p' ? -60 : 0, -2, 60, 4); ctx.globalAlpha = 1;
  ctx.rotate(rot); ctx.fillStyle = '#2a2d35'; ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 5 : 17, a = (i * Math.PI) / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9aa3b0'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
const FOOT = {};   // [trái, phải] vùng chạm đất mỗi khung (px sprite, so với điểm neo)
function buildFoot(nm) {   // (tools/build_foot.py tính sẵn vào S.foot: dùng luôn, khỏi đọc pixel lúc tải)
  if (S.foot && S.foot[nm]) { FOOT[nm] = S.foot[nm]; return; }
  const m = S[nm], ch = m.cellH || m.cell, band = 26, out = {};
  const [c, g] = mk(m.cell, band);
  const idxs = new Set(); for (const a of Object.values(m.anims)) for (const f of a.frames) idxs.add(f);
  for (const i of idxs) {
    g.clearRect(0, 0, m.cell, band);
    cellBlit(g, nm, i, false, 0, -(m.anchor[1] - band + 4));
    const d = g.getImageData(0, 0, m.cell, band).data; let l = 1e9, r = -1e9;
    for (let y = 0; y < band; y++) for (let x = 0; x < m.cell; x++) if (d[(y * m.cell + x) * 4 + 3] > 60) { if (x < l) l = x; if (x > r) r = x; }
    if (r > l) out[i] = [l - m.anchor[0], r - m.anchor[0]];
  }
  FOOT[nm] = out;
}
const GSH = {};   // bóng đại sảnh cho Bi: mỗi khung [trái, phải] của phần thân thấp (35% dưới của hình) + độ cao rời đất (đáy hình so với neo)
function buildGsh(nm) {
  if (S.gsh && S.gsh[nm]) { GSH[nm] = S.gsh[nm]; return; }
  const m = S[nm], cw = m.cell, ch = m.cellH || m.cell, out = {}, [c, g] = mk(cw, ch);
  const idxs = new Set(); for (const a of Object.values(m.anims)) for (const f of a.frames) idxs.add(f);
  for (const i of idxs) {
    g.clearRect(0, 0, cw, ch); cellBlit(g, nm, i, false, 0, 0);
    const d = g.getImageData(0, 0, cw, ch).data; let top = -1, bot = -1;
    for (let y = 0; y < ch && top < 0; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 90) { top = y; break; }
    for (let y = ch - 1; y >= 0 && bot < 0; y--) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 90) { bot = y; break; }
    if (top < 0) continue;
    const y0 = Math.round(bot - (bot - top) * 0.35); let l = 1e9, r = -1e9;
    for (let y = y0; y <= bot; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 90) { if (x < l) l = x; if (x > r) r = x; }
    out[i] = [l - m.anchor[0], r - m.anchor[0], Math.max(0, m.anchor[1] - bot)];
  }
  GSH[nm] = out;
}
function shadowE(e) {
  if (e.croc) return;
  if (e.x - camX < -OFF || e.x - camX > W + OFF || !solidAt(e.x) || e.wet) return;
  if (e.latched || (e.pierced && P.state === 'pierce')) return;
  if (e.bi && ((e.state === 'dead' && !(scene === 'hall' && e.anim === 'tired')) || (e.anim === 'appear' && e.frame < 9))) return;   // Bi trong khói: chưa/không còn chân chạm đất (nằm mệt vẫn có bóng)   // Bi trong khói: chưa/không còn chân chạm đất
  const bo = bobAt(e.x) + (dropAt(e.x) || 0); if (bo) { ctx.save(); ctx.translate(0, bo); shadowE0(e); ctx.restore(); } else shadowE0(e);
  if (e.state === 'dead' && e.deadT > 0.6) contactShadow(e);
}
// bóng tiếp xúc cho xác nằm: lấy đúng mép dưới hình từng cột, tô tối ngay sát dưới đó rồi làm mờ -> thân dính xuống đất
const CONTACT = {};
function contactOf(nm, i) {
  const key = nm + ':' + i; if (key in CONTACT) return CONTACT[key];
  const m = S[nm], cw = m.cell, ch = m.cellH || m.cell, L = 9, PAD = L + 4;
  const [c, g] = mk(cw, ch); cellBlit(g, nm, i, false, 0, 0);
  const d = g.getImageData(0, 0, cw, ch).data, H = ch + PAD, A = new Float32Array(cw * H); let sum = 0, n = 0;
  for (let x = 0; x < cw; x++) {
    let yb = -1; for (let y = ch - 1; y >= 0; y--) if (d[(y * cw + x) * 4 + 3] > 110) { yb = y; break; }
    if (yb < 0) continue; sum += yb; n++;
    for (let k = -3; k <= L; k++) { const y = yb + k; if (y >= 0 && y < H) A[y * cw + x] = Math.max(A[y * cw + x], k < 0 ? 1 : 1 - k / L); }
  }
  const B = new Float32Array(cw * H), R = 4;                                      // làm mờ ngang rồi dọc (hộp)
  for (let y = 0; y < H; y++) { let a = 0; for (let x = -R; x < cw + R; x++) { if (x + R < cw) a += A[y * cw + x + R]; if (x - R - 1 >= 0) a -= A[y * cw + x - R - 1]; if (x >= 0 && x < cw) B[y * cw + x] = a / (2 * R + 1); } }
  const [c2, g2] = mk(cw, H), im = g2.createImageData(cw, H);
  for (let x = 0; x < cw; x++) for (let y = 0; y < H; y++) { let a = 0; for (let k = -2; k <= 2; k++) { const yy = y + k; if (yy >= 0 && yy < H) a += B[yy * cw + x]; } const o = (y * cw + x) * 4; im.data[o] = 12; im.data[o + 1] = 8; im.data[o + 2] = 4; im.data[o + 3] = Math.min(255, a / 5 * 255); }
  g2.putImageData(im, 0, 0);
  return (CONTACT[key] = n ? { c: c2, yb: sum / n } : null);
}
function contactShadow(e) {
  const m = S[e.sheet], a = m.anims[e.anim], idx = a.frames[Math.min(e.frame, a.count - 1)], cs = contactOf(e.sheet, idx); if (!cs) return;
  const s = e.scale || 1, x = e.x - camX, y = GROUND + bobAt(e.x) - hz(e);
  ctx.save(); ctx.translate(x, y); ctx.scale(e.face * s, s); ctx.globalAlpha = 0.7 * (e.fade ? Math.max(0, 1 - e.fade) : 1);
  ctx.drawImage(cs.c, -m.anchor[0], -m.anchor[1]); ctx.restore();
}
function shadowE0(e) {
  const m = S[e.sheet], a = m.anims[e.anim], idx = a.frames[Math.min(e.frame, a.count - 1)], ext = FOOT[e.sheet] && FOOT[e.sheet][idx];
  const s = e.scale || 1;
  if (scene === 'hall' && e.bi && GSH[e.sheet] && GSH[e.sheet][idx]) {   // Bi: bóng theo thân (kể cả khung bay / nằm), nhỏ dần khi rời đất
    let [l, r, lift] = GSH[e.sheet][idx]; if (-e.face < 0) [l, r] = [-r, -l];
    const k = clamp(1 - (e.z + lift * s) / 260, 0.3, 1); hallShadow(e.x - camX + ((l + r) / 2) * s, ((r - l) / 2) * s * 0.92, k, s); return;
  }
  if (!ext) return shadow(e.x - camX, e.z, s);
  let [l, r] = ext; if ((e.bi ? -e.face : e.face) < 0) [l, r] = [-r, -l];   // sheet Bi vẽ quay trái
  const k = clamp(1 - e.z / 300, 0.3, 1), cx = e.x - camX + ((l + r) / 2) * s, hw = ((r - l) / 2) * s * k;
  if (scene === 'hall' && !(e.state === 'dead' && e.deadT > 0.6)) { hallShadow(cx, hw / k, k, s); return; }   // đại sảnh: bóng mềm, đậm, rộng bằng thế đứng (theo ảnh mẫu)
  const lying = e.state === 'dead' && e.deadT > 0.6, cs = lying && contactOf(e.sheet, idx), gy = cs ? GROUND + Math.min(2, (cs.yb - m.anchor[1]) * s + 3) : GROUND + 2;   // xác nằm: bóng nền dời lên đúng chỗ thân chạm đất
  ctx.fillStyle = `rgba(18,12,6,${(lying ? 0.32 : 0.26) * k})`; ctx.beginPath(); ctx.ellipse(cx, gy, hw + 20 * s, (lying ? 12 : 10) * s * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(10,6,2,${(lying ? 0.45 : 0.3) * k})`; ctx.beginPath(); ctx.ellipse(cx, gy - 1, hw + 4 * s, (lying ? 5.5 : 4.5) * s * k, 0, 0, Math.PI * 2); ctx.fill();
}
function hallShadow(cx, hw, k, s) {   // bóng trên sàn gỗ đại sảnh: elip dẹt, lõi tối, mép mờ dần; rộng hơn chân một chút
  const rx = (hw + 24 * s) * k, ry = (3 + rx * 0.035) * Math.max(0.5, k), y = GROUND - 1;
  ctx.save(); ctx.translate(cx, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(6,3,1,${0.88 * k})`); g.addColorStop(0.6, `rgba(6,3,1,${0.75 * k})`); g.addColorStop(0.85, `rgba(6,3,1,${0.3 * k})`); g.addColorStop(1, 'rgba(6,3,1,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function shadow(x, z, s) { const k = clamp(1 - z / 300, 0.3, 1); ctx.fillStyle = `rgba(20,14,8,${0.35 * k})`; ctx.beginPath(); ctx.ellipse(x, GROUND + 2, 58 * s * k, 11 * s * k, 0, 0, Math.PI * 2); ctx.fill(); }
let nearC = null;
function carryHint() {
  nearC = state === 'play' && !P.carryE && !P.qc ? corpseNear() : null;
  let nq = state === 'play' ? crowCorpseNear() : null;
  if (nq && nearC && Math.abs(nearC.x - P.x) < Math.abs(nq.x - P.x)) nq = null;
  const show = !!(nearC || nq || P.carryE || P.qc);
  if (BTN_CARRY && BTN_CARRY._on !== show) { BTN_CARRY._on = show; BTN_CARRY.style.display = show ? '' : 'none'; }
  if (!nearC && !nq) return;
  const x = nq ? nq.x - camX : nearC.x + nearC.face * 30 - camX, y = (nq ? GROUND - 70 : GROUND - 150) + Math.sin(clock * 5) * 4;
  ctx.save(); ctx.font = `700 17px ${FONT_U}`; ctx.textAlign = 'center';
  const t = nq ? (TOUCH ? 'Nhặt quạ' : 'E · Nhặt quạ') : TOUCH ? 'Bê xác' : 'E · Bê xác', w = ctx.measureText(t).width + 26;
  ctx.fillStyle = 'rgba(15,25,20,.72)'; roundRect(x - w / 2, y - 18, w, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,220,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#fff3e0'; ctx.fillText(t, x, y + 3); ctx.restore();
}
const OFF = 900;   // ngoài màn hình quá mức này (px) thì khỏi vẽ: xác ninja nằm rải khắp map
function drawEntity(e) {
  if (e.croc) { drawCroc(e); return; }
  if (e.x - camX < -OFF || e.x - camX > W + OFF) return;
  let x = e.x - camX, y = GROUND + bobAt(e.x) - hz(e); const s = e.scale || 1;
  if (e === P && P.sheet === 'cling' && P.clA) { x = P.clA[0] - camX; y = P.clA[1]; }   // bám bè: neo vào góc mép bè
  let alpha = 1;
  if (e.fade) alpha = Math.max(0, 1 - e.fade);
  if (e.eaten) alpha *= clamp(1 - e.eatT / KE.hide, 0, 1);
  if (e === P && P.inv > 0 && P.state !== 'dead' && Math.floor(P.inv * 14) % 2) alpha = 0.55;
  if (e.chu) { drawSprite('chu', e.anim, e.frame, x, y, e.face, s, e.flash, alpha, null); return; }
  if (e.latched) return;
  if (e === P && P.state === 'pierce' && S.npierce) { drawSprite('npierce', 'pierce', P.pF, x, y, e.face, s, e.flash, alpha, null); return; }   // đâm xuyên ninja (ninja vẽ chung trong sheet)
  if (e.pierced && P.state === 'pierce') return;   // ninja bị xiên: đang nằm trong sheet của Nam
  if (e.pierced && e.state === 'dead' && S.npcorpse) { drawSprite('npcorpse', 'lie', 0, x, y, e.face, 1, 0, alpha, null); return; }   // nằm lại đúng như khung cuối anim (cùng cỡ)
  if (e === P && P.state === 'rturn' && S.prturn) { drawSprite('prturn', 'rturn', P.rtF || 0, x, y, e.face, s, e.flash, alpha, null); return; }   // chạy quay đầu
  if (e === P && (P.state === 'dash' || P.state === 'stomp' || P.state === 'crouch' || P.state === 'crawl' || P.state === 'crup') && S.ncrouch) { drawSprite('ncrouch', P.state === 'crup' ? P.crA : P.state, P.state === 'dash' ? P.dF : P.state === 'stomp' ? P.stF : P.crF, x, y, e.face, s, e.flash, alpha, null); return; }   // lao đâm / cúi / bò
  if (e === P && (P.state === 'stagger' || P.state === 'rfall') && S.prhit) { drawSprite('prhit', P.state === 'stagger' ? 'stagger' : 'raftfall', Math.floor(P.hF || 0), x, y, e.face, s, e.flash, alpha, null); return; }   // bè bị cá sấu húc: loạng choạng / ngã khỏi bè
  if (e === P && P.state === 'roll' && S.proll) { drawSprite('proll', 'roll', P.rollF || 0, x, y, e.face, s, e.flash, 1, null); return; }   // lăn thoát khỏi góc
  if (e === P && latch) { drawSprite(latch.sh, latch.an, latch.f, x, y, e.face, s, e.flash, alpha, null); return; }   // Bi ngoạm áo: Nam + Bi chung một sheet
  if (e.bi) { drawSprite(e.sheet, e.anim, e.frame, x, y, -e.face, s, e.flash, alpha, null); return; }   // sheet Bi quay trái
  if (e === P && P.gw > 0 && !P.wet) {   // lách cỏ: hoà từ dáng thường sang dáng khom người đi rẽ cỏ
    const Gw = (a) => drawSprite('gwalk', 'gwalk', Math.floor(P.gwF || 0), x, y, e.face, s, e.flash, a, null);
    if (P.gw >= 1) { Gw(alpha); return; }
    { xfade((a) => drawSprite(e.sheet, e.anim, e.rev ? S[e.sheet].anims[e.anim].count - 1 - e.frame : e.frame, x, y, e.face, s, e.flash, a, heroTf(e)), Gw, P.gw, alpha); return; }   // hoà không nhìn xuyên
  }
  if (e === P && (P.state === 'charge' || P.state === 'strike') && S.pcharge) {   // gồng / bổ mạnh: sheet pcharge; gồng đủ lực thì người run nhẹ
    const j = P.state === 'charge' && P.chFull ? Math.sin(clock * 70) * 1.5 : 0;
    drawSprite('pcharge', P.state, P.chF, x + j, y, e.face, s, e.flash, alpha, null); return;
  }
  if (e === P && P.state === 'attack' && P.atk && P.atk.gl) {   // chém khi lướt: hoà nhanh từ dáng lướt sang sheet gslash
    const m = Math.min(1, P.gsT / 0.07);
    xfade((a) => drawSprite('glide', 'glide', 6, x, y, e.face, s, e.flash, a, null), (a) => drawSprite('gslash', 'gslash', P.gsF, x, y, e.face, s, e.flash, a, null), m, alpha); return;
  }
  if (e === P && P.gO > 0 && S.glide && P.state !== 'dead') {   // đang lơ lửng: vẽ sheet glide, hoà với khung nhảy lúc mới mở áo
    const n = S.glide.anims.glide.count, f = P.gO < 6 ? Math.floor(P.gO) : 6 + Math.floor(P.gL * GLIDE_FPS) % (n - 6), m = Math.min(1, P.gO / 1.5);
    xfade((a) => drawSprite(e.sheet, e.anim, e.frame, x, y, e.face, s, e.flash, a, null), (a) => drawSprite('glide', 'glide', f, x, y, e.face, s, e.flash, a, null), m, alpha); return;
  }
  if (e.wn && e.rf && S[e.rf.sh]) { const R = e.rf, g = R.gh;   // ninja nước ngã khỏi bè; dáng cũ mờ dần tại chỗ
    if (g && S[g.sheet] && S[g.sheet].anims[g.anim]) drawSprite(g.sheet, g.anim, g.frame, g.at[0] - camX, g.at[1], g.face, s, 0, alpha * g.t / WNF.gh, null);
    drawSprite(R.sh, 'a', Math.floor(R.f), x, y, e.face, s, e.flash, alpha, null); return; }
  if (e.wn && e.dsh && e.state === 'dead' && S[e.dsh]) { drawSprite(e.dsh, 'a', e.df, x, y, e.face, s, e.flash, alpha, null); return; }   // ninja nước: dáng chết thêm
  if (e.wn && e.tr && S[e.tr.sh] && !e.onRaft) { drawSprite(e.tr.sh, 'a', Math.floor(e.tr.f), x, y, e.face, s, e.flash, alpha, null); return; }   // ninja nước: anim chuyển tiếp bơi đứng / bơi / xoay
  if (e === P && P.qx && S[P.qx.sh] && S[P.sheet].anims[P.anim]) { const q = P.qx;   // ném quạ: hoà khung cũ -> khung mới (không nhìn xuyên)
    xfade((a) => drawSprite(q.sh, q.an, q.f, x, y, e.face, s, e.flash, a, null), (a) => drawSprite(e.sheet, e.anim, e.frame, x, y, e.face, s, e.flash, a, null), 1 - q.t / q.T, alpha); return; }
  const g = e.ghost, k = g ? g.t / (g.T || GHOST_T) : 0;
  if (g && S[g.sheet].anims[g.anim]) drawSprite(g.sheet, g.anim, g.frame, g.at ? g.at[0] - camX : x, g.at ? g.at[1] : y - g.dz, g.face, s, 0, alpha * k, null);
  if (e === P && P.jt && S.namjturn && P.anim === 'jump' && P.state === 'idle') {   // xoay người giữa không trung; vẽ theo hướng cũ (sheet xoay từ hướng đó)
    const n = S.namjturn.anims.a.count, f = P.jt.f, k = clamp(Math.min(f, n - 1 - f) / JTN.mix, 0, 1);
    const J = (a) => drawSprite(e.sheet, e.anim, e.frame, x, y, f < (n - 1) / 2 ? P.jt.from : e.face, s, e.flash, a, heroTf(e)), T = (a) => drawSprite('namjturn', 'a', Math.min(n - 1, Math.floor(f)), x, y, P.jt.from, s, e.flash, a, null);
    if (f < (n - 1) / 2) { if (k < 1) J(alpha); T(alpha * k); } else { T(alpha); if (k < 1) J(alpha * (1 - k)); }   // hình dưới luôn đậm (không nhìn xuyên), hình trên hiện / mờ dần
    return; }
  if (e === P && P.wf && S.namwf && P.sheet === 'swim') { drawSprite('namwf', 'a', Math.min(S.namwf.anims.a.count - 1, Math.floor(P.wf.f)), x, y, e.face, s, e.flash, alpha, null); return; }   // rơi xuống nước rồi bơi
  if (e === P && P.wj && S[P.wj.sh]) {   // bật khỏi nước: neo sheet = neo hero; chưa bật (còn sheet bơi) thì neo hero thấp hơn DIP_C
    const w = P.wj, f = Math.min(S[w.sh].anims.a.count - 1, Math.floor(w.f)); drawSprite(w.sh, 'a', f, x, y + (w.up ? 0 : DIP_C) + wjLift(w.sh, f), e.face, s, e.flash, alpha, null); return; }
  if (e === P && P.wjx > 0 && S[P.wjl] && P.sheet === 'hero' && P.anim === 'jump' && P.state === 'idle' && !(P.gO > 0)) {   // khung cuối bật khỏi nước -> khung nhảy theo vận tốc
    const L = S[P.wjl].anims.a.count - 1; xfade((a) => drawSprite(P.wjl, 'a', L, x, y, e.face, s, e.flash, a, null), (a) => drawSprite(e.sheet, e.anim, e.frame, x, y, e.face, s, e.flash, a, null), 1 - P.wjx / WJ.x, alpha); return; }
  if (e === P && P.str && clock - P.strC < 0.1 && P.sheet === 'swim' && S[P.str.sh]) { drawSprite(P.str.sh, 'a', Math.min(S[P.str.sh].anims.a.count - 1, Math.floor(P.str.f)), x, y, e.face, s, e.flash, alpha, null); return; }   // dáng chuyển đứng bơi <-> bơi
  drawSprite(e.sheet, e.anim, e.rev ? S[e.sheet].anims[e.anim].count - 1 - e.frame : e.frame, x, y, e.face, s, e.flash, alpha, e === P ? heroTf(e) : null);   // hình mới luôn rõ; hình cũ (ghost) mờ dần phía sau
  if (e.boss && e.state !== 'dead') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + 0.08 * Math.sin(clock * 6); const g = ctx.createRadialGradient(x, y - 110, 10, x, y - 110, 150); g.addColorStop(0, 'rgba(255,80,60,1)'); g.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 260, 300, 300); ctx.restore(); }
}
function xfade(A, B, m, alpha) {   // hoà hình A -> B (m: 0..1) không nhìn xuyên: nửa đầu A đậm, B hiện dần lên trên; nửa sau B đậm, A mờ dần trên cùng
  if (m <= 0) return A(alpha); if (m >= 1) return B(alpha);
  if (m < 0.5) { A(alpha); B(alpha * m * 2); } else { B(alpha); A(alpha * (1 - m) * 2); }
}
function drawParts(back) {   // back=true: chỉ đất đá văng của đòn bổ (sau nhân vật); 'water': chỉ té nước (sau đá phía trước); không có: phần còn lại
  const mode = back === true ? 'back' : back || '';
  for (const q of parts) {
    if ((q.k === 'fxd' ? 'back' : q.k === 'drop' || q.k === 'ripple' || (q.k === 'fx' && WFX_RE.test(q.nm)) ? 'water' : '') !== mode) continue;
    const u = q.l / q.m, x = q.x - camX;
    if (q.k === 'wind') { ctx.strokeStyle = '#eef4ff'; ctx.globalAlpha = QH.wind * (1 - u); ctx.lineWidth = 2.5 * (1 - u) + 0.5; ctx.beginPath(); ctx.moveTo(x, q.y); ctx.lineTo(x + q.dx * q.len, q.y + q.dy * q.len); ctx.stroke(); }
    if (q.k === 'spark') { ctx.strokeStyle = q.c; ctx.globalAlpha = 1 - u; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.moveTo(x, q.y); ctx.lineTo(x - q.vx * 0.025, q.y - q.vy * 0.025); ctx.stroke(); }
    else if (q.k === 'blood') {   // giọt máu đang bay: kéo dài theo hướng bay
      const m = S.blooddrop, im = IMG.blooddrop && IMG.blooddrop.img, ang = Math.atan2(q.vy, q.vx);
      ctx.save(); ctx.translate(x, q.y); ctx.rotate(ang); ctx.globalAlpha = 1;
      if (m && im) { const i = Math.floor(q.v * m.count), sc = q.r / 5 * (m.sc || 0.25); ctx.drawImage(im, (i % m.cols) * m.cell, Math.floor(i / m.cols) * m.cellH, m.cell, m.cellH, -m.anchor[0] * sc, -m.anchor[1] * sc, m.cell * sc, m.cellH * sc); }
      else { const st = 1 + Math.min(1.2, Math.hypot(q.vx, q.vy) / 500); ctx.fillStyle = '#7d1622'; ctx.beginPath(); ctx.ellipse(0, 0, q.r * st, q.r / Math.sqrt(st), 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); }
    else if (q.k === 'ink') { ctx.globalAlpha = 1 - u * u; ctx.fillStyle = '#7d1622'; ctx.beginPath(); ctx.ellipse(x, q.y, q.r * (q.vy === 0 ? 1.8 : 1), q.r * (q.vy === 0 ? 0.5 : 1), 0, 0, Math.PI * 2); ctx.fill(); }
    else if (q.k === 'ring') { ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 6 * (1 - u); ctx.beginPath(); ctx.arc(x, q.y, q.r * (0.3 + u), 0, Math.PI * 2); ctx.stroke(); }
    else if (q.k === 'fxs' || q.k === 'fxd') {   // effect bổ mạnh: vệt sáng (cộng sáng, lật theo hướng Nam) / đất đá văng
      const nm = q.k === 'fxs' ? 'fxstrike' : 'fxsmash', m = S[nm], f = q.k === 'fxs' ? Math.min(q.f || 0, 17) : Math.min(17, Math.floor(u * 18));
      const y = q.k === 'fxs' ? GROUND + bobAt(q.x) - q.h + 2 : q.y;
      ctx.save(); ctx.translate(x, y); ctx.scale((q.face || 1) * q.sc, q.sc); ctx.globalAlpha = q.a || 1;
      if (q.k === 'fxs') ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(IMG[nm].img, (f % m.cols) * m.cell, Math.floor(f / m.cols) * m.cellH, m.cell, m.cellH, -m.anchor[0], -m.anchor[1], m.cell, m.cellH); ctx.restore();
    }
    else if (q.k === 'fx') {
      if (q.l < 0) continue;   // chưa tới lúc hiện (bọt: hiện ra sau khi sóng vỡ)
      const m = S[q.nm], im = IMG[q.nm], t = u * (m.count - 1), fi = Math.min(m.count - 1, Math.floor(t)), fr = t - fi;
      const drawn = m.count >= 24 || fxDrawn(q.nm);   // sheet vẽ sẵn đoạn tan -> chỉ cần mờ nhẹ ở cuối
      const A = drawn ? (u < 0.85 ? 1 : (1 - u) / 0.15) : u < 0.45 ? 1 : Math.pow(1 - (u - 0.45) / 0.55, 1.3);           // mờ dần
      const soft = drawn ? 0 : Math.min(1, Math.max(0, (u - 0.4) / 0.45));              // nhoè dần như khói tan
      const gr = fxDrawn(q.nm) ? 0.04 : 0.18, sx = q.sc * (1 + gr * u), sy = (q.scy || q.sc) * (1 + (fxDrawn(q.nm) ? 0 : 0.08) * u), dx = (q.fl === -1 ? -x : x) - m.anchor[0] * sx, dy = q.y - m.anchor[1] * sy;
      if (q.fl === -1) { ctx.save(); ctx.scale(-1, 1); }
      const bt = q.bt || 0;   // sóng đi qua máu: phủ thêm lớp màu máu (trộn với màu nước của sóng)
      const cell = (src, f, a) => {   // sheet đã xếp gọn (m.fr): chỉ vẽ phần có hình của khung, đặt đúng chỗ cũ trong ô
        const r = a > 0.01 && fxRect(m, f); if (!r) return; const [X, Y, w, h, ox, oy] = r;
        const ex = dx + ox * sx, ey = dy + oy * sy; ctx.globalAlpha = a; ctx.drawImage(src, X, Y, w, h, ex, ey, w * sx, h * sy); if (bt > 0.02) bloodTint(src, X, Y, w, h, ex, ey, w * sx, h * sy, a * bt);
      };
      const nx = Math.min(m.count - 1, fi + 1);
      const qa = q.a ?? 1;
      cell(im.img, fi, qa * A * (1 - soft) * (1 - fr * 0.5)); cell(im.img, nx, qa * A * (1 - soft) * fr);
      cell(im.soft, fi, A * soft * 0.9 * (1 - fr * 0.5)); cell(im.soft, nx, A * soft * 0.9 * fr);
      if (q.fl === -1) ctx.restore();
    }
    else if (q.k === 'puff') { if (q.l < 0) continue; const r = q.r * (1 + (q.g - 1) * Math.sqrt(u)), a = 0.32 * Math.pow(1 - u, 1.5) * Math.min(1, q.l * 10);
      const gr = ctx.createRadialGradient(x, q.y, 0, x, q.y, r); gr.addColorStop(0, `rgba(214,198,166,${a})`); gr.addColorStop(0.55, `rgba(190,176,150,${a * 0.55})`); gr.addColorStop(1, 'rgba(180,168,145,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.fillRect(x - r, q.y - r, r * 2, r * 2); }
    else if (q.k === 'pebble') { ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.fillStyle = '#5b4636'; ctx.beginPath(); ctx.arc(x, q.y, q.r, 0, Math.PI * 2); ctx.fill(); }
    else if (q.k === 'drop') { ctx.globalAlpha = 0.9 * (1 - u); ctx.fillStyle = '#e8fbff'; ctx.beginPath(); ctx.arc(x, q.y, q.r * (1 - u * 0.5), 0, Math.PI * 2); ctx.fill(); }
    else if (q.k === 'ripple') { if (q.l < 0) continue; ctx.globalAlpha = 0.7 * (1 - u); ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(x, q.y, q.r * (0.5 + u * 1.6), q.r * 0.18 * (0.5 + u), 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (q.k === 'dust') { ctx.globalAlpha = 0.45 * (1 - u); ctx.fillStyle = '#cdb894'; ctx.beginPath(); ctx.arc(x, q.y, q.r * (0.6 + u), 0, Math.PI * 2); ctx.fill(); }
    else if (q.k === 'text') { ctx.globalAlpha = 1 - u * u; ctx.font = `800 ${q.size}px ${FONT_T}`; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,12,10,.8)'; ctx.strokeText(q.s, x, q.y); ctx.fillStyle = q.c; ctx.fillText(q.s, x, q.y); }
    else if (q.k === 'warn') { ctx.globalAlpha = 1 - u; const r = 16 + 10 * Math.sin(u * Math.PI); ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.25 : r, a = (i * Math.PI) / 4 + u; ctx.lineTo(x + Math.cos(a) * rr, q.y + Math.sin(a) * rr); } ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
function initPetals() {
  petals = [];
  for (let i = 0; i < 26; i++) petals.push({ x: rand(0, W), y: rand(0, H), vx: rand(-60, -20), vy: rand(25, 60), r: rand(3, 6), rot: rand(0, 6), sp: rand(-3, 3), ph: rand(0, 6), c: ['#9fd36a', '#6fbf5a', '#d8f0a0', '#f2e6a8'][i % 4] });
}
function drawPetals(dt) {
  for (const p of petals) {
    p.x += (p.vx + Math.sin(clock * 1.5 + p.ph) * 30) * dt; p.y += p.vy * dt; p.rot += p.sp * dt;
    if (p.y > H + 10) { p.y = -10; p.x = rand(0, W + 200); } if (p.x < -20) p.x = W + 20;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.sin(clock * 3 + p.ph)) * 0.7 + 0.3);
    ctx.fillStyle = p.c; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.6, p.r, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function rays() {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const x = 760 + i * 150 + Math.sin(clock * 0.3 + i) * 30, a = 0.07 + 0.03 * Math.sin(clock * 0.5 + i * 2);
    const g = ctx.createLinearGradient(x, 0, x - 380, GROUND); g.addColorStop(0, `rgba(255,236,190,${a})`); g.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + 70 + i * 10, -10); ctx.lineTo(x - 330, GROUND); ctx.lineTo(x - 480, GROUND); ctx.fill();
  }
  ctx.restore();
}
let PORT = null;
function hud() {
  ctx.save();
  ctx.fillStyle = 'rgba(12,18,15,.5)'; roundRect(70, 30, 330, 46, 10); ctx.fill();
  const bw = 290, hpw = (bw * P.hp) / P.maxhp;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(100, 40, bw, 16);
  ctx.fillStyle = P.hp <= 3 ? '#ff4a3a' : '#d8282a'; ctx.fillRect(100, 40, hpw, 16);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(100, 40, hpw, 5);
  ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 2; ctx.strokeRect(100, 40, bw, 16);
  ctx.font = `700 13px ${FONT_U}`; ctx.fillStyle = '#efe6d2'; ctx.textAlign = 'left'; ctx.fillText(`${P.hp}/${P.maxhp}`, 122, 70);
  if (!PORT) {   // khung chân dung (cắt tròn + 2 viền) vẽ sẵn 1 lần, mỗi khung chỉ dán lại
    const [c, g] = mk(104, 104); g.translate(52 - 66, 52 - 58);
    g.save(); g.beginPath(); g.arc(66, 58, 44, 0, Math.PI * 2); g.fillStyle = '#8fb6b0'; g.fill(); g.clip();
    if (IMG.portrait) g.drawImage(IMG.portrait, 22, 14, 88, 88); g.restore();
    g.beginPath(); g.arc(66, 58, 44, 0, Math.PI * 2); g.lineWidth = 5; g.strokeStyle = '#c99a4a'; g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#2a1c10'; g.beginPath(); g.arc(66, 58, 47, 0, Math.PI * 2); g.stroke(); PORT = c;
  }
  ctx.drawImage(PORT, 66 - 52, 58 - 52);
  ctx.textAlign = 'right'; ctx.font = `700 15px ${FONT_U}`; ctx.fillStyle = '#efe6d2';
  ctx.fillStyle = 'rgba(12,18,15,.55)'; roundRect(W - 262, 20, 240, 62, 10); ctx.fill();
  ctx.fillStyle = '#efe6d2'; ctx.fillText('Điểm', W - 196, 44); ctx.font = `900 28px ${FONT_T}`; ctx.fillText(String(score), W - 38, 50);
  ctx.font = `600 13px ${FONT_U}`; ctx.fillStyle = '#a9b3a3'; ctx.fillText(`Kỷ lục ${best}`, W - 38, 72);
  if (P.combo >= 2) {
    const k = clamp(P.comboT / 1.8, 0, 1);
    ctx.globalAlpha = k; ctx.textAlign = 'left'; ctx.font = `900 ${40 + Math.min(P.combo, 20)}px ${FONT_T}`; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,10,8,.7)';
    ctx.strokeText(P.combo + ' đòn', 30, 150); ctx.fillStyle = '#ffd98a'; ctx.fillText(P.combo + ' đòn', 30, 150); ctx.globalAlpha = 1;
  }
  const boss = enemies.find((e) => e.boss && e.state !== 'dead');
  if (boss) {
    const w = 560, x = (W - w) / 2, y = H - 54;
    ctx.fillStyle = 'rgba(12,8,8,.65)'; roundRect(x - 14, y - 30, w + 28, 52, 10); ctx.fill();
    ctx.font = `800 16px ${FONT_T}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd8c8'; ctx.fillText(boss.T && boss.T.name || 'Thủ lĩnh Hắc Ảnh', W / 2, y - 10);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x, y, w, 10); ctx.fillStyle = '#e0412b'; ctx.fillRect(x, y, (w * boss.hp) / boss.maxhp, 10);
  }
  if (scene === 'world' && !wave && !lock && state === 'play' && Math.floor(clock * 2) % 2) {
    ctx.font = `800 30px ${FONT_T}`; ctx.textAlign = 'right'; ctx.fillStyle = '#fff1d6'; ctx.strokeStyle = 'rgba(20,12,10,.6)'; ctx.lineWidth = 5;
    ctx.strokeText('Tiến lên ▶', W - 40, H / 2); ctx.fillText('Tiến lên ▶', W - 40, H / 2);
  }
  if (banner) {
    const a = clamp(Math.min(banner.t, 2.6 - banner.t + 0.4) * 2, 0, 1);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,14,12,.55)'; ctx.fillRect(0, 206, W, 108);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff3dc'; ctx.font = `900 48px ${FONT_T}`; ctx.fillText(banner.text, W / 2, 262);
    ctx.font = `600 17px ${FONT_U}`; ctx.fillStyle = '#e8c69a'; ctx.fillText(banner.sub, W / 2, 294); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function overlay(title, lines, sub) {
  ctx.fillStyle = 'rgba(8,12,10,.62)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff3dc'; ctx.font = `900 76px ${FONT_T}`; ctx.fillText(title, W / 2, 290);
  ctx.font = `600 20px ${FONT_U}`; ctx.fillStyle = '#e8d9bd'; lines.forEach((l, i) => ctx.fillText(l, W / 2, 344 + i * 32));
  if (Math.floor(clock * 1.6) % 2 === 0) { ctx.font = `700 22px ${FONT_U}`; ctx.fillStyle = '#ffcf8a'; ctx.fillText(sub, W / 2, 470); }
}
function render(dt) {
  const sx = (Math.random() - 0.5) * shake, sy = (Math.random() - 0.5) * shake;
  ctx.save(); ctx.translate(sx, sy);
  // 2 lớp vẽ tách sẵn: cảnh xa trôi chậm, mặt đường (kèm cỏ/đá/lan can mọc trên nó) trôi theo nhân vật
  if (scene === 'hall') { renderHall(); ctx.restore(); renderTop(dt); return; }
  drawBG4();
  drawLeaves(false);
  drawCrows(0);
  mist();
  drawGrass(false);
  drawKhom(false);
  drawSocs();
  drawFeathers(true);
  drawStains();
  for (const e of enemies) if (!e.carried) shadowE(e);
  shadowE(P);
  drawParts(true);
  drawCrows(1);
  for (const e of enemies) if (e.state === 'dead' && !e.carried) drawEntity(e);
  for (const e of enemies) if (e.state !== 'dead') drawEntity(e);
  drawCNinjas();
  drawEntity(P);
  drawKhom(true);
  drawCrows(2);
  drawFeathers(false);
  drawFront();
  carryHint();
  drawWaterLip();
  drawLeaves(true);
  drawBits(true);
  drawRaftWater();
  drawGrass(true);
  for (const a of arcs) drawArc(a);
  for (const s of shots) shuriken(s.x - camX, GROUND - s.h, s.rot, s.own);
  drawParts();
  drawPetals(dt);
  ctx.restore();
  renderTop(dt);
}
function renderHall() {
  if (IMG.hall) ctx.drawImage(IMG.hall, Math.round(HX - camX), 0); else { ctx.fillStyle = '#3a2416'; ctx.fillRect(0, 0, W, H); }
  drawSeal();
  drawStains();
  for (const e of enemies) shadowE(e);
  shadowE(P);
  drawParts(true);
  for (const e of enemies) if (e.state === 'dead') drawEntity(e);
  for (const e of enemies) if (e.state !== 'dead') drawEntity(e);
  drawEntity(P);
  for (const a of arcs) drawArc(a);
  for (const s of shots) shuriken(s.x - camX, GROUND - s.h, s.rot, s.own);
  drawParts('water'); drawParts();
}
let VIG = null;   // viền tối 4 góc: vẽ sẵn 1 lần
function renderTop(dt) {
  if (!VIG) { const [c, g] = mk(W, H), vg = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,4,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); VIG = c; }
  ctx.drawImage(VIG, 0, 0);
  if (redFlash > 0) { ctx.fillStyle = `rgba(190,20,20,${0.28 * redFlash})`; ctx.fillRect(0, 0, W, H); }
  if (trans) { ctx.fillStyle = `rgba(6,4,3,${clamp(trans.t < TRANS_T ? trans.t / TRANS_T : 2 - trans.t / TRANS_T, 0, 1)})`; ctx.fillRect(0, 0, W, H); }   // chuyển map
  if (state === 'title') {
    ctx.fillStyle = 'rgba(8,12,10,.45)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.font = `900 88px ${FONT_T}`; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(15,8,6,.6)';
    ctx.strokeText('Kiếm Sĩ Rừng Tre', W / 2, 165); ctx.fillStyle = '#fff3dc'; ctx.fillText('Kiếm Sĩ Rừng Tre', W / 2, 165);
    ctx.font = `600 20px ${FONT_U}`; ctx.fillStyle = '#ead9b8';
    ctx.fillText('A / D di chuyển  ·  W nhảy  ·  J chém (combo 3 đòn)  ·  K giữ để đỡ', W / 2, 215);
    if (Math.floor(clock * 1.6) % 2 === 0) { ctx.font = `700 24px ${FONT_U}`; ctx.fillStyle = '#ffcf8a'; ctx.fillText('Nhấn Enter hoặc chạm để bắt đầu', W / 2, 580); }
    if (best) { ctx.font = `600 16px ${FONT_U}`; ctx.fillStyle = '#a9b3a3'; ctx.fillText('Kỷ lục: ' + best, W / 2, 615); }
    ctx.font = `600 16px ${FONT_U}`; ctx.fillStyle = '#d8ccb0'; ctx.fillText(`Chọn màn: phím 1–${MAPS.length} hoặc ↑ ↓, rồi Enter (hoặc bấm vào ô)`, W / 2, 284);
    for (let i = 0; i < MAPS.length; i++) {
      const b = MAPBTN(i), on = i === mapSel;
      ctx.fillStyle = on ? 'rgba(255,207,138,.92)' : 'rgba(20,14,10,.6)'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.lineWidth = 2; ctx.strokeStyle = on ? '#fff3dc' : 'rgba(234,217,184,.5)'; ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.font = `700 19px ${FONT_U}`; ctx.fillStyle = on ? '#2a1a0e' : '#ead9b8'; ctx.fillText(`${i + 1}. ${MAPS[i].name}`, b.x + b.w / 2, b.y + 29);
    }
  } else {
    hud();
    if (state === 'pause') overlay('Tạm dừng', ['Nhấn P để chơi tiếp'], '');
    if (state === 'over') overlay('Bạn đã ngã xuống', [`Điểm: ${score}   ·   Kỷ lục: ${best}`], 'Nhấn Enter hoặc chạm để chơi lại');
    if (state === 'win') overlay('Chiến thắng!', ['Chú đã bị hạ.', `Điểm: ${score}   ·   Kỷ lục: ${best}`], 'Nhấn Enter hoặc chạm để chơi lại');
  }
}

/* ============================================================ loop & input */
let last = 0;
function frame(ts) {
  const dt = Math.min(1 / 30, (ts - last) / 1000 || 0) * (window.DBG ? DBG.ts : 1); last = ts;
  if (HALL_PEND && LATE.hall) { HALL_PEND = false; enterHall(); }
  const lw = state === 'play' && lateWait();
  if (WARMQ.length && (state !== 'play' || lw || !enemies.some((e) => e.state !== 'dead'))) { const nm = WARMQ.shift(); warm((k) => k === nm); }   // đẩy sheet lên GPU từng cái một, chỉ lúc rảnh (màn hình đầu / chờ tải / không có địch) -> không khựng giữa trận
  if (lw) clock += dt;   // chờ tải: đứng cảnh
  else if (state === 'play') update(dt);
  else { clock += dt; if (state === 'title') { camX = (camX + dt * 40) % 4000; } if (state === 'over' || state === 'win') { update(dt * 0.4); } }
  render(dt); if (lw) loadingNote();
  for (const k in pressed) pressed[k] = false;
  requestAnimationFrame(frame);
}
// chọn màn ở màn hình đầu (để test nhanh): 1–5 hoặc ← → rồi Enter, hoặc bấm vào ô
const MAPS = [
  { name: 'Rừng tre', x: 260 },
  { name: 'Cầu gỗ', x: S.bg4 && S.bg4.bridge ? S.bg4.bridge[0] - 300 : 3700 },
  { name: 'Sông', x: S.river ? S.river.pierEnd - 500 : 12000 },
  { name: 'Cá sấu', x: S.river && S.river.rafts.find((r) => r.croc) ? S.river.rafts.find((r) => r.croc).x - 600 : 18400 },   // ngay trước bè cá sấu (ải ninja dưới sông đã qua)
  { name: 'Đại sảnh · Chú', hall: true },
];
let mapSel = 0;
const MAPBTN = (i) => ({ x: W / 2 - 170, y: 298 + i * 52, w: 340, h: 44 });
function goMap(m) {
  if (m.hall) { if (LATE.hall) enterHall(); else HALL_PEND = true; return; }
  P.x = m.x; camX = clamp(m.x - W * 0.42, 0, WORLD_END - W);
  waveIdx = WAVES.findIndex((w) => w.at > m.x + 200); if (waveIdx < 0) waveIdx = WAVES.length;
}
function start() { audioInit(); if (AU.a && AU.a.state === 'suspended') AU.a.resume(); newGame(); if (mapSel) goMap(MAPS[mapSel]); state = 'play'; cv.focus(); }
const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', ArrowDown: 'down', KeyS: 'down', KeyW: 'jump', Space: 'jump', KeyJ: 'attack', KeyZ: 'attack',
  KeyK: 'block', KeyX: 'block', KeyE: 'carry', KeyL: 'carry', ShiftLeft: 'block', Enter: 'start', KeyP: 'pause', Escape: 'pause', KeyM: 'mute' };
function press(k) {
  if (!keys[k] && state === 'play' && (k === 'left' || k === 'right')) { const t = performance.now() / 1000; if (tap.k === k && t - tap.t < DTAP) { P.dashReq = k === 'right' ? 1 : -1; tap.k = ''; } else tap = { k, t }; }
  if (!keys[k]) pressed[k] = true; keys[k] = true;
  if (state === 'title' && (k === 'left' || k === 'right' || k === 'jump' || k === 'down')) mapSel = (mapSel + (k === 'right' || k === 'down' ? 1 : MAPS.length - 1)) % MAPS.length;
  if (k === 'start' && state !== 'play' && state !== 'pause') start();
  if (k === 'pause' && (state === 'play' || state === 'pause')) state = state === 'play' ? 'pause' : 'play';
  if (k === 'mute') AU.muted = !AU.muted;
}
addEventListener('keydown', (e) => { if (state === 'title' && /^(Digit|Numpad)[1-9]$/.test(e.code)) { const i = +e.code.slice(-1) - 1; if (i < MAPS.length) mapSel = i; return; } const k = MAP[e.code]; if (!k) return; if (state !== 'title' || k === 'start') e.preventDefault(); if (e.repeat && k !== 'left' && k !== 'right') return; press(k); });
addEventListener('keyup', (e) => { const k = MAP[e.code]; if (k) keys[k] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
cv.addEventListener('pointerdown', (e) => { if (state === 'title' || state === 'over' || state === 'win') { e.preventDefault();
    if (state === 'title') { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height;
      for (let i = 0; i < MAPS.length; i++) { const b = MAPBTN(i); if (px > b.x && px < b.x + b.w && py > b.y && py < b.y + b.h) mapSel = i; } }
    start(); } else if (state === 'play' && e.pointerType === 'mouse') { pressed.attack = true; } });
// điện thoại nằm ngang: chạm lần đầu -> xin toàn màn hình (Android/Chrome ẩn thanh trình duyệt; iPhone Safari không hỗ trợ -> bỏ qua)
function fullLand() { const d = document.documentElement; if (!TOUCH || document.fullscreenElement || !d.requestFullscreen || !matchMedia('(orientation:landscape)').matches) return; d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); }
cv.addEventListener('pointerdown', fullLand);
const BTN_CARRY = document.querySelector('#touch [data-k="carry"]'), TOUCH = matchMedia('(pointer:coarse)').matches;
if (BTN_CARRY) BTN_CARRY.style.display = 'none';
for (const b of document.querySelectorAll('#touch button')) {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); fullLand(); b.classList.add('on'); if (state !== 'play' && state !== 'pause') start(); press(k); });
  const up = (e) => { e.preventDefault(); b.classList.remove('on'); keys[k] = false; };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault());
}

if (new URLSearchParams(location.search).has('debug')) window.DBG = { ts: 1, get foot() { return { foot: FOOT, gsh: GSH }; }, get cnj() { return CNJ; }, get croc() { return CROC; }, get debris() { return DEBRIS; }, get bits() { return BITS; }, get IMG() { return IMG; }, get S() { return S; }, cellBlit: (...a) => cellBlit(...a), fxRect: (...a) => fxRect(...a), blit: (...a) => blit(...a), get BI() { return BI; }, get latch() { return latch; }, get BIX() { return BIX; }, get pullDone() { return pullDone; }, hall() { trans = null; if (LATE.hall) enterHall(); else HALL_PEND = true; }, get late() { return LATE; }, get ready() { return BOOTED; }, get idle() { return LATE.hall && !WARMQ.length; }, get scene() { return scene; }, spawn: (t, s) => spawnEnemy(t, s), hit: (d) => damagePlayer(d, { x: P.x + P.face * 80, face: -P.face }, true), get P() { return P; }, get enemies() { return enemies; }, get state() { return state; }, get waveIdx() { return waveIdx; }, get shots() { return shots; }, get parts() { return parts; }, get tufts() { return TUFTS; }, get socs() { return SOCS; }, get leaves() { return LEAVES; }, get crows() { return CROWS; }, get feathers() { return FEATHERS; }, feather: (x, y, vx) => dropFeather(x, y, vx), star(i) { starKill(enemies[i], 1); }, kill(i) { hitEnemy(enemies[i], 99, 1, 300, true); }, wf: (x, F) => waterForce(x, F), wb: (x, I, d) => waveBit(x, I, d), bb: (x, I, u) => bloodBurst(x, I, u), wnNear: (x, f) => wnNear(x, f), krc() { const e = CROC, o = e && krCorpse(e); return o ? { ox: o.x, box: wnCorpseBox(o), spot: krEatSpot(e, o), ok: [crocOk(wnCorpseBox(o)[0] - 352), crocOk(wnCorpseBox(o)[0] + 352)] } : null; }, set spots(v) { SOC_SPOTS = v; SOCS = []; }, get spots() { return SOC_SPOTS; }, soc(x) { const s = mkSoc(x); SOCS.push(s); return s; }, get cam() { return camX; }, set cam(v) { camX = v; }, go(x) { P.x = x; camX = clamp(x - W * 0.42, 0, WORLD_END - W); enemies = []; wave = null; lock = null; waveIdx = WAVES.findIndex(w => w.at > x + 200); if (waveIdx < 0) waveIdx = WAVES.length; } };

/* ============================================================ boot */
// Tải theo đợt: đợt đầu chỉ những gì rừng + cầu cần (vào game sớm, ~1/2 dung lượng). Sông (Nam bơi / bám bè, ninja nước, cá sấu, 3 ninja kéo bè)
// và đại sảnh tải ngầm ngay sau khi vào game, giải mã ngoài luồng chính (img.decode) rồi đẩy lên GPU từng sheet một mỗi khung hình.
// Nếu người chơi tới gần sông / vào sảnh mà chưa tải xong: dừng cảnh, hiện "Đang tải…" (chọn màn Sông / Đại sảnh ngay từ đầu).
const RIVER_LATE = new Set(['swim', 'cling', 'namgo', 'namstop', 'wninja', 'wninja2', 'prhit', 'nngo', 'nnstop', 'nnturn', 'wndeath2', 'wndeath3', 'wndeath4', 'wnraftfall', 'wnraftdie', 'namwj', 'namwj2', 'namwf']);   // krxe / krngam: theo regex kr[a-z]+
const lateOf = (nm) => (HALL_ONLY.has(nm) ? 'hall' : RIVER_LATE.has(nm) || /^(kr[a-z]+|cn[A-C][a-z]+|fxbw[SMLR]\d)$/.test(nm) ? 'river' : null);
const LATE = { river: false, hall: false }, WARMQ = []; let HALL_PEND = false, BOOTED = false;
async function loadSheet(nm) {
  if (nm.startsWith('tuft')) { IMG[nm] = { img: await loadImg(`assets/${nm}.png`) }; return; }
  const m = S[nm], img = m.anims && m.pages ? null : await loadImg(`assets/${nm}${m.fr ? '.a0' : ''}.webp`);   // hiệu ứng đã xếp gọn: 1 trang .a0
  IMG[nm] = m.anims ? (m.pages ? { pg: await Promise.all([...Array(m.pages).keys()].map((k) => loadImg(`assets/${nm}.${m.fr ? 'a' : 'p'}${k}.webp`))), ph: m.ph } : { img }) : S[nm].raw ? { img } : S[nm].tinted ? { img, soft: S[nm].count >= 24 || fxDrawn(nm) ? null : await loadImg(`assets/${nm}_soft.webp`) }   // khói ám màu sẵn: dùng thẳng ảnh (không canvas -> iPhone không mất hình); sheet tự vẽ đoạn tan không cần bản nhoè
    : { img: tintFx(img), soft: tintFx(await loadImg(`assets/${nm}_soft.webp`)) };
}
const decodeImgs = (L) => Promise.all(L.filter((i) => i && i.decode).map((i) => i.decode().catch(() => {})));
async function loadLate(names) {
  const retry = async (f) => { for (let k = 0; ; k++) { try { return await f(); } catch (e) { if (k >= 4) throw e; await new Promise((r) => setTimeout(r, 1500 * (k + 1))); } } };
  for (const g of ['river', 'hall']) {
    const L = names.filter((nm) => lateOf(nm) === g);
    await Promise.all(L.map((nm) => retry(() => loadSheet(nm))));
    if (g === 'hall') { if (S.hall) IMG.hall = await retry(() => loadImg('assets/' + S.hall.img)); for (const nm of ['bi', 'bigbi', 'chu']) if (S[nm]) buildFoot(nm); for (const nm of ['bi', 'bigbi']) if (S[nm]) buildGsh(nm); }
    await decodeImgs(L.flatMap((nm) => (IMG[nm].pg ? IMG[nm].pg : [IMG[nm].img, IMG[nm].soft])));   // giải mã ngoài luồng chính
    if (!WEBKIT && window.createImageBitmap) for (const nm of L) {   // Chrome/Android: đổi trang sang ImageBitmap ngay (giải mã ngoài luồng chính, giữ luôn) -> lúc vẽ lần đầu không phải giải mã lại
      const im = IMG[nm]; if (im.pg) for (let k = 0; k < im.pg.length; k++) if (!(im.pg[k] instanceof ImageBitmap)) { try { im.pg[k] = await createImageBitmap(im.pg[k]); } catch (e) { /* giữ ảnh thường */ } }
    }
    if (g === 'river') WARMQ.push(...L);   // (sảnh: đẩy lên GPU lúc vào sảnh như cũ)
    LATE[g] = true;
  }
}
function lateWait() {   // đang cần ảnh chưa tải xong? (bấm chơi sớm: chờ đẩy nốt sheet đợt đầu lên GPU, có chữ "Đang tải…")
  if (WARMQ.some((nm) => !lateOf(nm))) return true;
  if (!LATE.hall && (HALL_PEND || trans)) return true;
  return (!LATE.river || WARMQ.some((nm) => lateOf(nm) === 'river')) && scene === 'world' && !!RV && camX + W > RV.pierEnd - 2500;
}
function loadingNote() {
  ctx.save(); ctx.fillStyle = 'rgba(20,35,30,0.75)'; ctx.fillRect(W / 2 - 130, H / 2 - 30, 260, 60);
  ctx.fillStyle = '#efe6d2'; ctx.font = `600 22px ${FONT_U}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Đang tải…', W / 2, H / 2); ctx.restore();
}
(async () => {
  ctx.fillStyle = '#20352f'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#efe6d2'; ctx.font = `600 22px ${FONT_U}`; ctx.textAlign = 'center'; ctx.fillText('Đang tải…', W / 2, H / 2);
  try { await Promise.race([Promise.all([document.fonts.load(`900 40px "Noto Serif"`), document.fonts.load(`600 16px "Be Vietnam Pro"`)]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* phông dự phòng */ }
  const names = Object.keys(S).filter((k) => S[k].cell), first = names.filter((nm) => !lateOf(nm));
  let n = 0;
  await Promise.all(first.map(async (nm) => { await loadSheet(nm); n++;
    ctx.fillStyle = '#20352f'; ctx.fillRect(0, H / 2 - 40, W, 80); ctx.fillStyle = '#efe6d2'; ctx.fillText(`Đang tải nhân vật ${n}/${first.length}…`, W / 2, H / 2); }));
  await Promise.all([   // ảnh nền, bè... tải song song (trước đây lần lượt từng cái)
    loadImg('assets/portrait.png').then((i) => { IMG.portrait = i; }, () => { IMG.portrait = null; }),
    Promise.all(S.bg4.tiles.map(([f]) => loadImg('assets/' + f))).then((a) => { BG.tiles = a; }),
    S.bg4.front && loadImg('assets/' + S.bg4.front[0]).then((i) => { BG.front = i; }),
    S.leaves && loadImg('assets/' + S.leaves.img).then((i) => { IMG.leaves = i; }),
    S.raftbits && loadImg('assets/raftbits.webp').then((i) => { IMG.raftbits = i; }),   // mảnh bè vỡ trôi (build_debris.py)
    S.longqua && loadImg('assets/' + S.longqua.img).then((i) => { IMG.longqua = i; }),
    S.bg4.water && Promise.all(S.bg4.water.map(([f]) => loadImg('assets/' + f))).then((a) => { BG.water = a; }),
    ...(S.river ? [...S.river.rafts.map((r) => r.nm), ...(S.river.front ? ['rivfront'] : []), ...(S.cnrope ? ['cnrope'] : [])].map((nm) => loadImg('assets/' + nm + '.webp').then((i) => { IMG[nm] = i; })) : []),
  ]);
  for (const nm of ['hero', 'ninja', 'elite', 'cqua']) if (S[nm]) buildFoot(nm);
  ctx.fillStyle = '#20352f'; ctx.fillRect(0, H / 2 - 40, W, 80); ctx.fillStyle = '#efe6d2'; ctx.fillText('Đang chuẩn bị hình…', W / 2, H / 2);
  await decodeImgs(first.flatMap((nm) => (IMG[nm].pg ? IMG[nm].pg : [IMG[nm].img, IMG[nm].soft])));   // giải mã song song ngoài luồng chính trước
  WARMQ.push(...['hero', 'ninja', 'elite', 'thrower'].filter((nm) => IMG[nm]), ...Object.keys(IMG).filter((nm) => !lateOf(nm)));   // đẩy dần lên GPU trong lúc ở màn hình đầu (từng sheet mỗi khung) -> vào trận không khựng
  initGrass(); initKhom(); initPetals(); newGame(); camX = 0;
  requestAnimationFrame(frame); BOOTED = true;
  loadLate(names);
})().catch((err) => { ctx.fillStyle = '#300'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.fillText('Lỗi tải tài nguyên: ' + err, W / 2, H / 2); });
}

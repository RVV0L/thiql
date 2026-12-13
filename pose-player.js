// pose-player.js — يرسم حركة التمرين كشخصية متحركة بستايل "ثقل"
// الاستخدام: const p = new PosePlayer(canvas, data); p.play();
// data = { fps, frames: [[x,y, x,y, ...13 نقطة], ...] }  (إحداثيات 0..1)

// ترتيب النقاط: 0 رأس، 1 كتف يسار، 2 كتف يمين، 3 كوع يسار، 4 كوع يمين،
// 5 رسغ يسار، 6 رسغ يمين، 7 ورك يسار، 8 ورك يمين، 9 ركبة يسار، 10 ركبة يمين، 11 كاحل يسار، 12 كاحل يمين
const POSE_IDS = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
const BONES_FAR = [[1, 3], [3, 5], [7, 9], [9, 11]];          // الجهة اليسار (أبعد) أخفت
const BONES_NEAR = [[2, 4], [4, 6], [8, 10], [10, 12]];
const TORSO = [1, 2, 8, 7];

class PosePlayer {
  constructor(canvas, data, opts = {}) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.o = Object.assign({ color: '#2f7bff', glow: '#6ba5ff', far: '#3a4a66', bg: null, width: 9, speed: 1 }, opts);
    this.raf = 0; this.t0 = 0;
    this.setData(data);
  }
  setData(data) {
    this.d = data;
    // صندوق يحيط بكل الإطارات عشان الشخصية ما تتحرك من مكانها
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
    for (const f of data.frames) for (let i = 0; i < f.length; i += 2) {
      x0 = Math.min(x0, f[i]); x1 = Math.max(x1, f[i]);
      y0 = Math.min(y0, f[i + 1]); y1 = Math.max(y1, f[i + 1]);
    }
    this.box = { x0, y0, w: Math.max(x1 - x0, .01), h: Math.max(y1 - y0, .01) };
    this.draw(0);
  }
  pt(f, i, s, ox, oy) {
    return [ox + (f[i * 2] - this.box.x0) * s, oy + (f[i * 2 + 1] - this.box.y0) * s];
  }
  draw(idx) {
    const { ctx, c, o, d } = this, f = d.frames[idx | 0];
    if (!f) return;
    const dpr = window.devicePixelRatio || 1, W = c.clientWidth * dpr, H = c.clientHeight * dpr;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    ctx.clearRect(0, 0, W, H);
    if (o.bg) { ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H); }
    // نسبة الفيديو الأصلي (عشان ما تنضغط الشخصية)
    const ar = d.aspect || 1, pad = .12;
    const s = Math.min(W * (1 - 2 * pad) / (this.box.w * ar), H * (1 - 2 * pad) / this.box.h);
    const sx = s * ar, ox = (W - this.box.w * sx) / 2, oy = (H - this.box.h * s) / 2;
    const P = i => [ox + (f[i * 2] - this.box.x0) * sx, oy + (f[i * 2 + 1] - this.box.y0) * s];
    const lw = o.width * dpr * Math.min(W, H) / 300;
    ctx.lineCap = ctx.lineJoin = 'round';

    // ظل على الأرض
    const floor = Math.max(P(11)[1], P(12)[1]) + lw;
    const g = ctx.createRadialGradient(W / 2, floor, 0, W / 2, floor, W * .3);
    g.addColorStop(0, 'rgba(47,123,255,.25)'); g.addColorStop(1, 'rgba(47,123,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, floor - lw * 2, W, lw * 4);

    const line = (bones, col, glow, w) => {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.shadowColor = glow; ctx.shadowBlur = glow ? lw * 1.6 : 0;
      ctx.beginPath();
      for (const [a, b] of bones) { const A = P(a), B = P(b); ctx.moveTo(...A); ctx.lineTo(...B); }
      ctx.stroke();
    };
    line(BONES_FAR, o.far, null, lw * .85);
    // الجذع
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(47,123,255,.18)'; ctx.strokeStyle = o.color; ctx.lineWidth = lw * .7;
    ctx.beginPath(); TORSO.forEach((i, k) => k ? ctx.lineTo(...P(i)) : ctx.moveTo(...P(i))); ctx.closePath(); ctx.fill(); ctx.stroke();
    line(BONES_NEAR, o.color, o.glow, lw);
    // المفاصل
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff';
    for (const i of [3, 4, 5, 6, 9, 10, 11, 12]) { const [x, y] = P(i); ctx.beginPath(); ctx.arc(x, y, lw * .28, 0, 7); ctx.fill(); }
    // الرأس
    const sh = [(P(1)[0] + P(2)[0]) / 2, (P(1)[1] + P(2)[1]) / 2], hd = P(0);
    const neck = [sh[0] + (hd[0] - sh[0]) * .35, sh[1] + (hd[1] - sh[1]) * .35];
    ctx.strokeStyle = o.color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(...neck); ctx.stroke();
    ctx.fillStyle = o.color; ctx.shadowColor = o.glow; ctx.shadowBlur = lw * 1.6;
    ctx.beginPath(); ctx.arc(hd[0], hd[1], lw * 1.5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }
  play() {
    cancelAnimationFrame(this.raf); this.t0 = performance.now();
    const n = this.d.frames.length, fps = this.d.fps || 30;
    const tick = now => {
      this.draw(((now - this.t0) / 1000 * fps * this.o.speed) % n);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  stop() { cancelAnimationFrame(this.raf); }
}
window.PosePlayer = PosePlayer; window.POSE_IDS = POSE_IDS;

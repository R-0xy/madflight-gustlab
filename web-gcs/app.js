/* madflight-gustlab · Minimal Bilingual Web Serial GCS (UX / DX / AX) */
(() => {
  'use strict';

  // 1. Minimal Bilingual Dictionary (EN / 简体中文)
  const I18N = {
    en: {
      title: 'madflight · Flight Studio',
      tabLive: 'Live', tabConsole: 'Console',
      sim: 'Sim', live: 'USB',
      connect: 'Connect', disconnect: 'Disconnect',
      roll: 'Roll', pitch: 'Pitch', yaw: 'Yaw',
      m1: 'M1', m2: 'M2', m3: 'M3', m4: 'M4',
      stepTitle: 'Step', duelTitle: 'Gust Duel',
      chSp: 'Target', chAct: 'Gyro', chAng: 'Angle', chI: 'ESO FF', chZ2: 'Disturbance',
      pause: 'Pause', resume: 'Resume',
      controller: 'Controller',
      wc: 'Bandwidth ωc', wo: 'Observer ωo', b0: 'Gain b₀', kff: 'Feedforward kff',
      kp: 'Proportional P', ki: 'Integral I', kd: 'Derivative D', ang: 'Angle Gain',
      apply: 'Apply', save: 'Save',
      experiments: 'Experiments',
      gustOnecos: '1-Cosine Gust', gustStep: 'Step Gust', gustDryden: 'Dryden Wind',
      gust: 'Inject Gust', step: 'Step +15°', duel: 'PID vs ADRC',
      peak: 'Peak', rms: 'RMS',
      exportCsv: 'Export CSV', clear: 'Clear', estop: 'E-Stop', send: 'Send',
      cliPh: 'CLI command...',
    },
    zh: {
      title: 'madflight · 飞控调参台',
      tabLive: '实时', tabConsole: '终端',
      sim: '仿真', live: '串口',
      connect: '连接串口', disconnect: '断开',
      roll: '横滚', pitch: '俯仰', yaw: '偏航',
      m1: 'M1', m2: 'M2', m3: 'M3', m4: 'M4',
      stepTitle: '阶跃', duelTitle: '阵风对比',
      chSp: '目标', chAct: '角速率', chAng: '姿态角', chI: 'ESO 前馈', chZ2: '扰动观测',
      pause: '暂停', resume: '继续',
      controller: '控制器',
      wc: '带宽 ωc', wo: '观测器 ωo', b0: '增益 b₀', kff: '前馈系数 kff',
      kp: '比例 P', ki: '积分 I', kd: '微分 D', ang: '外环增益',
      apply: '应用', save: '保存',
      experiments: '实验',
      gustOnecos: '1-余弦阵风', gustStep: '阶跃阵风', gustDryden: 'Dryden 湍流',
      gust: '注入阵风', step: '阶跃 +15°', duel: 'PID / ADRC 对比',
      peak: '峰值', rms: '均方根',
      exportCsv: '导出 CSV', clear: '清屏', estop: '急停', send: '发送',
      cliPh: '输入 CLI 指令...',
    }
  };

  // 2. Pure Physics & Controller Core (matches firmware LadrcCore.h & PidGizmoBASIC)
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const randn = () => {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  function makePlant() {
    return {
      t: 0, phase: 0, angle: [0, 0, 0], rate: [0, 0, 0], uAct: [0, 0, 0],
      iTerm: [0, 0, 0], errPrev: [0, 0, 0], dFilt: [0, 0, 0],
      z1: [0, 0, 0], z2: [0, 0, 0], uPrev: [0, 0, 0], yPrev: [0, 0, 0], adrcDFilt: [0, 0, 0],
      gustType: 'onecos', gustAmp: 1200, gustActive: false, gustStart: 0, gustDur: 1.5,
      dryden: 0, currentGust: [0, 0, 0],
      stepActive: false, stepAxis: 0, stepAmp: 0, stepEnd: 0,
    };
  }

  function stepPlant(pl, dt, ctl, p, noiseStd = 0.5) {
    const bTrue = [18500, 17800, 9500], damp = [1.8, 1.8, 1.2], tauM = 0.018;

    let gustRoll = 0;
    if (pl.gustActive) {
      const el = pl.t - pl.gustStart;
      if (pl.gustType === 'step') {
        if (el <= 2.0) gustRoll = pl.gustAmp * (1 - Math.exp(-el / 0.04));
        else pl.gustActive = false;
      } else if (pl.gustType === 'onecos') {
        if (el <= pl.gustDur) gustRoll = 0.5 * pl.gustAmp * (1 - Math.cos(2 * Math.PI * el / pl.gustDur));
        else pl.gustActive = false;
      } else {
        const tauD = 0.25;
        pl.dryden += (-pl.dryden + 1.45 * pl.gustAmp * randn() * Math.sqrt(2 * tauD / dt)) * (dt / tauD) * 0.12;
        gustRoll = clamp(pl.dryden, -pl.gustAmp * 1.4, pl.gustAmp * 1.4);
      }
    } else if (pl.gustType === 'dryden') {
      pl.dryden *= Math.exp(-dt / 0.15);
      gustRoll = pl.dryden;
    }
    pl.currentGust = [gustRoll, gustRoll * 0.35, gustRoll * 0.12];

    if (pl.stepActive && pl.t >= pl.stepEnd) { pl.stepActive = false; pl.stepAmp = 0; }

    const sp = [0, 0, 0], I = [0, 0, 0], U = [0, 0, 0], G = [0, 0, 0], Z2 = [0, 0, 0];
    for (let ax = 0; ax < 3; ax++) {
      const y = pl.rate[ax] + noiseStd * randn();
      G[ax] = y;
      const tgt = (pl.stepActive && ax === pl.stepAxis) ? pl.stepAmp : 0;
      const rateSp = ax < 2 ? clamp(p.ang * (tgt - pl.angle[ax]), -300, 300) : 0;
      sp[ax] = rateSp;

      if (ctl === 'BASIC') {
        const kp = 0.032029e-3 * p.kp, ki = 0.244381e-3 * p.ki, kd = ax === 2 ? 0 : 0.000529e-3 * p.kd;
        const err = rateSp - y;
        pl.iTerm[ax] = clamp(pl.iTerm[ax] + ki * err * dt, -0.15, 0.15);
        const dRaw = kd * (err - pl.errPrev[ax]) / dt;
        pl.dFilt[ax] += (1 - Math.exp(-2 * Math.PI * 30 * dt)) * (dRaw - pl.dFilt[ax]);
        pl.errPrev[ax] = err;
        I[ax] = pl.iTerm[ax];
        U[ax] = clamp(kp * err + pl.iTerm[ax] + pl.dFilt[ax], -0.85, 0.85);
      } else {
        const wc = ax === 2 ? p.wc * 0.65 : p.wc;
        const wo = ax === 2 ? p.wo * 0.65 : p.wo;
        const b0 = ax === 2 ? p.b0 * 0.5 : p.b0;
        const z1p = pl.z1[ax] + dt * (pl.z2[ax] + b0 * pl.uPrev[ax]);
        const beta = Math.exp(-wo * dt);
        const innov = y - z1p;
        pl.z1[ax] = z1p + (1 - beta * beta) * innov;
        pl.z2[ax] = clamp(pl.z2[ax] + ((1 - beta) * (1 - beta) / dt) * innov, -0.35 * b0 * 1.5, 0.35 * b0 * 1.5);
        const uP = (wc * (rateSp - pl.z1[ax])) / b0;
        const uDist = clamp((-p.kff * pl.z2[ax]) / b0, -0.35, 0.35);
        const kd = ax === 2 ? 0 : 0.000529e-3 * 8;
        pl.adrcDFilt[ax] += (1 - Math.exp(-2 * Math.PI * 35 * dt)) * (-kd * (y - pl.yPrev[ax]) / dt - pl.adrcDFilt[ax]);
        pl.yPrev[ax] = y;
        U[ax] = clamp(uP + uDist + pl.adrcDFilt[ax], -0.85, 0.85);
        pl.uPrev[ax] = U[ax];
        I[ax] = uDist;
        Z2[ax] = pl.z2[ax];
      }

      pl.uAct[ax] += (U[ax] - pl.uAct[ax]) * (dt / tauM);
      pl.rate[ax] += (bTrue[ax] * pl.uAct[ax] - damp[ax] * pl.rate[ax] + pl.currentGust[ax]) * dt;
      pl.angle[ax] = ax === 2 ? ((pl.angle[ax] + pl.rate[ax] * dt + 540) % 360 - 180)
        : clamp(pl.angle[ax] + pl.rate[ax] * dt, -75, 75);
    }

    pl.t += dt;
    pl.phase += dt * 42;
    const thr = 0.45;
    return {
      t: Math.round(pl.t * 1000), rpy: [...pl.angle], g: G, sp, i: I, z2: Z2, u: U,
      m: [
        clamp(thr - U[0] - U[1] - U[2], 0.05, 1),
        clamp(thr - U[0] + U[1] + U[2], 0.05, 1),
        clamp(thr + U[0] - U[1] + U[2], 0.05, 1),
        clamp(thr + U[0] + U[1] - U[2], 0.05, 1),
      ],
      gust: pl.currentGust[0], phase: pl.phase, ctl,
    };
  }

  function simulateDuel(params, gustType) {
    const dt = 0.001, steps = 3000;
    const run = ctl => {
      const pl = makePlant();
      pl.gustType = gustType; pl.gustAmp = 1200; pl.gustActive = true; pl.gustStart = 0.25; pl.gustDur = 1.4;
      let peak = 0, sq = 0;
      for (let i = 0; i < steps; i++) {
        const a = Math.abs(stepPlant(pl, dt, ctl, params, 0).rpy[0]);
        if (a > peak) peak = a;
        sq += a * a;
      }
      return { peak, rms: Math.sqrt(sq / steps) };
    };
    const pid = run('BASIC'), adrc = run('ADRC');
    return {
      pid, adrc,
      peakDrop: ((1 - adrc.peak / Math.max(1e-6, pid.peak)) * 100).toFixed(1),
      rmsDrop: ((1 - adrc.rms / Math.max(1e-6, pid.rms)) * 100).toFixed(1),
    };
  }

  // 3. Single Clean Store
  const initLang = () => {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'zh' || q === 'en') return q;
    if (window.DEFAULT_LANG === 'zh' || window.DEFAULT_LANG === 'en') return window.DEFAULT_LANG;
    const saved = localStorage.getItem('mf_lang');
    return saved === 'zh' || saved === 'en' ? saved : 'en';
  };

  const store = {
    lang: initLang(),
    tab: 'live',
    mode: 'sim',
    ctl: 'ADRC',
    axis: 0,
    paused: false,
    gustType: 'onecos',
    params: { wc: 22, wo: 75, b0: 18000, kff: 1.0, kp: 45, ki: 80, kd: 30, ang: 5.0 },
    ch: { sp: true, act: true, ang: true, i: true, z2: true },
    buf: [],
    last: null,
    stepCap: { active: false, axis: 0, target: 15, startMs: 0, durMs: 1200, samples: [] },
    stepMetrics: null,
    duel: null,
    serial: { port: null, reader: null, writer: null, rx: '', connected: false },
  };
  let sim = makePlant();
  const MAX_PTS = 400;
  const $ = id => document.getElementById(id);
  const tr = k => (I18N[store.lang] && I18N[store.lang][k]) || I18N.en[k] || k;

  // 4. HiDPI Canvas Renderers
  function fitCanvas(cv) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    const W = Math.max(80, Math.round(r.width)), H = Math.max(80, Math.round(r.height));
    if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
  }

  function draw3D(f) {
    const { ctx, W, H } = fitCanvas($('cv3d'));
    ctx.clearRect(0, 0, W, H);
    const roll = (f ? f.rpy[0] : 0) * Math.PI / 180;
    const pitch = (f ? f.rpy[1] : 0) * Math.PI / 180;
    const yaw = (f ? f.rpy[2] : 0) * Math.PI / 180;
    const phase = f ? f.phase : performance.now() * 0.025;
    const cx = W * 0.5, cy = H * 0.54;

    // Subtle horizon
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-roll);
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(-96, clamp(pitch * 80, -45, 45));
    ctx.lineTo(96, clamp(pitch * 80, -45, 45));
    ctx.stroke();
    ctx.restore();

    const cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cyw = Math.cos(yaw * 0.5), syw = Math.sin(yaw * 0.5), cc = Math.cos(0.5), sc = Math.sin(0.5);
    const proj = (x, y, z) => {
      const x1 = x * cp + z * sp, z1 = -x * sp + z * cp;
      const y2 = y * cr - z1 * sr, z2 = y * sr + z1 * cr;
      const x3 = x1 * cyw - y2 * syw, y3 = x1 * syw + y2 * cyw;
      const depth = -x3 * cc + z2 * sc, s = 250 / (290 + depth);
      return { x: cx + y3 * s, y: cy + (-z2 * cc - x3 * sc) * s, depth, s };
    };

    const L = 62, c0 = proj(0, 0, 0), nose = proj(38, 0, 2);
    const arms = [
      { id: 0, p: [-L, L, 0], front: false, m: f ? f.m[0] : 0 },
      { id: 1, p: [ L, L, 0], front: true,  m: f ? f.m[1] : 0 },
      { id: 2, p: [-L,-L, 0], front: false, m: f ? f.m[2] : 0 },
      { id: 3, p: [ L,-L, 0], front: true,  m: f ? f.m[3] : 0 },
    ].map(a => ({ ...a, pt: proj(...a.p), top: proj(a.p[0], a.p[1], 8 + a.m * 42) }))
      .sort((a, b) => b.pt.depth - a.pt.depth);

    for (const a of arms) {
      ctx.strokeStyle = a.front ? '#5c6070' : '#353740';
      ctx.lineWidth = 3.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.lineTo(a.pt.x, a.pt.y); ctx.stroke();

      const rx = 21 * a.pt.s, ry = 10 * a.pt.s;
      ctx.strokeStyle = a.front ? 'rgba(112,123,242,0.55)' : 'rgba(255,255,255,0.20)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(a.pt.x, a.pt.y, rx, ry, -roll * 0.4, 0, Math.PI * 2); ctx.stroke();

      if (a.m > 0.08) {
        const ang = phase * (a.id === 0 || a.id === 3 ? 1 : -1);
        ctx.strokeStyle = a.front ? 'rgba(197,202,248,0.85)' : 'rgba(255,255,255,0.4)';
        ctx.beginPath(); ctx.ellipse(a.pt.x, a.pt.y, rx * 0.82, ry * 0.82, -roll * 0.4, ang, ang + 1.1); ctx.stroke();
      }
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(a.pt.x, a.pt.y); ctx.lineTo(a.top.x, a.top.y); ctx.stroke();
    }

    ctx.fillStyle = '#0f1013'; ctx.strokeStyle = '#f4f4f5'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(c0.x, c0.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#707bf2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.lineTo(nose.x, nose.y); ctx.stroke();

    const gust = f ? f.gust : 0;
    if (Math.abs(gust) > 25) {
      const dir = gust > 0 ? 1 : -1, len = clamp(Math.abs(gust) / 14, 24, 92);
      const x0 = dir > 0 ? 12 : W - 12, x1 = x0 + dir * len, y0 = 18;
      ctx.strokeStyle = '#f59e0b'; ctx.fillStyle = '#f59e0b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x1 - dir * 7, y0 - 4); ctx.lineTo(x1 - dir * 7, y0 + 4); ctx.fill();
    }
  }

  function drawScope() {
    const { ctx, W, H } = fitCanvas($('cvScope'));
    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255,255,255,0.035)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const y = Math.round(H * i / 4) + 0.5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let i = 1; i < 8; i++) { const x = Math.round(W * i / 8) + 0.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.moveTo(0, H / 2 + 0.5); ctx.lineTo(W, H / 2 + 0.5); ctx.stroke();

    if (store.buf.length < 2) return;
    const ax = store.axis;
    const lines = [
      { k: 'sp',  col: '#a1a1aa', lw: 1.2, dash: [4, 3], fn: f => f.sp[ax] },
      { k: 'act', col: '#707bf2', lw: 2.0, fill: 'rgba(112,123,242,0.09)', fn: f => f.g[ax] },
      { k: 'ang', col: '#34d399', lw: 1.9, fn: f => f.rpy[ax] * 5 },
      { k: 'i',   col: '#a78bfa', lw: 1.5, fn: f => f.i[ax] * 200 },
      { k: 'z2',  col: '#f59e0b', lw: 1.9, fn: f => f.z2[ax] / 10 },
    ].filter(l => store.ch[l.k]);

    let maxV = 90;
    for (const l of lines) for (const f of store.buf) maxV = Math.max(maxV, Math.abs(l.fn(f)));
    const yMax = Math.ceil(maxV / 30) * 30;
    ctx.fillStyle = '#52545c'; ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(`+${yMax}`, 10, 15); ctx.fillText(`-${yMax}`, 10, H - 8);

    const dx = W / (MAX_PTS - 1), xOff = W - (store.buf.length - 1) * dx;
    for (const l of lines) {
      ctx.save(); ctx.strokeStyle = l.col; ctx.lineWidth = l.lw; ctx.lineJoin = 'round';
      if (l.dash) ctx.setLineDash(l.dash);
      ctx.beginPath();
      for (let i = 0; i < store.buf.length; i++) {
        const x = xOff + i * dx, y = H / 2 - (l.fn(store.buf[i]) / yMax) * (H * 0.43);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      if (l.fill) {
        ctx.lineTo(xOff + (store.buf.length - 1) * dx, H / 2); ctx.lineTo(xOff, H / 2);
        ctx.closePath(); ctx.fillStyle = l.fill; ctx.fill();
      }
      ctx.restore();
    }
  }

  // 5. Actions, Telemetry & Serial Transport
  function logCli(msg) {
    const el = $('termLog');
    el.textContent += (el.textContent ? '\n' : '') + msg;
    if (el.textContent.length > 12000) el.textContent = el.textContent.slice(-9000);
    el.scrollTop = el.scrollHeight;
  }

  async function sendCli(line) {
    logCli('› ' + line);
    if (store.mode === 'serial' && store.serial.writer) {
      await store.serial.writer.write(new TextEncoder().encode(line + '\n'));
    } else {
      const cmd = line.trim().split(/\s+/)[0].toLowerCase();
      if (cmd === 'dump') logCli(Object.entries(store.params).map(([k, v]) => `${k.padEnd(8)} ${v}`).join('\n'));
      else if (cmd === 'pimu') logCli('IMU 1000 Hz · miss 0 (sim)');
      else if (cmd === 'calimu') { sim = makePlant(); logCli('IMU calibrated (sim)'); }
      else logCli('OK');
    }
  }

  function renderResults() {
    if (store.stepMetrics) {
      const m = store.stepMetrics;
      $('mTr').textContent = `${m.tr} ms`;
      $('mMp').textContent = `${m.mp}%`;
      $('mTs').textContent = `${m.ts} ms`;
      $('mEss').textContent = `${m.ess}°`;
    }
    if (store.duel) {
      const d = store.duel;
      $('dPeakPid').textContent = `${d.pid.peak.toFixed(2)}°`;
      $('dPeakAdrc').textContent = `${d.adrc.peak.toFixed(2)}° (-${d.peakDrop}%)`;
      $('dRmsPid').textContent = `${d.pid.rms.toFixed(2)}°`;
      $('dRmsAdrc').textContent = `${d.adrc.rms.toFixed(2)}° (-${d.rmsDrop}%)`;
      $('heroDuel').textContent = `${d.adrc.rms.toFixed(2)}° (-${d.rmsDrop}%)`;
    }
  }

  function ingest(f) {
    store.last = f;
    if (!store.paused) { store.buf.push(f); if (store.buf.length > MAX_PTS) store.buf.shift(); }
    if (store.stepCap.active) {
      const el = performance.now() - store.stepCap.startMs;
      store.stepCap.samples.push({ t: el / 1000, y: f.rpy[store.stepCap.axis] });
      if (el >= store.stepCap.durMs) finishStep();
    }
    const fmt = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°`;
    $('vRoll').textContent = fmt(f.rpy[0]);
    $('vPitch').textContent = fmt(f.rpy[1]);
    $('vYaw').textContent = fmt(f.rpy[2]);
    for (let i = 0; i < 4; i++) {
      const pct = Math.round(clamp(f.m[i] * 100, 0, 100));
      $(`m${i}v`).textContent = `${pct}%`;
      $(`m${i}b`).style.width = `${pct}%`;
    }
  }

  function finishStep() {
    const sc = store.stepCap; sc.active = false;
    const arr = sc.samples; if (arr.length < 10) return;
    const y0 = arr[0].y, step = sc.target, target = y0 + step;
    let t10 = null, t90 = null, peak = 0;
    for (const s of arr) {
      const dy = s.y - y0;
      if (t10 === null && dy >= 0.1 * step) t10 = s.t;
      if (t90 === null && dy >= 0.9 * step) t90 = s.t;
      if (dy > peak) peak = dy;
    }
    let tsIdx = arr.length - 1;
    for (let i = arr.length - 1; i >= 0; i--) {
      if (Math.abs(arr[i].y - target) > 0.05 * step) { tsIdx = Math.min(arr.length - 1, i + 1); break; }
      if (i === 0) tsIdx = 0;
    }
    const tail = arr.slice(Math.floor(arr.length * 0.8));
    store.stepMetrics = {
      tr: t10 !== null && t90 !== null ? Math.round((t90 - t10) * 1000) : 0,
      mp: Math.max(0, ((peak - step) / step) * 100).toFixed(1),
      ts: Math.round(arr[tsIdx].t * 1000),
      ess: Math.abs(target - tail.reduce((a, b) => a + b.y, 0) / tail.length).toFixed(2),
    };
    renderResults();
    logCli(`[STEP] tr=${store.stepMetrics.tr}ms Mp=${store.stepMetrics.mp}% ts=${store.stepMetrics.ts}ms ess=${store.stepMetrics.ess}°`);
  }

  function setLang(lang) {
    store.lang = lang;
    localStorage.setItem('mf_lang', lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = tr('title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = tr(el.dataset.i18nPh); });
    document.querySelectorAll('#langSeg button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
    $('btnPause').textContent = store.paused ? tr('resume') : tr('pause');
    syncConnUI();
  }

  function setTab(tab) {
    store.tab = tab;
    $('viewLive').hidden = tab !== 'live';
    $('viewConsole').hidden = tab !== 'console';
    document.querySelectorAll('#tabSeg button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  }

  function setController(ctl) {
    store.ctl = ctl;
    $('fieldsAdrc').hidden = ctl !== 'ADRC';
    $('fieldsBasic').hidden = ctl !== 'BASIC';
    document.querySelectorAll('#ctlSeg button').forEach(b => b.classList.toggle('active', b.dataset.ctl === ctl));
    if (store.mode === 'serial') sendCli(`pidmode ${ctl}`);
  }

  function injectGust() {
    sim.gustType = store.gustType;
    sim.gustAmp = 1200;
    sim.gustActive = true;
    sim.gustStart = sim.t;
    logCli(`[GUST] ${sim.gustType} 1200 °/s²`);
  }

  function runStep() {
    const axName = ['roll', 'pitch', 'yaw'][store.axis];
    store.stepCap = { active: true, axis: store.axis, target: 15, startMs: performance.now(), durMs: 1200, samples: [] };
    if (store.mode === 'serial') sendCli(`step ${axName} 15 1200`);
    else { sim.stepActive = true; sim.stepAxis = store.axis; sim.stepAmp = 15; sim.stepEnd = sim.t + 1.2; }
  }

  function runDuel() {
    store.duel = simulateDuel(store.params, store.gustType);
    renderResults();
    logCli(`[DUEL] PID ${store.duel.pid.rms.toFixed(2)}° vs ADRC ${store.duel.adrc.rms.toFixed(2)}° (-${store.duel.rmsDrop}%)`);
    return store.duel;
  }

  function syncConnUI() {
    const st = $('connStatus'), btn = $('btnConnect');
    st.classList.toggle('live', store.mode === 'serial');
    $('connLabel').textContent = store.mode === 'serial' ? tr('live') : tr('sim');
    btn.textContent = store.mode === 'serial' ? tr('disconnect') : tr('connect');
  }

  async function toggleSerial() {
    if (store.serial.connected) {
      try { await sendCli('webgcs off'); } catch (_) {}
      store.serial.connected = false;
      try { await store.serial.reader?.cancel(); store.serial.reader?.releaseLock(); } catch (_) {}
      try { store.serial.writer?.releaseLock(); } catch (_) {}
      try { await store.serial.port?.close(); } catch (_) {}
      store.mode = 'sim'; syncConnUI(); return;
    }
    if (!('serial' in navigator)) { logCli('Web Serial requires desktop Chrome / Edge'); return; }
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: Number($('baudSel').value) || 115200 });
      store.serial = { port, writer: port.writable.getWriter(), reader: port.readable.getReader(), rx: '', connected: true };
      store.mode = 'serial'; syncConnUI();
      await sendCli('dump pid'); await sendCli('webgcs 50');
      const dec = new TextDecoder();
      while (store.serial.connected) {
        const { value, done } = await store.serial.reader.read();
        if (done) break;
        store.serial.rx += dec.decode(value, { stream: true });
        let idx;
        while ((idx = store.serial.rx.indexOf('\n')) >= 0) {
          const line = store.serial.rx.slice(0, idx).trim();
          store.serial.rx = store.serial.rx.slice(idx + 1);
          if (line.startsWith('@GCS ')) { try { ingest(JSON.parse(line.slice(5))); } catch (_) {} }
          else if (line) logCli(line);
        }
      }
    } catch (e) { logCli('Serial: ' + e.message); store.mode = 'sim'; syncConnUI(); }
  }

  // 6. Wire Controls
  document.querySelectorAll('#langSeg button').forEach(b => b.onclick = () => setLang(b.dataset.lang));
  document.querySelectorAll('#tabSeg button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  document.querySelectorAll('#ctlSeg button').forEach(b => b.onclick = () => setController(b.dataset.ctl));
  document.querySelectorAll('#axisSeg button').forEach(b => b.onclick = () => {
    store.axis = Number(b.dataset.axis);
    document.querySelectorAll('#axisSeg button').forEach(x => x.classList.toggle('active', x === b));
  });
  document.querySelectorAll('.ch-btn').forEach(b => b.onclick = () => {
    const k = b.dataset.ch; store.ch[k] = !store.ch[k]; b.classList.toggle('on', store.ch[k]);
  });
  document.querySelectorAll('input[data-param]').forEach(inp => {
    const k = inp.dataset.param, out = $(`val_${k}`);
    inp.oninput = () => { store.params[k] = Number(inp.value); if (out) out.textContent = inp.value; };
  });

  $('gustSel').onchange = e => { store.gustType = e.target.value; };
  $('btnConnect').onclick = toggleSerial;
  $('btnGust').onclick = injectGust;
  $('btnStep').onclick = runStep;
  $('btnDuel').onclick = runDuel;
  $('btnApply').onclick = async () => {
    if (store.mode === 'serial') {
      const p = store.params;
      if (store.ctl === 'ADRC') {
        await sendCli(`set pid_kp0 ${p.wc}`); await sendCli(`set pid_ki0 ${p.wo}`);
        await sendCli(`set pid_ka0 ${p.b0}`); await sendCli(`set pid_kb0 ${p.kff}`);
      } else {
        await sendCli(`set pid_kp0 ${p.kp}`); await sendCli(`set pid_ki0 ${p.ki}`);
        await sendCli(`set pid_kd0 ${p.kd}`); await sendCli(`set pid_angl_mult ${p.ang}`);
      }
    } else logCli(`[APPLY] ${store.ctl} updated`);
  };
  $('btnSave').onclick = () => sendCli('save');
  $('btnPause').onclick = () => {
    store.paused = !store.paused;
    $('btnPause').textContent = store.paused ? tr('resume') : tr('pause');
    $('btnPause').classList.toggle('active', store.paused);
  };
  $('btnCsv').onclick = () => {
    if (!store.buf.length) return;
    const rows = ['t_ms,roll,pitch,yaw,gx,gy,gz,sp_r,z2_r,ctl',
      ...store.buf.map(f => [f.t, ...f.rpy, ...f.g, f.sp[0], f.z2[0], f.ctl].join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows], { type: 'text/csv' }));
    a.download = `madflight_${Date.now()}.csv`; a.click();
  };
  $('btnClearCli').onclick = () => { $('termLog').textContent = ''; };
  $('btnEstop').onclick = () => {
    sim.gustActive = false; sim.stepActive = false; store.stepCap.active = false;
    if (store.mode === 'serial') { sendCli('step off'); sendCli('webgcs off'); }
    logCli('[E-STOP]');
  };
  $('btnSendCli').onclick = () => { const v = $('cliInput').value.trim(); if (v) { sendCli(v); $('cliInput').value = ''; } };
  $('cliInput').onkeydown = e => { if (e.key === 'Enter') $('btnSendCli').click(); };
  document.querySelectorAll('[data-cmd]').forEach(b => b.onclick = () => sendCli(b.dataset.cmd));

  document.addEventListener('keydown', e => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || e.metaKey || e.ctrlKey) return;
    if (e.code === 'Space') { e.preventDefault(); $('btnPause').click(); }
    else if (e.key === 'g' || e.key === 'G') injectGust();
    else if (e.key === 's' || e.key === 'S') runStep();
    else if (e.key === 'd' || e.key === 'D') runDuel();
  });

  // 7. AX (Agent Experience) Programmatic API
  window.__GCS__ = {
    getState: () => ({
      lang: store.lang, tab: store.tab, mode: store.mode, ctl: store.ctl,
      axis: store.axis, paused: store.paused, params: { ...store.params },
      stepMetrics: store.stepMetrics, duel: store.duel, frames: store.buf.length,
    }),
    setLang, setTab, setController, injectGust, runStep, runDuel, sendCli,
  };

  // 8. Boot (pre-compute initial Duel so numbers are self-evident with zero empty placeholder!)
  setLang(store.lang);
  store.duel = simulateDuel(store.params, store.gustType);
  renderResults();

  setInterval(() => {
    if (store.mode !== 'sim') return;
    let f = null;
    for (let k = 0; k < 20; k++) f = stepPlant(sim, 0.001, store.ctl, store.params, 0.5);
    if (f) ingest(f);
  }, 20);

  (function loop() { draw3D(store.last); drawScope(); requestAnimationFrame(loop); })();
})();

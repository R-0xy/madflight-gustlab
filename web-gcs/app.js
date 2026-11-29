/* ==========================================================================
   madflight-gustlab · Web Serial GCS & 1000 Hz Anti-Gust Simulator Engine
   Supports full English / Simplified Chinese i18n with zero external deps.
   ========================================================================== */
(() => {
  'use strict';

  // =========================================================================
  // Bilingual Dictionary (EN / 简体中文)
  // =========================================================================
  const I18N = {
    en: {
      pageTitle: 'madflight-gustlab · Web Serial GCS & Anti-Gust Studio',
      brandSub: 'Zero-Install Web Serial Telemetry · Live PID / LADRC-ESO Tuner · Gust Benchmark',
      simBadge: 'SIM 1000 Hz',
      liveBadge: 'USB LIVE',
      armed: 'ARMED',
      disarmed: 'DISARMED',
      connect: 'Connect Serial',
      disconnect: 'Disconnect',
      simMode: 'Sim Mode',
      estop: 'E-Stop',

      card3d: '3D Avionics & Wind Vector',
      modePrefix: 'MODE',
      roll: 'Roll φ',
      pitch: 'Pitch θ',
      yaw: 'Yaw ψ',

      cardGust: 'Wind Gust Lab & Duel',
      gustNone: 'Calm Air (0 deg/s²)',
      gustStep: 'Step Crosswind Gust',
      gustOnecos: '1-Cosine Gust Pulse',
      gustDryden: 'Dryden Turbulence',
      injectGust: 'Inject Gust',
      gustTorque: 'Gust Torque',
      setAngle: 'Target Angle',
      btnLevel: 'Level 0°',
      btnReset: 'Reset',
      btnDuel: 'PID vs ADRC Duel',
      duelMetric: 'Roll Metric',
      duelPeak: 'Peak Deviation',
      duelRms: 'Attitude RMS',
      duelProfile: 'Profile',
      duelPrompt: 'Click "PID vs ADRC Duel" to run a deterministic side-by-side gust rejection test.',

      cardScope: 'Real-Time Multi-Channel Oscilloscope',
      axRoll: 'Roll',
      axPitch: 'Pitch',
      axYaw: 'Yaw',
      pause: 'Pause',
      resume: 'Resume',
      clear: 'Clear',
      exportCsv: 'CSV',
      chSp: 'Setpoint',
      chAct: 'Gyro Rate',
      chAng: 'Angle ×5',
      chP: 'P-Term',
      chI: 'I / ESO-FF',
      chD: 'D-Term',
      chZ2: 'ESO z₂',
      scalePrefix: 'Scale',
      kpiSp: 'Setpoint',
      kpiAct: 'Gyro Act',
      kpiP: 'P-Term',
      kpiI: 'I / ESO',
      kpiZ2: 'ESO z₂',

      cardCli: 'Serial CLI Console',
      cliPlaceholder: 'Enter madflight CLI command (e.g. set pid_kp0 24, webgcs 50, diff)...',
      send: 'Send',
      termReady: 'Ready. Click "Connect Serial" for live ESP32/STM32 hardware, or experiment immediately in 1000 Hz Physics Simulator mode.',

      cardTuner: 'Live Controller Tuning',
      lblRollP: 'Roll P', lblRollI: 'Roll I', lblRollD: 'Roll D',
      lblAngMult: 'Angle Gain', lblILim: 'I-Limit', lblDLpf: 'D-LPF',
      lblWc: 'ωc Rate', lblWo: 'ωo ESO', lblB0: 'b₀ Gain',
      lblKff: 'kff Comp', lblKdDamp: 'D-Damp', lblEsoLim: 'ESO Lim',
      m1: 'M1 RR', m2: 'M2 FR', m3: 'M3 RL', m4: 'M4 FL',
      applyLive: 'Apply Live',
      readFc: 'Read FC',
      saveFlash: 'Save Flash',
      presetPid: 'BF PID',
      presetAdrc: 'ADRC Nom',
      presetGust: 'High-Gust',

      cardStep: 'Step-Response Evaluator',
      idle: 'Idle',
      recording: 'Recording…',
      done: 'Done',
      cancelled: 'Cancelled',
      stepAmp: 'Step Amp (°)',
      stepDur: 'Duration (ms)',
      runStep: 'Run Step Test',
      cancel: 'Cancel',
      stTr: 'Rise Time tr',
      stMp: 'Overshoot Mp',
      stTs: 'Settling ts',
      stEss: 'Steady Err ess',
      safetyHtml: '<strong>Bench Safety:</strong> Remove propellers or lock the frame on a test rig before running <code>step</code>. Firmware clamps amplitude (&le;20&deg;) and auto-zeros on timeout/disarm.',
      footerLeft: 'madflight-gustlab · MIT License · Built on madflight · Desktop Chrome/Edge Web Serial API',
    },
    zh: {
      pageTitle: 'madflight-gustlab · Web Serial 网页地面站与抗风调参台',
      brandSub: '免安装串口遥测 · 在线 PID / LADRC-ESO 调参 · 阵风与阶跃响应测评',
      simBadge: '仿真 1000 Hz',
      liveBadge: '硬件已连',
      armed: '已解锁',
      disarmed: '已上锁',
      connect: '连接串口',
      disconnect: '断开串口',
      simMode: '仿真模式',
      estop: '急停 / 停止',

      card3d: '三维姿态与阵风矢量',
      modePrefix: '模式',
      roll: '横滚 Roll φ',
      pitch: '俯仰 Pitch θ',
      yaw: '偏航 Yaw ψ',

      cardGust: '阵风注入与控制器对决',
      gustNone: '静风环境 (0 °/s²)',
      gustStep: '阶跃侧风阵风',
      gustOnecos: '1-余弦阵风脉冲',
      gustDryden: 'Dryden 连续湍流',
      injectGust: '注入阵风',
      gustTorque: '阵风力矩',
      setAngle: '目标倾角',
      btnLevel: '回中 0°',
      btnReset: '复位模型',
      btnDuel: 'PID / ADRC 阵风对决',
      duelMetric: '横滚评估指标',
      duelPeak: '峰值偏差',
      duelRms: '姿态 RMS 误差',
      duelProfile: '阵风工况',
      duelPrompt: '点击「PID / ADRC 阵风对决」在完全相同的阵风工况下量化对比抗扰能力。',

      cardScope: '实时多通道示波器',
      axRoll: '横滚',
      axPitch: '俯仰',
      axYaw: '偏航',
      pause: '暂停',
      resume: '继续',
      clear: '清屏',
      exportCsv: '导出 CSV',
      chSp: '设定值',
      chAct: '实测角速率',
      chAng: '姿态角 ×5',
      chP: '比例 P',
      chI: '积分 / ESO前馈',
      chD: '微分 D',
      chZ2: '扰动观测 z₂',
      scalePrefix: '量程',
      kpiSp: '设定值',
      kpiAct: '实测速率',
      kpiP: '比例项 P',
      kpiI: 'I / ESO',
      kpiZ2: 'ESO z₂',

      cardCli: '串口 CLI 终端',
      cliPlaceholder: '输入 madflight CLI 指令（例如 set pid_kp0 24、webgcs 50、diff）...',
      send: '发送',
      termReady: '就绪。点击「连接串口」接入 ESP32 / STM32 真机，或直接在内置 1000 Hz 物理仿真中体验调参与抗风测试。',

      cardTuner: '在线控制器调参',
      lblRollP: '横滚 P', lblRollI: '横滚 I', lblRollD: '横滚 D',
      lblAngMult: '外环增益', lblILim: '积分限幅', lblDLpf: '微分滤波',
      lblWc: 'ωc 带宽', lblWo: 'ωo 观测', lblB0: 'b₀ 增益',
      lblKff: 'kff 前馈', lblKdDamp: '阻尼项', lblEsoLim: '扰动限幅',
      m1: 'M1 右后', m2: 'M2 右前', m3: 'M3 左后', m4: 'M4 左前',
      applyLive: '实时下发',
      readFc: '读取飞控',
      saveFlash: '写入 Flash',
      presetPid: '默认 PID',
      presetAdrc: 'ADRC 标称',
      presetGust: '强抗风预设',

      cardStep: '阶跃响应自动测评',
      idle: '空闲',
      recording: '采集中…',
      done: '已完成',
      cancelled: '已取消',
      stepAmp: '阶跃幅值 (°)',
      stepDur: '持续时长 (ms)',
      runStep: '触发阶跃测评',
      cancel: '取消',
      stTr: '上升时间 tr',
      stMp: '超调量 Mp',
      stTs: '调节时间 ts',
      stEss: '稳态误差 ess',
      safetyHtml: '<strong>台架安全提示：</strong>真机运行 <code>step</code> 指令前务必拆桨或使用可靠限位架。固件已限制幅值（&le;20&deg;）并在超时/上锁时自动归零。',
      footerLeft: 'madflight-gustlab · MIT 开源协议 · 基于 madflight · 支持 Chrome / Edge 桌面端 Web Serial API',
    }
  };

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'zh' || q === 'en') return q;
    if (window.DEFAULT_LANG === 'zh' || window.DEFAULT_LANG === 'en') return window.DEFAULT_LANG;
    const saved = localStorage.getItem('mf_gcs_lang');
    if (saved === 'zh' || saved === 'en') return saved;
    return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  // =========================================================================
  // Application State
  // =========================================================================
  const MAX_PTS = 400; // 8s @ 50Hz
  const state = {
    lang: detectInitialLang(),
    mode: 'sim',
    paused: false,
    axis: 0,
    ctl: 'ADRC',
    frameCount: 0,
    fpsTimes: [],
    lastFrame: null,
    buf: [],
    channels: { sp: true, act: true, ang: true, p: true, i: true, d: false, z2: true },
    params: {
      pid_kp0: 45, pid_ki0: 80, pid_kd0: 30, pid_angl_mult: 5, pid_i_limit: 15, pid_filt0_freq: 30,
      adrc_wc: 22, adrc_wo: 75, adrc_b0: 18000, adrc_kff: 1.0, adrc_kd: 8, adrc_ilim: 35,
    },
    stepCapture: { active: false, statusKey: 'idle', axis: 0, targetDeg: 15, startMs: 0, durMs: 1200, samples: [] },
    lastDuel: null,
    serial: { port: null, reader: null, writer: null, rxBuf: '', connected: false }
  };

  const t = key => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;

  function applyI18n() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('#langSeg button').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === state.lang);
    });
    document.getElementById('btnPause').textContent = state.paused ? t('resume') : t('pause');
    document.getElementById('stepStatus').textContent = t(state.stepCapture.statusKey);
    updateConnUI();
    renderDuelTable();
  }

  // =========================================================================
  // Built-in 1000 Hz Physics Simulator (Matches C++ LadrcCore & PidGizmoBASIC)
  // =========================================================================
  function createSimPlant() {
    return {
      t: 0,
      angle: [0, 0, 0],
      rate: [0, 0, 0],
      uAct: [0, 0, 0],
      iTerm: [0, 0, 0],
      errPrev: [0, 0, 0],
      dFilt: [0, 0, 0],
      z1: [0, 0, 0],
      z2: [0, 0, 0],
      uPrev: [0, 0, 0],
      yPrev: [0, 0, 0],
      adrcDFilt: [0, 0, 0],
      gustType: 'onecos',
      gustAmp: 1200,
      gustActive: false,
      gustStart: 0,
      gustDur: 1.5,
      drydenState: 0,
      currentGust: [0, 0, 0],
      stickDeg: [0, 0, 0],
      stepActive: false,
      stepAxis: 0,
      stepAmp: 0,
      stepEnd: 0,
      propPhase: 0,
    };
  }
  let sim = createSimPlant();

  const clamp = (v, lo, hi) => (v < lo ? lo : (v > hi ? hi : v));
  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function stepPhysics(plant, dt, ctlMode, p, noiseStd = 0.65) {
    const bTrue = [18500, 17800, 9500];
    const damp = [1.8, 1.8, 1.2];
    const tauMotor = 0.018;

    let gustRoll = 0;
    if (plant.gustActive) {
      const elapsed = plant.t - plant.gustStart;
      if (plant.gustType === 'step') {
        if (elapsed <= 2.2) gustRoll = plant.gustAmp * (1 - Math.exp(-elapsed / 0.04));
        else plant.gustActive = false;
      } else if (plant.gustType === 'onecos') {
        if (elapsed <= plant.gustDur) {
          gustRoll = 0.5 * plant.gustAmp * (1 - Math.cos(2 * Math.PI * elapsed / plant.gustDur));
        } else {
          plant.gustActive = false;
        }
      } else if (plant.gustType === 'dryden') {
        const tauD = 0.25;
        const alpha = dt / tauD;
        plant.drydenState += (-plant.drydenState + 1.45 * plant.gustAmp * randn() * Math.sqrt(2 * tauD / dt)) * alpha * 0.12;
        gustRoll = clamp(plant.drydenState, -plant.gustAmp * 1.4, plant.gustAmp * 1.4);
      }
    } else if (plant.gustType === 'dryden') {
      plant.drydenState *= Math.exp(-dt / 0.15);
      gustRoll = plant.drydenState;
    }
    plant.currentGust = [gustRoll, gustRoll * 0.35, gustRoll * 0.12];

    if (plant.stepActive && plant.t >= plant.stepEnd) {
      plant.stepActive = false;
      plant.stepAmp = 0;
    }

    const sp = [0, 0, 0], P = [0, 0, 0], I = [0, 0, 0], D = [0, 0, 0], U = [0, 0, 0], G = [0, 0, 0], Z2 = [0, 0, 0];

    for (let ax = 0; ax < 3; ax++) {
      const gyroMeas = plant.rate[ax] + noiseStd * randn();
      G[ax] = gyroMeas;

      let targetAngle = plant.stickDeg[ax];
      if (plant.stepActive && ax === plant.stepAxis) targetAngle += plant.stepAmp;

      const rateSp = ax < 2
        ? clamp(p.pid_angl_mult * (targetAngle - plant.angle[ax]), -300, 300)
        : targetAngle * 4.0;
      sp[ax] = rateSp;

      if (ctlMode === 'BASIC') {
        const kp = 0.032029 * 0.001 * p.pid_kp0;
        const ki = 0.244381 * 0.001 * p.pid_ki0;
        const kd = (ax === 2 ? 0 : 0.000529 * 0.001 * p.pid_kd0);
        const iLim = 0.01 * p.pid_i_limit;
        const err = rateSp - gyroMeas;
        P[ax] = kp * err;
        plant.iTerm[ax] = clamp(plant.iTerm[ax] + ki * err * dt, -iLim, iLim);
        I[ax] = plant.iTerm[ax];
        const dRaw = kd * (err - plant.errPrev[ax]) / dt;
        const kLp = 1 - Math.exp(-2 * Math.PI * p.pid_filt0_freq * dt);
        plant.dFilt[ax] += kLp * (dRaw - plant.dFilt[ax]);
        plant.errPrev[ax] = err;
        D[ax] = plant.dFilt[ax];
        U[ax] = clamp(P[ax] + I[ax] + D[ax], -0.85, 0.85);
      } else {
        const wc = ax === 2 ? p.adrc_wc * 0.65 : p.adrc_wc;
        const wo = ax === 2 ? p.adrc_wo * 0.65 : p.adrc_wo;
        const b0 = ax === 2 ? p.adrc_b0 * 0.5 : p.adrc_b0;
        const kff = p.adrc_kff;
        const distLim = 0.01 * p.adrc_ilim;

        const z1p = plant.z1[ax] + dt * (plant.z2[ax] + b0 * plant.uPrev[ax]);
        const z2p = plant.z2[ax];
        const beta = Math.exp(-wo * dt);
        const l1 = 1 - beta * beta;
        const l2 = (1 - beta) * (1 - beta) / dt;
        const innov = gyroMeas - z1p;
        plant.z1[ax] = z1p + l1 * innov;
        plant.z2[ax] = clamp(z2p + l2 * innov, -distLim * b0 * 1.5, distLim * b0 * 1.5);

        const uP = (wc * (rateSp - plant.z1[ax])) / b0;
        const uDist = clamp((-kff * plant.z2[ax]) / b0, -distLim, distLim);
        const kd = (ax === 2 ? 0 : 0.000529 * 0.001 * p.adrc_kd);
        const dRaw = -kd * (gyroMeas - plant.yPrev[ax]) / dt;
        const kLp = 1 - Math.exp(-2 * Math.PI * 35 * dt);
        plant.adrcDFilt[ax] += kLp * (dRaw - plant.adrcDFilt[ax]);
        plant.yPrev[ax] = gyroMeas;

        const uTot = clamp(uP + uDist + plant.adrcDFilt[ax], -0.85, 0.85);
        plant.uPrev[ax] = uTot;
        P[ax] = uP;
        I[ax] = uDist;
        D[ax] = plant.adrcDFilt[ax];
        U[ax] = uTot;
        Z2[ax] = plant.z2[ax];
      }

      plant.uAct[ax] += (U[ax] - plant.uAct[ax]) * (dt / tauMotor);
      const accel = bTrue[ax] * plant.uAct[ax] - damp[ax] * plant.rate[ax] + plant.currentGust[ax];
      plant.rate[ax] += accel * dt;
      plant.angle[ax] += plant.rate[ax] * dt;
      if (ax === 2) {
        if (plant.angle[ax] > 180) plant.angle[ax] -= 360;
        if (plant.angle[ax] < -180) plant.angle[ax] += 360;
      } else {
        plant.angle[ax] = clamp(plant.angle[ax], -75, 75);
      }
    }

    plant.t += dt;
    plant.propPhase += dt * 42;
    const thr = 0.45;
    const m = [
      clamp(thr - U[0] - U[1] - U[2], 0.05, 1),
      clamp(thr - U[0] + U[1] + U[2], 0.05, 1),
      clamp(thr + U[0] - U[1] + U[2], 0.05, 1),
      clamp(thr + U[0] + U[1] - U[2], 0.05, 1),
    ];
    return {
      t: Math.round(plant.t * 1000),
      rpy: [...plant.angle],
      g: G, sp, p: P, i: I, d: D, z2: Z2, u: U, m,
      arm: 1, fm: 'ANGL', ctl: ctlMode, bat: 11.84,
      stp: plant.stepActive ? 1 : 0,
      gust: plant.currentGust[0],
      phase: plant.propPhase,
    };
  }

  // =========================================================================
  // Telemetry Ingestion + Step-Response Analyzer
  // =========================================================================
  function ingestFrame(f) {
    state.frameCount++;
    state.lastFrame = f;
    const now = performance.now();
    state.fpsTimes.push(now);
    while (state.fpsTimes.length && now - state.fpsTimes[0] > 1000) state.fpsTimes.shift();

    if (!state.paused) {
      state.buf.push(f);
      if (state.buf.length > MAX_PTS) state.buf.shift();
    }

    if (state.stepCapture.active) {
      const el = now - state.stepCapture.startMs;
      state.stepCapture.samples.push({ t: el / 1000, y: f.rpy[state.stepCapture.axis] });
      if (el >= state.stepCapture.durMs) finalizeStepMetrics();
    }
    updateReadouts(f);
  }

  function finalizeStepMetrics() {
    const sc = state.stepCapture;
    sc.active = false;
    sc.statusKey = 'done';
    document.getElementById('stepStatus').textContent = t('done');
    const arr = sc.samples;
    if (arr.length < 10) return;

    const y0 = arr[0].y;
    const step = sc.targetDeg;
    const target = y0 + step;
    const sgn = step >= 0 ? 1 : -1;
    const absStep = Math.abs(step);

    let t10 = null, t90 = null, peak = 0;
    for (const s of arr) {
      const dy = (s.y - y0) * sgn;
      if (t10 === null && dy >= 0.1 * absStep) t10 = s.t;
      if (t90 === null && dy >= 0.9 * absStep) t90 = s.t;
      if (dy > peak) peak = dy;
    }
    const tr = (t10 !== null && t90 !== null) ? `${Math.round((t90 - t10) * 1000)} ms` : 'N/A';
    const mp = `${Math.max(0, ((peak - absStep) / absStep) * 100).toFixed(1)}%`;

    let tsIdx = arr.length - 1;
    for (let i = arr.length - 1; i >= 0; i--) {
      if (Math.abs(arr[i].y - target) > 0.05 * absStep) {
        tsIdx = Math.min(arr.length - 1, i + 1);
        break;
      }
      if (i === 0) tsIdx = 0;
    }
    const ts = `${Math.round(arr[tsIdx].t * 1000)} ms`;

    const tail = arr.slice(Math.floor(arr.length * 0.8));
    const meanTail = tail.reduce((a, b) => a + b.y, 0) / tail.length;
    const ess = `${Math.abs(target - meanTail).toFixed(2)}°`;

    document.getElementById('stTr').textContent = tr;
    document.getElementById('stMp').textContent = mp;
    document.getElementById('stTs').textContent = ts;
    document.getElementById('stEss').textContent = ess;
    logTerm(`[STEP] +${step}° -> tr=${tr}, Mp=${mp}, ts=${ts}, ess=${ess}`);
  }

  // =========================================================================
  // Deterministic PID vs ADRC Gust Duel
  // =========================================================================
  function runGustDuel() {
    const dt = 0.001, dur = 3.0;
    const amp = Number(document.getElementById('gustAmpNum').value) || 1200;
    const gtype = document.getElementById('gustType').value === 'none' ? 'onecos' : document.getElementById('gustType').value;

    function simOne(ctl) {
      const p = createSimPlant();
      p.gustType = gtype; p.gustAmp = amp; p.gustActive = true; p.gustStart = 0.25; p.gustDur = 1.4;
      let peakAng = 0, sqSum = 0, n = 0;
      for (let i = 0; i < Math.round(dur / dt); i++) {
        const fr = stepPhysics(p, dt, ctl, state.params, 0.0);
        const a = Math.abs(fr.rpy[0]);
        if (a > peakAng) peakAng = a;
        sqSum += a * a;
        n++;
      }
      return { peak: peakAng, rms: Math.sqrt(sqSum / n) };
    }

    const rPid = simOne('BASIC');
    const rAdrc = simOne('ADRC');
    const peakDrop = ((1 - rAdrc.peak / Math.max(1e-6, rPid.peak)) * 100).toFixed(1);
    const rmsDrop = ((1 - rAdrc.rms / Math.max(1e-6, rPid.rms)) * 100).toFixed(1);
    state.lastDuel = { rPid, rAdrc, peakDrop, rmsDrop, gtype, amp };
    renderDuelTable();
    logTerm(`[DUEL] ${gtype} (${amp} deg/s²): PID RMS=${rPid.rms.toFixed(2)}° vs ADRC RMS=${rAdrc.rms.toFixed(2)}° (-${rmsDrop}%)`);
  }

  function renderDuelTable() {
    const body = document.getElementById('duelBody');
    const prompt = document.getElementById('duelPrompt');
    const tbl = document.getElementById('duelTable');
    if (!state.lastDuel) {
      prompt.style.display = 'block';
      tbl.style.display = 'none';
      return;
    }
    const d = state.lastDuel;
    prompt.style.display = 'none';
    tbl.style.display = 'table';
    body.innerHTML = `
      <tr>
        <td>${t('duelPeak')}</td>
        <td class="val-base">${d.rPid.peak.toFixed(2)}&deg;</td>
        <td class="val-good">${d.rAdrc.peak.toFixed(2)}&deg; (-${d.peakDrop}%)</td>
      </tr>
      <tr>
        <td>${t('duelRms')}</td>
        <td class="val-base">${d.rPid.rms.toFixed(2)}&deg;</td>
        <td class="val-good">${d.rAdrc.rms.toFixed(2)}&deg; (-${d.rmsDrop}%)</td>
      </tr>
      <tr>
        <td>${t('duelProfile')}</td>
        <td colspan="2" style="color:var(--muted)">${d.gtype} · ${d.amp} &deg;/s&sup2;</td>
      </tr>
    `;
  }

  // =========================================================================
  // HiDPI Canvas Helpers
  // =========================================================================
  function fitHiDPI(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(100, Math.round(rect.width));
    const h = Math.max(100, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W: w, H: h };
  }

  // =========================================================================
  // 3D Avionics & Wind-Vector Renderer (HiDPI Precision)
  // =========================================================================
  const cv3d = document.getElementById('cv3d');

  function draw3D(f) {
    const { ctx, W, H } = fitHiDPI(cv3d);
    ctx.clearRect(0, 0, W, H);

    const roll = (f ? f.rpy[0] : 0) * Math.PI / 180;
    const pitch = (f ? f.rpy[1] : 0) * Math.PI / 180;
    const yaw = (f ? f.rpy[2] : 0) * Math.PI / 180;
    const phase = (f && f.phase) ? f.phase : performance.now() * 0.025;

    // Subtle radial avionics backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 10, W * 0.5, H * 0.5, W * 0.65);
    bg.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    bg.addColorStop(1, 'rgba(7, 10, 16, 0.0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Horizon ring & roll bank scale arc
    const cx = W * 0.5, cy = H * 0.53;
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 86, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Bank ticks (-30, -15, 0, +15, +30)
    [-30, -15, 0, 15, 30].forEach(deg => {
      const a = -Math.PI / 2 + (deg * Math.PI) / 180;
      const r1 = 83, r2 = deg === 0 ? 92 : 89;
      ctx.strokeStyle = deg === 0 ? 'rgba(34,211,238,0.55)' : 'rgba(148,163,184,0.28)';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    });

    // Artificial horizon line
    ctx.translate(cx, cy);
    ctx.rotate(-roll);
    const pitchPx = clamp(pitch * 95, -55, 55);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(-115, pitchPx);
    ctx.lineTo(115, pitchPx);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3D Projection
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cyaw = Math.cos(yaw * 0.5), syaw = Math.sin(yaw * 0.5);
    const camPitch = 0.52;
    const cc = Math.cos(camPitch), sc = Math.sin(camPitch);

    function proj(x, y, z) {
      const x1 = x * cp + z * sp;
      const y1 = y;
      const z1 = -x * sp + z * cp;
      const x2 = x1;
      const y2 = y1 * cr - z1 * sr;
      const z2 = y1 * sr + z1 * cr;
      const x3 = x2 * cyaw - y2 * syaw;
      const y3 = x2 * syaw + y2 * cyaw;
      const z3 = z2;
      const sx = y3;
      const syCam = -z3 * cc - x3 * sc;
      const depth = -x3 * cc + z3 * sc;
      const scale = 280 / (315 + depth);
      return { x: cx + sx * scale, y: cy + syCam * scale, depth, scale };
    }

    // Subtle ground reference grid beneath quad
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let g = -80; g <= 80; g += 40) {
      const a = proj(g, -80, -34), b = proj(g, 80, -34);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      const c = proj(-80, g, -34), d = proj(80, g, -34);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    }

    const L = 70;
    const arms = [
      { id: 'M1', p: [-L,  L, 0], front: false, m: f ? f.m[0] : 0 },
      { id: 'M2', p: [ L,  L, 0], front: true,  m: f ? f.m[1] : 0 },
      { id: 'M3', p: [-L, -L, 0], front: false, m: f ? f.m[2] : 0 },
      { id: 'M4', p: [ L, -L, 0], front: true,  m: f ? f.m[3] : 0 },
    ];
    const center = proj(0, 0, 0);
    const nose = proj(44, 0, 2);

    const armPts = arms.map(a => ({
      ...a,
      pt: proj(...a.p),
      thrustTop: proj(a.p[0], a.p[1], 10 + a.m * 48)
    })).sort((a, b) => b.pt.depth - a.pt.depth);

    for (const a of armPts) {
      // Carbon arm beam
      ctx.strokeStyle = a.front ? '#475569' : '#334155';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(center.x, center.y);
      ctx.lineTo(a.pt.x, a.pt.y);
      ctx.stroke();

      // LED trim strip
      ctx.strokeStyle = a.front ? 'rgba(34,211,238,0.65)' : 'rgba(245,158,11,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(center.x + (a.pt.x - center.x) * 0.35, center.y + (a.pt.y - center.y) * 0.35);
      ctx.lineTo(center.x + (a.pt.x - center.x) * 0.78, center.y + (a.pt.y - center.y) * 0.78);
      ctx.stroke();

      // Rotor disc + spinning blur arc
      const rx = 25 * a.pt.scale, ry = 12 * a.pt.scale;
      ctx.fillStyle = a.front ? 'rgba(34,211,238,0.10)' : 'rgba(148,163,184,0.08)';
      ctx.strokeStyle = a.front ? 'rgba(34,211,238,0.55)' : 'rgba(148,163,184,0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(a.pt.x, a.pt.y, rx, ry, -roll * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (a.m > 0.08) {
        const ang = phase * (a.id === 'M1' || a.id === 'M4' ? 1 : -1);
        ctx.strokeStyle = a.front ? 'rgba(103,232,249,0.85)' : 'rgba(226,232,240,0.6)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(a.pt.x, a.pt.y, rx * 0.85, ry * 0.85, -roll * 0.4, ang, ang + 1.25);
        ctx.stroke();
      }

      // Thrust vector
      const tg = ctx.createLinearGradient(a.pt.x, a.pt.y, a.thrustTop.x, a.thrustTop.y);
      tg.addColorStop(0, 'rgba(16,185,129,0.25)');
      tg.addColorStop(1, '#10b981');
      ctx.strokeStyle = tg;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a.pt.x, a.pt.y);
      ctx.lineTo(a.thrustTop.x, a.thrustTop.y);
      ctx.stroke();

      // Motor hub + label
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(a.pt.x, a.pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 9.5px ui-monospace, monospace';
      ctx.fillText(a.id, a.pt.x - 7, a.pt.y + 15);
    }

    // Center FC chassis plate
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forward heading vector
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(nose.x, nose.y);
    ctx.stroke();

    // Animated Wind Gust Streamlines & Vector Badge
    const gust = f && f.gust ? f.gust : 0;
    if (Math.abs(gust) > 25) {
      const dir = gust > 0 ? 1 : -1;
      const len = clamp(Math.abs(gust) / 14, 28, 108);
      const y0 = 20;
      const xStart = dir > 0 ? 14 : W - 14;
      const xEnd = xStart + dir * len;

      // Flowing wind streaks
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) {
        const sy = 56 + k * 42;
        const shift = ((performance.now() * 0.22 + k * 55) % (W - 40));
        const sx = dir > 0 ? shift : W - shift;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + dir * 28, sy);
        ctx.stroke();
      }

      // Main vector arrow
      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(xStart, y0);
      ctx.lineTo(xEnd, y0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(xEnd, y0);
      ctx.lineTo(xEnd - dir * 8, y0 - 4.5);
      ctx.lineTo(xEnd - dir * 8, y0 + 4.5);
      ctx.closePath();
      ctx.fill();

      ctx.font = '700 10.5px ui-monospace, monospace';
      ctx.fillText(`GUST ${gust.toFixed(0)} °/s²`, dir > 0 ? 14 : W - 118, y0 + 15);
    }
  }

  // =========================================================================
  // HiDPI Multi-Channel Oscilloscope
  // =========================================================================
  const cvScope = document.getElementById('cvScope');

  function drawScope() {
    const { ctx, W, H } = fitHiDPI(cvScope);
    ctx.clearRect(0, 0, W, H);

    // Fine precision grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const y = Math.round((H / 6) * i) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let i = 1; i < 10; i++) {
      const x = Math.round((W / 10) * i) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    // Zero baseline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, H / 2 + 0.5); ctx.lineTo(W, H / 2 + 0.5); ctx.stroke();
    ctx.setLineDash([]);

    const buf = state.buf;
    if (buf.length < 2) return;
    const ax = state.axis;

    const defs = [
      { key: 'sp',  col: '#e2e8f0', lw: 1.4, dash: [4, 3], fn: f => f.sp[ax] },
      { key: 'act', col: '#22d3ee', lw: 2.1, fill: 'rgba(34,211,238,0.08)', fn: f => f.g[ax] },
      { key: 'ang', col: '#10b981', lw: 2.0, fn: f => f.rpy[ax] * 5.0 },
      { key: 'p',   col: '#fbbf24', lw: 1.3, fn: f => f.p[ax] * 200.0 },
      { key: 'i',   col: '#a78bfa', lw: 1.7, fn: f => f.i[ax] * 200.0 },
      { key: 'd',   col: '#fb7185', lw: 1.2, fn: f => f.d[ax] * 200.0 },
      { key: 'z2',  col: '#f59e0b', lw: 2.0, fn: f => f.z2[ax] / 10.0 },
    ].filter(c => state.channels[c.key]);

    let maxAbs = 90;
    for (const c of defs) {
      for (const f of buf) {
        const v = Math.abs(c.fn(f));
        if (v > maxAbs) maxAbs = v;
      }
    }
    const yMax = Math.ceil(maxAbs / 30) * 30;
    document.getElementById('scopeScale').textContent = `${t('scalePrefix')}: ±${yMax}`;

    ctx.fillStyle = '#64748b';
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(`+${yMax}`, 7, 13);
    ctx.fillText('0', 7, H / 2 - 4);
    ctx.fillText(`-${yMax}`, 7, H - 6);

    const dx = W / (MAX_PTS - 1);
    const xOff = W - (buf.length - 1) * dx;

    for (const c of defs) {
      ctx.save();
      ctx.strokeStyle = c.col;
      ctx.lineWidth = c.lw;
      ctx.lineJoin = 'round';
      if (c.dash) ctx.setLineDash(c.dash);

      ctx.beginPath();
      for (let i = 0; i < buf.length; i++) {
        const x = xOff + i * dx;
        const y = H / 2 - (c.fn(buf[i]) / yMax) * (H * 0.43);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (c.fill) {
        ctx.lineTo(xOff + (buf.length - 1) * dx, H / 2);
        ctx.lineTo(xOff, H / 2);
        ctx.closePath();
        ctx.fillStyle = c.fill;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function updateReadouts(f) {
    const fmtDeg = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°`;
    document.getElementById('valRoll').textContent = fmtDeg(f.rpy[0]);
    document.getElementById('valPitch').textContent = fmtDeg(f.rpy[1]);
    document.getElementById('valYaw').textContent = fmtDeg(f.rpy[2]);
    document.getElementById('valGx').textContent = `${f.g[0].toFixed(1)} °/s`;
    document.getElementById('valGy').textContent = `${f.g[1].toFixed(1)} °/s`;
    document.getElementById('valGz').textContent = `${f.g[2].toFixed(1)} °/s`;

    for (let i = 0; i < 4; i++) {
      const pct = Math.round(clamp(f.m[i] * 100, 0, 100));
      document.getElementById(`m${i}v`).textContent = `${pct}%`;
      document.getElementById(`m${i}b`).style.width = `${pct}%`;
    }

    const ax = state.axis;
    document.getElementById('mSp').textContent = f.sp[ax].toFixed(1);
    document.getElementById('mAct').textContent = f.g[ax].toFixed(1);
    document.getElementById('mP').textContent = f.p[ax].toFixed(3);
    document.getElementById('mI').textContent = f.i[ax].toFixed(3);
    document.getElementById('mZ2').textContent = f.z2[ax].toFixed(1);

    document.getElementById('fmBadge').textContent = `${t('modePrefix')}: ${f.fm || 'ANGL'}`;
    document.getElementById('ctlText').textContent = f.ctl || state.ctl;
    const armPill = document.getElementById('armPill');
    document.getElementById('armText').textContent = f.arm ? t('armed') : t('disarmed');
    armPill.classList.toggle('armed', !!f.arm);
    document.getElementById('hzPill').textContent = `${state.fpsTimes.length.toFixed(0)} Hz`;
    document.getElementById('gustReadout').textContent = `${(f.gust || 0).toFixed(0)} °/s²`;
    document.getElementById('footerStats').textContent =
      `Frames: ${state.frameCount} · Buffer: ${state.buf.length} · Bat: ${(f.bat || 0).toFixed(2)}V`;
  }

  // =========================================================================
  // Web Serial API Transport
  // =========================================================================
  function logTerm(msg) {
    const el = document.getElementById('termLog');
    el.textContent += (el.textContent ? '\n' : '') + msg;
    if (el.textContent.length > 14000) el.textContent = el.textContent.slice(-10000);
    el.scrollTop = el.scrollHeight;
  }
  window.clearTerm = () => { document.getElementById('termLog').textContent = ''; };

  async function sendSerial(line) {
    logTerm('> ' + line);
    if (state.mode === 'serial' && state.serial.writer) {
      await state.serial.writer.write(new TextEncoder().encode(line + '\n'));
    } else {
      handleSimCli(line);
    }
  }
  window.sendQuick = cmd => sendSerial(cmd);

  function handleSimCli(line) {
    const parts = line.trim().split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    if (cmd === 'help') {
      logTerm('SIM CLI: dump pid | set <param> <val> | pidmode <BASIC|ADRC> | step <roll|pitch> <deg> <ms> | calimu');
    } else if (cmd === 'dump') {
      logTerm(Object.entries(state.params).map(([k, v]) => `${k.padEnd(16)} ${v}`).join('\n'));
    } else if (cmd === 'pidmode' && parts[1]) {
      setControllerMode(parts[1].toUpperCase(), false);
      logTerm(`PID: switched to ${state.ctl}`);
    } else if (cmd === 'calimu') {
      sim = createSimPlant();
      logTerm('IMU: simulated calibration complete (offsets zeroed)');
    } else if (cmd === 'pimu') {
      logTerm('IMU samp_hz:1000 loop_hz:1000 miss_cnt:0 (SIM)');
    } else {
      logTerm(`OK (sim): ${line}`);
    }
  }

  function parseSerialLine(line) {
    const s = line.trim();
    if (!s) return;
    if (s.startsWith('@GCS ')) {
      try { ingestFrame(JSON.parse(s.slice(5))); } catch (_) {}
      return;
    }
    const m = s.match(/^(pid_\w+)\s+([-\d.]+|\w+)/);
    if (m) {
      const [, k, v] = m;
      if (k === 'pid_gizmo' && (v === 'BASIC' || v === 'ADRC')) {
        setControllerMode(v, false);
      } else if (!isNaN(Number(v))) {
        const num = Number(v);
        if (k in state.params) syncParamUI(k, num);
        if (state.ctl === 'ADRC') {
          if (k === 'pid_kp0' && num > 0) syncParamUI('adrc_wc', num);
          if (k === 'pid_ki0' && num > 0) syncParamUI('adrc_wo', num);
          if (k === 'pid_ka0' && num > 0) syncParamUI('adrc_b0', num);
          if (k === 'pid_kb0' && num >= 0) syncParamUI('adrc_kff', num);
          if (k === 'pid_kd0' && num >= 0) syncParamUI('adrc_kd', num);
          if (k === 'pid_i_limit' && num > 0) syncParamUI('adrc_ilim', num);
        }
      }
    }
    logTerm(s);
  }

  function updateConnUI() {
    const pill = document.getElementById('connPill');
    const txt = document.getElementById('connText');
    const btn = document.getElementById('btnConnect');
    const simBtn = document.getElementById('btnSimToggle');
    if (state.mode === 'serial') {
      pill.className = 'chip live';
      txt.textContent = t('liveBadge');
      btn.textContent = t('disconnect');
      simBtn.classList.remove('active');
    } else {
      pill.className = 'chip sim';
      txt.textContent = t('simBadge');
      btn.textContent = t('connect');
      simBtn.classList.add('active');
    }
  }

  async function toggleSerialConnect() {
    if (state.serial.connected) { await disconnectSerial(); return; }
    if (!('serial' in navigator)) {
      logTerm('ERROR: Web Serial API requires desktop Chrome or Edge.');
      return;
    }
    try {
      const port = await navigator.serial.requestPort();
      const baudRate = Number(document.getElementById('baudSel').value) || 115200;
      await port.open({ baudRate });
      state.serial.port = port;
      state.serial.writer = port.writable.getWriter();
      state.serial.reader = port.readable.getReader();
      state.serial.connected = true;
      state.mode = 'serial';
      updateConnUI();
      logTerm(`Web Serial connected @ ${baudRate} baud. Starting @GCS 50 Hz stream...`);
      await sendSerial('dump pid');
      await sendSerial('webgcs 50');

      const dec = new TextDecoder();
      while (state.serial.connected) {
        const { value, done } = await state.serial.reader.read();
        if (done) break;
        state.serial.rxBuf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = state.serial.rxBuf.indexOf('\n')) >= 0) {
          const line = state.serial.rxBuf.slice(0, idx);
          state.serial.rxBuf = state.serial.rxBuf.slice(idx + 1);
          parseSerialLine(line);
        }
      }
    } catch (err) {
      logTerm('Serial error: ' + err.message);
      await disconnectSerial();
    }
  }

  async function disconnectSerial() {
    try { if (state.serial.writer && state.serial.connected) await sendSerial('webgcs off'); } catch (_) {}
    state.serial.connected = false;
    try { if (state.serial.reader) { await state.serial.reader.cancel(); state.serial.reader.releaseLock(); } } catch (_) {}
    try { if (state.serial.writer) { state.serial.writer.releaseLock(); } } catch (_) {}
    try { if (state.serial.port) { await state.serial.port.close(); } } catch (_) {}
    state.serial.port = state.serial.reader = state.serial.writer = null;
    state.mode = 'sim';
    updateConnUI();
    logTerm('Disconnected; resumed Simulator Mode.');
  }

  // =========================================================================
  // UI Bindings
  // =========================================================================
  function syncParamUI(key, val) {
    state.params[key] = val;
    const r = document.querySelector(`input[data-p="${key}"]`);
    const n = document.querySelector(`input[data-pn="${key}"]`);
    if (r) r.value = val;
    if (n) n.value = val;
  }

  document.querySelectorAll('input[data-p]').forEach(r => {
    const key = r.dataset.p;
    const n = document.querySelector(`input[data-pn="${key}"]`);
    r.addEventListener('input', () => { const v = Number(r.value); state.params[key] = v; if (n) n.value = v; });
    if (n) n.addEventListener('change', () => { const v = Number(n.value); state.params[key] = v; r.value = v; });
  });

  function bindSliderPair(rId, nId, onChange) {
    const r = document.getElementById(rId), n = document.getElementById(nId);
    r.addEventListener('input', () => { n.value = r.value; if (onChange) onChange(Number(r.value)); });
    n.addEventListener('change', () => { r.value = n.value; if (onChange) onChange(Number(n.value)); });
  }
  bindSliderPair('gustAmp', 'gustAmpNum', v => { sim.gustAmp = v; });
  bindSliderPair('simStick', 'simStickNum', v => { sim.stickDeg[state.axis] = v; });
  bindSliderPair('stepAmp', 'stepAmpNum');
  bindSliderPair('stepDur', 'stepDurNum');

  function setControllerMode(ctl, sendToFc = true) {
    state.ctl = ctl;
    document.querySelectorAll('#ctlSeg button').forEach(b => b.classList.toggle('active', b.dataset.ctl === ctl));
    document.getElementById('panelBasic').style.display = ctl === 'BASIC' ? 'flex' : 'none';
    document.getElementById('panelAdrc').style.display = ctl === 'ADRC' ? 'flex' : 'none';
    document.getElementById('ctlText').textContent = ctl;
    if (sendToFc && state.mode === 'serial') sendSerial(`pidmode ${ctl}`);
  }

  document.querySelectorAll('#ctlSeg button').forEach(b => b.addEventListener('click', () => setControllerMode(b.dataset.ctl, true)));
  document.querySelectorAll('#axisSeg button').forEach(b => b.addEventListener('click', () => {
    state.axis = Number(b.dataset.axis);
    document.querySelectorAll('#axisSeg button').forEach(x => x.classList.toggle('active', x === b));
  }));
  document.querySelectorAll('#langSeg button').forEach(b => b.addEventListener('click', () => {
    state.lang = b.dataset.lang;
    localStorage.setItem('mf_gcs_lang', state.lang);
    applyI18n();
  }));
  document.querySelectorAll('.ch-pill').forEach(pill => {
    const k = pill.dataset.ch;
    pill.classList.toggle('on', !!state.channels[k]);
    pill.addEventListener('click', () => {
      state.channels[k] = !state.channels[k];
      pill.classList.toggle('on', state.channels[k]);
    });
  });

  window.applyPreset = name => {
    if (name === 'pid_default') {
      setControllerMode('BASIC', true);
      syncParamUI('pid_kp0', 45); syncParamUI('pid_ki0', 80); syncParamUI('pid_kd0', 30);
      syncParamUI('pid_angl_mult', 5); syncParamUI('pid_i_limit', 15); syncParamUI('pid_filt0_freq', 30);
    } else if (name === 'adrc_nom') {
      setControllerMode('ADRC', true);
      syncParamUI('adrc_wc', 22); syncParamUI('adrc_wo', 75); syncParamUI('adrc_b0', 18000);
      syncParamUI('adrc_kff', 1.0); syncParamUI('adrc_kd', 8); syncParamUI('adrc_ilim', 35);
    } else if (name === 'adrc_gust') {
      setControllerMode('ADRC', true);
      syncParamUI('adrc_wc', 28); syncParamUI('adrc_wo', 105); syncParamUI('adrc_b0', 18000);
      syncParamUI('adrc_kff', 1.0); syncParamUI('adrc_kd', 10); syncParamUI('adrc_ilim', 45);
    }
    logTerm(`[PRESET] ${name}`);
  };

  document.getElementById('btnApplyParams').addEventListener('click', async () => {
    if (state.mode === 'serial') {
      if (state.ctl === 'BASIC') {
        await sendSerial(`set pid_kp0 ${state.params.pid_kp0}`);
        await sendSerial(`set pid_ki0 ${state.params.pid_ki0}`);
        await sendSerial(`set pid_kd0 ${state.params.pid_kd0}`);
        await sendSerial(`set pid_angl_mult ${state.params.pid_angl_mult}`);
        await sendSerial(`set pid_i_limit ${state.params.pid_i_limit}`);
        await sendSerial(`set pid_filt0_freq ${state.params.pid_filt0_freq}`);
      } else {
        await sendSerial(`set pid_kp0 ${state.params.adrc_wc}`);
        await sendSerial(`set pid_ki0 ${state.params.adrc_wo}`);
        await sendSerial(`set pid_ka0 ${state.params.adrc_b0}`);
        await sendSerial(`set pid_kb0 ${state.params.adrc_kff}`);
        await sendSerial(`set pid_kd0 ${state.params.adrc_kd}`);
        await sendSerial(`set pid_i_limit ${state.params.adrc_ilim}`);
      }
    } else {
      logTerm(`[SIM] Live ${state.ctl} parameters applied.`);
    }
  });

  document.getElementById('btnReadParams').addEventListener('click', () => sendSerial('dump pid'));
  document.getElementById('btnSaveFlash').addEventListener('click', () => sendSerial('save'));
  document.getElementById('btnConnect').addEventListener('click', toggleSerialConnect);
  document.getElementById('btnSimToggle').addEventListener('click', () => {
    if (state.serial.connected) disconnectSerial();
    else { state.mode = 'sim'; updateConnUI(); }
  });
  document.getElementById('btnEstop').addEventListener('click', () => {
    sim.gustActive = false; sim.stepActive = false; sim.stickDeg = [0, 0, 0];
    state.stepCapture.active = false;
    state.stepCapture.statusKey = 'cancelled';
    document.getElementById('stepStatus').textContent = t('cancelled');
    if (state.mode === 'serial') { sendSerial('step off'); sendSerial('webgcs off'); }
    logTerm('[E-STOP] Cleared step/gust and halted stream.');
  });

  document.getElementById('btnInjectGust').addEventListener('click', () => {
    sim.gustType = document.getElementById('gustType').value;
    sim.gustAmp = Number(document.getElementById('gustAmpNum').value) || 1200;
    sim.gustActive = sim.gustType !== 'none';
    sim.gustStart = sim.t;
    logTerm(`[GUST] ${sim.gustType} torque=${sim.gustAmp} deg/s²`);
  });
  document.getElementById('btnZeroStick').addEventListener('click', () => {
    sim.stickDeg = [0, 0, 0];
    document.getElementById('simStick').value = 0;
    document.getElementById('simStickNum').value = 0;
  });
  document.getElementById('btnResetSim').addEventListener('click', () => {
    sim = createSimPlant();
    state.buf = [];
    logTerm('[SIM] Plant reset.');
  });
  document.getElementById('btnDuel').addEventListener('click', runGustDuel);

  document.getElementById('btnRunStep').addEventListener('click', () => {
    const amp = Number(document.getElementById('stepAmpNum').value) || 15;
    const dur = Number(document.getElementById('stepDurNum').value) || 1200;
    const axName = ['roll', 'pitch', 'yaw'][state.axis];
    state.stepCapture = { active: true, statusKey: 'recording', axis: state.axis, targetDeg: amp, startMs: performance.now(), durMs: dur, samples: [] };
    document.getElementById('stepStatus').textContent = t('recording');
    if (state.mode === 'serial') {
      sendSerial(`step ${axName} ${amp} ${dur}`);
    } else {
      sim.stepActive = true;
      sim.stepAxis = state.axis;
      sim.stepAmp = amp;
      sim.stepEnd = sim.t + dur / 1000;
      logTerm(`[STEP] Simulated ${axName} +${amp}° for ${dur}ms`);
    }
  });
  document.getElementById('btnStopStep').addEventListener('click', () => {
    state.stepCapture.active = false;
    state.stepCapture.statusKey = 'cancelled';
    sim.stepActive = false;
    document.getElementById('stepStatus').textContent = t('cancelled');
    if (state.mode === 'serial') sendSerial('step off');
  });

  document.getElementById('btnPause').addEventListener('click', () => {
    state.paused = !state.paused;
    const btn = document.getElementById('btnPause');
    btn.textContent = state.paused ? t('resume') : t('pause');
    btn.classList.toggle('active', state.paused);
  });
  document.getElementById('btnClearPlot').addEventListener('click', () => { state.buf = []; });
  document.getElementById('btnExportCsv').addEventListener('click', () => {
    if (!state.buf.length) return;
    const hdr = 't_ms,roll,pitch,yaw,gx,gy,gz,sp_r,sp_p,sp_y,p_r,i_r,d_r,z2_r,u_r,m0,m1,m2,m3,ctl\n';
    const rows = state.buf.map(f =>
      [f.t, ...f.rpy, ...f.g, ...f.sp, f.p[0], f.i[0], f.d[0], f.z2[0], f.u[0], ...f.m, f.ctl].join(',')
    ).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([hdr + rows], { type: 'text/csv' }));
    a.download = `madflight_gcs_${Date.now()}.csv`;
    a.click();
  });

  document.getElementById('btnSendCmd').addEventListener('click', () => {
    const inp = document.getElementById('termCmd');
    if (inp.value.trim()) { sendSerial(inp.value.trim()); inp.value = ''; }
  });
  document.getElementById('termCmd').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btnSendCmd').click();
  });

  // =========================================================================
  // Boot & Loops
  // =========================================================================
  applyI18n();
  document.getElementById('termLog').textContent = t('termReady');

  setInterval(() => {
    if (state.mode !== 'sim') return;
    let frame = null;
    for (let k = 0; k < 20; k++) {
      frame = stepPhysics(sim, 0.001, state.ctl, state.params, 0.6);
    }
    if (frame) ingestFrame(frame);
  }, 20);

  function renderLoop() {
    draw3D(state.lastFrame);
    drawScope();
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);
})();

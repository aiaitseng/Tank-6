// Pure Web Audio API Tank Acoustic Synthesizer (Engine + Main Gun)
// Zero external audio files required — fully compatible with offline & GitHub Pages static hosting.

let audioCtx = null;
let masterGain = null;
let analyser = null;
let noiseBuffer = null;
let engineNodes = null;
let visualizerRafId = null;
let isMuted = false;
let currentVolume = 0.7;

const ENGINE_IDLE_RPM = 720;
const ENGINE_CRUISE_RPM = 1650;
const ENGINE_MAX_RPM = 2450;

function ensureAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = isMuted ? 0 : currentVolume;

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.78;

    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = ctx.sampleRate * 2.5;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Slight pink-noise shaping for deeper blast & diesel exhaust warmth
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, b0 + b1 + b2 + white * 0.18));
  }
  noiseBuffer = buffer;
  return noiseBuffer;
}

export function detectEngineProfile(tank) {
  const eng = (tank.engine || '').toLowerCase();
  if (eng.includes('渦輪') || eng.includes('agt1500')) {
    return {
      kind: 'turbine',
      label: '燃氣渦輪引擎聲學特徵',
      desc: '高轉速壓縮機高頻哨音搭配連續氣流排氣聲浪'
    };
  }
  if (eng.includes('二行程') || eng.includes('6td')) {
    return {
      kind: 'twostroke',
      label: '二行程高轉速柴油聲學特徵',
      desc: '緊湊高頻活塞爆發脈衝與機械增壓嘯聲'
    };
  }
  if (eng.includes('氣冷') || eng.includes('avds')) {
    return {
      kind: 'aircooled',
      label: '氣冷 V12 柴油引擎聲學特徵',
      desc: '厚重機械氣門撞擊聲與強勁低頻排氣脈動'
    };
  }
  return {
    kind: 'v12diesel',
    label: '重型 V12 渦輪柴油聲學特徵',
    desc: '低沉 12 缸錯位點火轟鳴與雙渦輪增壓嘶鳴'
  };
}

export function setMasterVolume(val) {
  currentVolume = Math.max(0, Math.min(1, Number(val)));
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(isMuted ? 0 : currentVolume, audioCtx.currentTime, 0.03);
  }
}

export function setMuted(muted) {
  isMuted = Boolean(muted);
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(isMuted ? 0 : currentVolume, audioCtx.currentTime, 0.03);
  }
}

export function getAudioState() {
  return {
    volume: currentVolume,
    muted: isMuted,
    engineRunning: Boolean(engineNodes),
    rpmMode: engineNodes ? engineNodes.rpmMode : 'idle'
  };
}

export function getRpmTargetValue(mode) {
  if (mode === 'max') return ENGINE_MAX_RPM;
  if (mode === 'cruise') return ENGINE_CRUISE_RPM;
  return ENGINE_IDLE_RPM;
}

export function startEngineAudio(tank, rpmMode = 'idle') {
  const ctx = ensureAudioContext();
  if (!ctx) return false;

  if (engineNodes) {
    setEngineRpm(rpmMode);
    return true;
  }

  const profile = detectEngineProfile(tank);
  const now = ctx.currentTime;

  const engineBus = ctx.createGain();
  engineBus.gain.setValueAtTime(0.001, now);
  engineBus.gain.exponentialRampToValueAtTime(0.45, now + 0.55);
  engineBus.connect(masterGain);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = profile.kind === 'turbine' ? 1900 : 280;
  filter.Q.value = profile.kind === 'turbine' ? 2.4 : 3.2;
  filter.connect(engineBus);

  const nodesToClean = [engineBus, filter];
  let setPitchFn = () => {};

  if (profile.kind === 'turbine') {
    // Gas turbine: compressor whine + jet air roar
    const whineOsc = ctx.createOscillator();
    whineOsc.type = 'sine';
    const whineSub = ctx.createOscillator();
    whineSub.type = 'triangle';
    const whineGain = ctx.createGain();
    whineGain.gain.value = 0.14;

    const airNoise = ctx.createBufferSource();
    airNoise.buffer = getNoiseBuffer(ctx);
    airNoise.loop = true;

    const airBand = ctx.createBiquadFilter();
    airBand.type = 'bandpass';
    airBand.frequency.value = 650;
    airBand.Q.value = 0.9;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.36;

    whineOsc.connect(whineGain);
    whineSub.connect(whineGain);
    whineGain.connect(filter);

    airNoise.connect(airBand);
    airBand.connect(airGain);
    airGain.connect(engineBus);

    whineOsc.start(now);
    whineSub.start(now);
    airNoise.start(now);

    nodesToClean.push(whineOsc, whineSub, whineGain, airNoise, airBand, airGain);

    setPitchFn = (mode) => {
      const t = ctx.currentTime;
      const ratio = mode === 'max' ? 1.85 : mode === 'cruise' ? 1.38 : 1.0;
      whineOsc.frequency.setTargetAtTime(520 * ratio, t, 0.25);
      whineSub.frequency.setTargetAtTime(175 * ratio, t, 0.25);
      airBand.frequency.setTargetAtTime(620 * ratio, t, 0.25);
      airGain.gain.setTargetAtTime(0.32 * ratio, t, 0.25);
      filter.frequency.setTargetAtTime(1500 * ratio, t, 0.25);
    };
  } else {
    // Multi-cylinder Heavy Diesel: fundamental firing pulse + harmonic rumble + turbo spool
    const baseFreq =
      profile.kind === 'twostroke' ? 42 : profile.kind === 'aircooled' ? 31 : 27;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';

    // LFO amplitude modulation for authentic cylinder firing chug
    const pulseLfo = ctx.createOscillator();
    pulseLfo.type = 'sine';
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.16;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.55;

    // Turbo spool whistle + exhaust air noise
    const turboOsc = ctx.createOscillator();
    turboOsc.type = 'sine';
    const turboGain = ctx.createGain();
    turboGain.gain.value = 0.015;

    const exhaustNoise = ctx.createBufferSource();
    exhaustNoise.buffer = getNoiseBuffer(ctx);
    exhaustNoise.loop = true;
    const exhaustFilter = ctx.createBiquadFilter();
    exhaustFilter.type = 'lowpass';
    exhaustFilter.frequency.value = 340;
    const exhaustGain = ctx.createGain();
    exhaustGain.gain.value = 0.28;

    osc1.connect(rumbleGain);
    osc2.connect(rumbleGain);
    subOsc.connect(rumbleGain);
    pulseLfo.connect(lfoDepth);
    lfoDepth.connect(rumbleGain.gain);

    rumbleGain.connect(filter);
    turboOsc.connect(turboGain);
    turboGain.connect(engineBus);

    exhaustNoise.connect(exhaustFilter);
    exhaustFilter.connect(exhaustGain);
    exhaustGain.connect(engineBus);

    // Starter crank transient
    osc1.frequency.setValueAtTime(baseFreq * 0.55, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.45);

    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);
    pulseLfo.start(now);
    turboOsc.start(now);
    exhaustNoise.start(now);

    nodesToClean.push(
      osc1,
      osc2,
      subOsc,
      pulseLfo,
      lfoDepth,
      rumbleGain,
      turboOsc,
      turboGain,
      exhaustNoise,
      exhaustFilter,
      exhaustGain
    );

    setPitchFn = (mode) => {
      const t = ctx.currentTime;
      const mult = mode === 'max' ? 2.15 : mode === 'cruise' ? 1.52 : 1.0;
      osc1.frequency.setTargetAtTime(baseFreq * mult, t, 0.22);
      osc2.frequency.setTargetAtTime(baseFreq * 1.5 * mult, t, 0.22);
      subOsc.frequency.setTargetAtTime(baseFreq * 0.5 * mult, t, 0.22);
      pulseLfo.frequency.setTargetAtTime((profile.kind === 'twostroke' ? 18 : 11) * mult, t, 0.22);
      filter.frequency.setTargetAtTime(220 * mult + (mode === 'max' ? 140 : 0), t, 0.25);
      exhaustFilter.frequency.setTargetAtTime(300 * mult, t, 0.25);
      turboOsc.frequency.setTargetAtTime(980 * mult, t, 0.3);
      turboGain.gain.setTargetAtTime(mode === 'max' ? 0.055 : mode === 'cruise' ? 0.025 : 0.008, t, 0.3);
    };
  }

  engineNodes = {
    nodes: nodesToClean,
    bus: engineBus,
    rpmMode,
    setPitchFn
  };

  setPitchFn(rpmMode);
  return true;
}

export function setEngineRpm(rpmMode) {
  if (!engineNodes) return;
  engineNodes.rpmMode = rpmMode;
  engineNodes.setPitchFn(rpmMode);
}

export function stopEngineAudio() {
  if (!engineNodes || !audioCtx) {
    engineNodes = null;
    return;
  }
  const current = engineNodes;
  engineNodes = null;

  const t = audioCtx.currentTime;
  try {
    current.bus.gain.cancelScheduledValues(t);
    current.bus.gain.setValueAtTime(current.bus.gain.value, t);
    current.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  } catch {
    // Ignore
  }

  setTimeout(() => {
    for (const node of current.nodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
      } catch {
        // Ignore already stopped
      }
      try {
        node.disconnect();
      } catch {
        // Ignore
      }
    }
  }, 360);
}

export function playMainGunShot(tank) {
  const ctx = ensureAudioContext();
  if (!ctx) return false;

  const now = ctx.currentTime;
  const caliber = Number(tank.caliberMm) || 120;
  // Scale bass punch and decay length by caliber (105mm vs 120/125mm vs 130mm)
  const caliberScale = caliber >= 130 ? 1.2 : caliber >= 120 ? 1.0 : 0.82;

  // 1. Muzzle supersonic crack + cannon concussive blast noise
  const blastSrc = ctx.createBufferSource();
  blastSrc.buffer = getNoiseBuffer(ctx);

  const blastFilter = ctx.createBiquadFilter();
  blastFilter.type = 'lowpass';
  blastFilter.frequency.setValueAtTime(3800, now);
  blastFilter.frequency.exponentialRampToValueAtTime(160, now + 0.55 * caliberScale);

  const blastGain = ctx.createGain();
  blastGain.gain.setValueAtTime(0.001, now);
  blastGain.gain.linearRampToValueAtTime(1.0, now + 0.008);
  blastGain.gain.exponentialRampToValueAtTime(0.18, now + 0.16);
  blastGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.45 * caliberScale);

  blastSrc.connect(blastFilter);
  blastFilter.connect(blastGain);
  blastGain.connect(masterGain);

  blastSrc.start(now);
  blastSrc.stop(now + 1.6 * caliberScale);

  // 2. Sub-bass chest thump (shockwave impulse)
  const thumpOsc = ctx.createOscillator();
  thumpOsc.type = 'sine';
  thumpOsc.frequency.setValueAtTime(145 / caliberScale, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(28, now + 0.32 * caliberScale);

  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0.95, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42 * caliberScale);

  thumpOsc.connect(thumpGain);
  thumpGain.connect(masterGain);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.45 * caliberScale);

  // 3. Open-range distant valley echo tail
  const echoSrc = ctx.createBufferSource();
  echoSrc.buffer = getNoiseBuffer(ctx);
  const echoBand = ctx.createBiquadFilter();
  echoBand.type = 'bandpass';
  echoBand.frequency.value = 320;
  echoBand.Q.value = 1.2;

  const echoGain = ctx.createGain();
  echoGain.gain.setValueAtTime(0.0001, now + 0.22);
  echoGain.gain.linearRampToValueAtTime(0.24, now + 0.36);
  echoGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.1 * caliberScale);

  echoSrc.connect(echoBand);
  echoBand.connect(echoGain);
  echoGain.connect(masterGain);
  echoSrc.start(now + 0.22);
  echoSrc.stop(now + 2.2 * caliberScale);

  // 4. Metallic breech recoil & autoloader cycle click (if autoloader equipped)
  const clankDelay = now + 0.26;
  const clankOsc = ctx.createOscillator();
  clankOsc.type = 'square';
  clankOsc.frequency.setValueAtTime(760, clankDelay);
  clankOsc.frequency.exponentialRampToValueAtTime(240, clankDelay + 0.08);
  const clankGain = ctx.createGain();
  clankGain.gain.setValueAtTime(0.11, clankDelay);
  clankGain.gain.exponentialRampToValueAtTime(0.001, clankDelay + 0.11);
  clankOsc.connect(clankGain);
  clankGain.connect(masterGain);
  clankOsc.start(clankDelay);
  clankOsc.stop(clankDelay + 0.12);

  if (tank.autoloader) {
    const loaderTime = now + 0.72;
    const servoOsc = ctx.createOscillator();
    servoOsc.type = 'sawtooth';
    servoOsc.frequency.setValueAtTime(280, loaderTime);
    servoOsc.frequency.linearRampToValueAtTime(420, loaderTime + 0.35);
    const servoFilter = ctx.createBiquadFilter();
    servoFilter.type = 'bandpass';
    servoFilter.frequency.value = 600;
    const servoGain = ctx.createGain();
    servoGain.gain.setValueAtTime(0.001, loaderTime);
    servoGain.gain.linearRampToValueAtTime(0.06, loaderTime + 0.08);
    servoGain.gain.exponentialRampToValueAtTime(0.001, loaderTime + 0.45);
    servoOsc.connect(servoFilter);
    servoFilter.connect(servoGain);
    servoGain.connect(masterGain);
    servoOsc.start(loaderTime);
    servoOsc.stop(loaderTime + 0.48);
  }

  return true;
}

export function startAudioVisualizer(canvasEl) {
  stopAudioVisualizer();
  if (!canvasEl) return;

  const ctx2d = canvasEl.getContext('2d');
  if (!ctx2d) return;

  const drawFrame = () => {
    const width = canvasEl.width;
    const height = canvasEl.height;
    ctx2d.clearRect(0, 0, width, height);

    const isDark = document.documentElement.classList.contains('dark');
    const barColor = isDark ? '#67ab7d' : '#273e2f';
    const idleLineColor = isDark ? 'rgba(241, 239, 233, 0.22)' : 'rgba(26, 27, 24, 0.16)';

    if (!analyser) {
      // Quiet baseline when AudioContext not yet initialized
      ctx2d.strokeStyle = idleLineColor;
      ctx2d.lineWidth = 1.5;
      ctx2d.beginPath();
      ctx2d.moveTo(0, height / 2);
      ctx2d.lineTo(width, height / 2);
      ctx2d.stroke();
      visualizerRafId = requestAnimationFrame(drawFrame);
      return;
    }

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    const bars = 28;
    const gap = 3;
    const barWidth = (width - gap * (bars - 1)) / bars;

    for (let i = 0; i < bars; i++) {
      const sampleIdx = Math.min(bufferLength - 1, Math.floor((i * bufferLength) / (bars * 1.3)));
      const value = dataArray[sampleIdx] / 255;
      const barH = Math.max(3, Math.round(value * (height - 8)));
      const x = i * (barWidth + gap);
      const y = height - barH - 2;

      ctx2d.fillStyle = value > 0.04 ? barColor : idleLineColor;
      ctx2d.fillRect(x, y, barWidth, barH);
    }

    visualizerRafId = requestAnimationFrame(drawFrame);
  };

  visualizerRafId = requestAnimationFrame(drawFrame);
}

export function stopAudioVisualizer() {
  if (visualizerRafId !== null) {
    cancelAnimationFrame(visualizerRafId);
    visualizerRafId = null;
  }
}

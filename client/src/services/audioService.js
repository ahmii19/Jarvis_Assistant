let audioContext = null;

const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
};

let micStream = null;
let micAnalyser = null;
let micDataArray = null;
let micSource = null;
let volumeCallback = null;
let micAnimationId = null;

const analyseMicrophone = () => {
  if (!micAnalyser) return;
  micAnalyser.getByteTimeDomainData(micDataArray);
  let sum = 0;
  for (let i = 0; i < micDataArray.length; i++) {
    const val = (micDataArray[i] - 128) / 128;
    sum += val * val;
  }
  const rms = Math.sqrt(sum / micDataArray.length);
  if (volumeCallback) volumeCallback(Math.min(rms * 3, 1));
  micAnimationId = requestAnimationFrame(analyseMicrophone);
};

export const startMicrophone = async (onVolume) => {
  if (micStream) return;
  volumeCallback = onVolume;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = getAudioContext();
    micSource = ctx.createMediaStreamSource(micStream);
    micAnalyser = ctx.createAnalyser();
    micAnalyser.fftSize = 256;
    micDataArray = new Uint8Array(micAnalyser.frequencyBinCount);
    micSource.connect(micAnalyser);
    analyseMicrophone();
    return micStream;
  } catch (err) {
    throw new Error('Microphone access denied: ' + err.message);
  }
};

export const stopMicrophone = () => {
  if (micAnimationId) cancelAnimationFrame(micAnimationId);
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  micSource = null;
  micAnalyser = null;
  micDataArray = null;
  volumeCallback = null;
};

export const isMicrophoneActive = () => !!micStream;

let currentPlaybackSource = null;
let currentPlaybackResolve = null;
let playbackAnalyser = null;
let playbackDataArray = null;
let playbackCallback = null;
let playbackAnimationId = null;

const analysePlayback = () => {
  if (!playbackAnalyser) return;
  playbackAnalyser.getByteTimeDomainData(playbackDataArray);
  let sum = 0;
  for (let i = 0; i < playbackDataArray.length; i++) {
    const val = (playbackDataArray[i] - 128) / 128;
    sum += val * val;
  }
  const rms = Math.sqrt(sum / playbackDataArray.length);
  if (playbackCallback) playbackCallback(Math.min(rms * 2, 1));
  playbackAnimationId = requestAnimationFrame(analysePlayback);
};

export const playAudioBuffer = async (arrayBuffer, onWaveform) => {
  stopPlaybackAudio();

  const ctx = getAudioContext();
  const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));

  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  currentPlaybackSource = source;

  playbackAnalyser = ctx.createAnalyser();
  playbackAnalyser.fftSize = 256;
  playbackDataArray = new Uint8Array(playbackAnalyser.frequencyBinCount);
  playbackCallback = onWaveform || null;

  source.connect(playbackAnalyser);
  playbackAnalyser.connect(ctx.destination);
  source.start();

  if (playbackCallback) analysePlayback();

  return new Promise((resolve) => {
    currentPlaybackResolve = resolve;
    source.onended = () => {
      if (playbackAnimationId) cancelAnimationFrame(playbackAnimationId);
      playbackAnalyser = null;
      playbackDataArray = null;
      playbackCallback = null;
      if (currentPlaybackResolve === resolve) {
        currentPlaybackSource = null;
        currentPlaybackResolve = null;
      }
      resolve();
    };
  });
};

export const stopPlaybackAudio = () => {
  if (playbackAnimationId) cancelAnimationFrame(playbackAnimationId);
  playbackAnalyser = null;
  playbackDataArray = null;
  playbackCallback = null;
  if (currentPlaybackSource) {
    try { currentPlaybackSource.stop(); } catch (e) {}
    currentPlaybackSource = null;
  }
  if (currentPlaybackResolve) {
    const resolve = currentPlaybackResolve;
    currentPlaybackResolve = null;
    resolve();
  }
};

export const isAudioPlaying = () => !!currentPlaybackSource;

export const getWaveformData = (bars = 64) => {
  if (!micAnalyser) return new Array(bars).fill(0);
  const data = new Uint8Array(micAnalyser.frequencyBinCount);
  micAnalyser.getByteTimeDomainData(data);
  const step = Math.floor(data.length / bars);
  const result = [];
  for (let i = 0; i < bars; i++) {
    let sum = 0;
    for (let j = 0; j < step; j++) {
      sum += Math.abs(data[i * step + j] - 128);
    }
    result.push(sum / step / 128);
  }
  return result;
};

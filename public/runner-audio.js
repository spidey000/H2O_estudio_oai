import { effectClips, radioClips } from './runner-audio-clips.js';
import { rightChoice, runnerRoad } from './runner-model.js';
import { roadImpact } from './runner-road.js';

const assetPath = '/assets/runner/audio/';
const clips = { effects: effectClips, voices: radioClips };
const files = { effects: 'effects.mp3', voices: 'radio.mp3' };
const effectLevel = .26;
const voiceLevel = .66;

export const defaultRunnerAudio = Object.freeze({ effects: true, voices: true });

export const promptEffect = type => ({
  missing_factor: 'missing-factor', stark_pods: 'stark-pods',
  numerical_superiority: 'compare', ultron_shield: 'shield-gate'
})[type] ?? 'result-gate';

export function runnerTransitionAudio(before, after, event, gate, boss) {
  const effects = [];
  let voice;
  let priority = 1;
  if (event.type === 'drive') {
    const object = runnerRoad(gate,before)[before.road];
    const {kind}=object;
    if (kind==='supplies') {
      const hit=roadImpact(object,event.value,before.troops);
      if (after.delta > 0) effects.push(after.delta === object.risky ? 'power-pod' : 'pod-open');
      else if (after.delta < 0) effects.push(hit.kind === 'car' ? 'car-hit' : 'rubble-hit');
      else effects.push('clear');
    } else if (kind==='convoy') effects.push(after.delta<0 ? 'car-hit' : 'convoy-pass');
    else if (kind==='fork') effects.push('route-lock');
    else if (kind==='gap') effects.push(after.delta<0 ? 'rubble-hit' : 'land');
    else if (kind === 'pod') effects.push(after.delta > 0 ? 'pod-open' : 'pod-missed');
    else if (kind === 'trap') effects.push(after.delta<0 ? 'clash' : 'clear');
    else effects.push(after.delta < 0 ? ['pothole','worksite'].includes(kind) ? 'rubble-hit' : `${kind}-hit` : 'clear');
  } else if (event.type === 'answer') {
    const correct = rightChoice(gate,event.value);
    if (event.value === null) effects.push('portal-missed');
    else if (gate.shieldLayers) effects.push(correct ? 'shield-break' : 'shield-hold');
    else effects.push(correct ? 'correct' : 'wrong');
    if (after.reward) effects.push('pod-open');
    if (correct) voice = ({ missing_factor: 'factor', stark_pods: 'pods', numerical_superiority: 'compare', ultron_shield: 'shield' })[gate.type] ?? 'result';
  } else if (event.type === 'detour' || event.type === 'rescue') {
    effects.push('rescue');
    voice = 'rescue';
    priority = 2;
  } else if (event.type === 'fight' || event.type==='contact' && before.phase==='rally') {
    effects.push(boss ? 'core-surge' : 'armor-lock');
    voice = boss ? 'boss' : 'fight';
    priority = 2;
  } else if (before.phase === 'battle' && event.type === 'continue') {
    priority = 3;
    if (after.phase === 'complete') voice = 'mission-win';
    else if (after.phase === 'defeat' || after.phase === 'retreat' && after.detour) voice = 'mission-loss';
    else if (after.phase === 'retreat') voice = 'retreat';
    else voice = 'battle-win';
    effects.push(voice === 'retreat' ? 'battle-loss' : voice);
  }
  return { effects,voice,priority };
}

export function makeRunnerAudio({ settings, paused }) {
  const controller = new AbortController();
  const loads = {};
  const decoded = {};
  const sources = new Set();
  let context;
  let effects;
  let voices;
  let ownVoice;
  let voiceRequest;
  let generation = 0;
  let disposed = false;

  function load(channel) {
    return loads[channel] ??= fetch(assetPath + files[channel],{signal:controller.signal}).then(response => {
      if (!response.ok) throw new Error('Audio unavailable');
      return response.arrayBuffer();
    }).then(data => disposed ? null : context.decodeAudioData(data)).then(buffer => {
      decoded[channel] = buffer;
      return buffer;
    }).catch(() => {
      delete loads[channel];
      return null;
    });
  }

  function unlock() {
    if (disposed || !globalThis.AudioContext) return;
    const enabled = settings();
    if (!enabled.effects && !enabled.voices) return;
    if (!context) {
      try { context = new AudioContext(); } catch { return; }
      effects = context.createGain();
      voices = context.createGain();
      effects.gain.value = effectLevel;
      voices.gain.value = voiceLevel;
      effects.connect(context.destination);
      voices.connect(context.destination);
    }
    if (context.state !== 'running') context.resume().catch(() => {});
    if (enabled.effects) load('effects');
    if (enabled.voices) load('voices');
  }

  async function play(channel, name, request) {
    const clip = clips[channel][name];
    if (!context || disposed || paused() || !settings()[channel] || !clip) return;
    const revision = generation;
    const deadline = performance.now() + (request ? 1250 : 600);
    // Start decoded cues before a slow 3D frame can delay the next microtask.
    const buffer = decoded[channel] ?? await load(channel);
    if (!buffer || disposed || revision !== generation || paused() || !settings()[channel] ||
        context.state !== 'running' || performance.now() > deadline || request && voiceRequest !== request) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(request ? voices : effects);
    if (request) {
      ownVoice?.source.stop();
      ownVoice = { source, priority: request.priority };
      effects.gain.setTargetAtTime(.11,context.currentTime,.025);
    }
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      source.disconnect();
      if (ownVoice?.source === source) {
        ownVoice = null;
        effects.gain.setTargetAtTime(effectLevel,context.currentTime,.065);
      }
    };
    source.start(0,...clip);
  }

  function say(name, priority = 1) {
    if (!settings().voices || !context || disposed || paused() || (ownVoice?.priority ?? 0) > priority) return;
    const request = voiceRequest = { priority };
    play('voices',name,request);
  }

  function stop() {
    generation++;
    voiceRequest = null;
    ownVoice = null;
    for (const source of sources) source.stop();
    sources.clear();
    if (context) effects.gain.setTargetAtTime(effectLevel,context.currentTime,.025);
  }

  return {
    unlock,
    effect: name => play('effects',name),
    say,
    transition(plan) {
      for (const name of plan.effects) play('effects',name);
      if (plan.voice) say(plan.voice,plan.priority);
    },
    stop,
    dispose() {
      if (disposed) return;
      stop();
      disposed = true;
      controller.abort();
      context?.close().catch(() => {});
    }
  };
}

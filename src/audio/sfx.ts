import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const SOURCES = {
  step: require('../../assets/sfx/step.wav'),
  pickup: require('../../assets/sfx/pickup.wav'),
  unlock: require('../../assets/sfx/unlock.wav'),
  spotted: require('../../assets/sfx/spotted.wav'),
  caught: require('../../assets/sfx/caught.wav'),
  heartbeat: require('../../assets/sfx/heartbeat.wav'),
  creak: require('../../assets/sfx/creak.wav'),
  escape: require('../../assets/sfx/escape.wav'),
} as const;

export type SoundName = keyof typeof SOURCES;

const players: Partial<Record<SoundName, AudioPlayer>> = {};
let ready = false;

export function initSounds() {
  if (ready) return;
  ready = true;
  setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  for (const name of Object.keys(SOURCES) as SoundName[]) {
    players[name] = createAudioPlayer(SOURCES[name]);
  }
}

export function playSound(name: SoundName, volume = 1) {
  const player = players[name];
  if (!player) return;
  player.volume = volume;
  player.seekTo(0).catch(() => undefined);
  player.play();
}

export function releaseSounds() {
  for (const player of Object.values(players)) player?.remove();
  for (const name of Object.keys(players) as SoundName[]) delete players[name];
  ready = false;
}

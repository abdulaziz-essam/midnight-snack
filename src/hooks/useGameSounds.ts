import { useCallback, useEffect, useRef } from 'react';
import { initSounds, playSound, releaseSounds } from '../audio/sfx';
import { CREAK, FOOTSTEP_INTERVAL, HEARTBEAT, VOLUME } from '../constants/audio';
import type { Game } from '../game/engine/Game';
import type { GameEvent } from '../game/types';
import { useGameEvent } from './useGameEvent';

const playEventSound = (event: GameEvent) => {
  switch (event) {
    case 'pickup':
      playSound('pickup', VOLUME.pickup);
      break;
    case 'unlocked':
      playSound('pickup', VOLUME.pickup);
      playSound('unlock', VOLUME.unlock);
      break;
    case 'unplugged':
      playSound('unlock', VOLUME.unlock);
      break;
    case 'spotted':
      playSound('spotted', VOLUME.spotted);
      break;
    case 'lost':
      playSound('caught', VOLUME.caught);
      break;
    case 'won':
      playSound('escape', VOLUME.escape);
      break;
    default:
      break;
  }
};

export function useGameSounds(game: Game) {
  const timers = useRef<{ step: number; heart: number; creak: number }>({ step: 0, heart: 0, creak: CREAK.firstDelay });

  useEffect(() => {
    initSounds();
    return releaseSounds;
  }, []);

  useGameEvent(game, playEventSound);

  const tickCreaks = useCallback((dt: number) => {
    const t = timers.current;
    t.creak -= dt;
    if (t.creak > 0) return;
    playSound('creak', CREAK.minVolume + Math.random() * CREAK.volumeJitter);
    t.creak = CREAK.minInterval + Math.random() * CREAK.intervalJitter;
  }, []);

  const tickFootsteps = useCallback((dt: number) => {
    const t = timers.current;
    t.step -= dt;
    if (!game.player.path.length || game.hidden() || t.step > 0) return;
    playSound('step', VOLUME.step);
    t.step = FOOTSTEP_INTERVAL;
  }, [game]);

  const tickHeartbeat = useCallback((dt: number) => {
    const t = timers.current;
    t.heart -= dt;
    const threat = game.nearestThreat();
    if (threat >= HEARTBEAT.range || t.heart > 0) return;
    const closeness = 1 - threat / HEARTBEAT.range;
    playSound('heartbeat', HEARTBEAT.minVolume + closeness * HEARTBEAT.volumeBoost);
    t.heart = HEARTBEAT.slowestInterval - closeness * HEARTBEAT.speedUp;
  }, [game]);

  return useCallback((dt: number) => {
    tickCreaks(dt);
    if (game.mode !== 'play') return;
    tickFootsteps(dt);
    tickHeartbeat(dt);
  }, [game, tickCreaks, tickFootsteps, tickHeartbeat]);
}

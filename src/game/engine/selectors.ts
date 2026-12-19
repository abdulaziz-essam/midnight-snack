import { STARS } from '../../constants/game';
import type { Game } from './Game';
import type { Mode } from '../types';

export interface GameSnapshot {
  levelIndex: number;
  levelCount: number;
  levelName: string;
  cookiesGot: number;
  cookiesTotal: number;
  spotted: number;
  guardCount: number;
  hasBoss: boolean;
  mode: Mode;
  playTime: number;
  stars: number;
}

export const selectSnapshot = (game: Game): GameSnapshot => ({
  levelIndex: game.levelIndex,
  levelCount: game.levelCount,
  levelName: game.level.name,
  cookiesGot: game.cookiesGot,
  cookiesTotal: game.cookies.length,
  spotted: game.spotted,
  guardCount: game.guards.length,
  hasBoss: game.boss !== null,
  mode: game.mode,
  playTime: game.playTime,
  stars: game.stars,
});

export const selectLevelLabel = (s: GameSnapshot) => `${s.levelIndex + 1}/${s.levelCount}`;

export const selectCookieLabel = (s: GameSnapshot) => `${s.cookiesGot}/${s.cookiesTotal}`;

export const selectWasSpotted = (s: GameSnapshot) => s.spotted > 0;

export const selectIsFirstLevel = (s: GameSnapshot) => s.levelIndex === 0;

export const selectIsLastLevel = (s: GameSnapshot) => s.levelIndex === s.levelCount - 1;

export const selectStarsText = (s: GameSnapshot) => '★'.repeat(s.stars) + '☆'.repeat(STARS.max - s.stars);

export const selectResultSummary = (s: GameSnapshot) =>
  `${s.playTime.toFixed(1)} s · spotted ${s.spotted} time${s.spotted === 1 ? '' : 's'}`;

export const selectLevelBriefing = (s: GameSnapshot) =>
  s.hasBoss
    ? `${s.cookiesTotal} cookies, then pull the plug at the wall. The Big Upright is awake.`
    : `${s.cookiesTotal} cookies. ${s.guardCount} vacuums. Don’t let them see you.`;

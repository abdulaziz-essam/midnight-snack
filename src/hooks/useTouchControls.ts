import { useMemo, useRef } from 'react';
import type { GestureResponderEvent, ViewProps } from 'react-native';
import { INPUT } from '../constants/game';
import type { Game } from '../game/engine/Game';
import { dist } from '../game/world/math';
import type { Vec } from '../game/types';
import type { Renderer } from '../render/Renderer';

interface TouchState {
  start: Vec | null;
  fromPlayer: boolean;
  drawing: boolean;
}

const IDLE: TouchState = { start: null, fromPlayer: false, drawing: false };

type TouchHandlers = Pick<
  ViewProps,
  | 'onStartShouldSetResponder'
  | 'onMoveShouldSetResponder'
  | 'onResponderTerminationRequest'
  | 'onResponderGrant'
  | 'onResponderMove'
  | 'onResponderRelease'
  | 'onResponderTerminate'
>;

export function useTouchControls(game: Game, renderer: Renderer): TouchHandlers {
  const touch = useRef<TouchState>(IDLE);

  return useMemo(() => {
    const toWorld = (e: GestureResponderEvent) => renderer.toWorld(e.nativeEvent.locationX, e.nativeEvent.locationY);
    const reset = () => {
      touch.current = IDLE;
    };

    const beginDrawing = (state: TouchState, start: Vec) => {
      state.drawing = true;
      if (state.fromPlayer) game.clearPath();
      else game.walkTo(start);
    };

    return {
      onStartShouldSetResponder: () => true,
      onMoveShouldSetResponder: () => true,
      onResponderTerminationRequest: () => false,
      onResponderGrant: (e) => {
        if (game.mode !== 'play') return;
        const start = toWorld(e);
        touch.current = { start, fromPlayer: game.isNearPlayer(start), drawing: false };
      },
      onResponderMove: (e) => {
        const state = touch.current;
        if (!state.start || game.mode !== 'play') return;
        const p = toWorld(e);
        if (!state.drawing) {
          if (dist(p, state.start) < INPUT.dragThreshold) return;
          beginDrawing(state, state.start);
        }
        game.addPathPoint(p);
      },
      onResponderRelease: (e) => {
        const state = touch.current;
        if (state.start && !state.drawing && game.mode === 'play') game.walkTo(toWorld(e));
        reset();
      },
      onResponderTerminate: reset,
    };
  }, [game, renderer]);
}

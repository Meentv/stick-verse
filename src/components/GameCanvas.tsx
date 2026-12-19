import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { GameBridge } from '../game/core/GameBridge';
import type { GameRuntime } from '../game/core/GameRuntime';
import type { GameAction } from '../game/input/ActionInput';
import type { GameSession } from '../game/state/GameSession';

interface GameCanvasProps {
  bridge: GameBridge;
  session?: GameSession;
  initialPosition?: { x: number; y: number };
}

interface TouchControlHandlers {
  onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onLostPointerCapture: (event: ReactPointerEvent<HTMLButtonElement>) => void;
}

function PulseTouchButton({ session, handlers }: { session: GameSession; handlers: TouchControlHandlers }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  if (!snapshot.state?.player.abilities.includes('veyra-pulse')) return null;
  return <button aria-label="Verdant Pulse" data-testid="touch-ability" {...handlers}>Pulse</button>;
}

export function GameCanvas({ bridge, session, initialPosition = { x: 160, y: 400 } }: GameCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<GameRuntime | null>(null);
  const snapshot = useSyncExternalStore(bridge.subscribe, bridge.getSnapshot);
  const adventure = snapshot.scene === 'Adventure';

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    let runtime: GameRuntime | null = null;
    bridge.update({ status: 'loading', message: 'Loading game runtime…' });
    void import('../game/core/GameRuntime')
      .then(({ GameRuntime: Runtime }) => {
        if (cancelled) return;
        runtime = new Runtime(mount, bridge, initialPosition, session);
        runtimeRef.current = runtime;
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const detail = error instanceof Error ? error.message : 'Unknown runtime loading error.';
        bridge.update({ status: 'error', message: `Could not load the game runtime. ${detail}` });
      });
    return () => {
      cancelled = true;
      runtime?.destroy();
      runtime = null;
      runtimeRef.current = null;
    };
  }, [bridge, session, initialPosition.x, initialPosition.y]);

  const virtual = (action: GameAction, down: boolean) => (event: ReactPointerEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    if (down) event.currentTarget.setPointerCapture(event.pointerId);
    runtimeRef.current?.input.setVirtual(action, down);
  };

  const release = (action: GameAction) => (): void => {
    runtimeRef.current?.input.setVirtual(action, false);
  };

  const controlProps = (action: GameAction) => ({
    onPointerDown: virtual(action, true),
    onPointerUp: virtual(action, false),
    onPointerCancel: release(action),
    onLostPointerCapture: release(action),
  });

  return (
    <section className="game-layout" aria-label={adventure ? 'STICKVERSE adventure' : 'Game prototype'}>
      <div className="game-stage">
        <div ref={mountRef} className="game-mount" />
        {snapshot.status === 'loading' && <div className="loading-overlay" role="status">{snapshot.message}</div>}
        {snapshot.status === 'error' && <div className="error-overlay" role="alert">{snapshot.message}</div>}
      </div>
      <div className="runtime-strip" data-testid="runtime-status" data-status={snapshot.status} data-scene={snapshot.scene} data-map={snapshot.location.mapId}>
        <span>{snapshot.message}</span>
        <span
          data-testid="player-position"
          data-x={snapshot.player.x}
          data-y={snapshot.player.y}
          data-grounded={snapshot.player.grounded}
        >
          x {snapshot.player.x} · y {snapshot.player.y} · {snapshot.player.grounded ? 'grounded' : 'airborne'}
        </span>
      </div>
      {adventure && snapshot.prompt && !snapshot.dialogue && snapshot.menu === 'none' && <div className="interaction-prompt">
        <button data-testid="interact-button" data-interaction-id={snapshot.interactionId ?? ''} onClick={() => bridge.send({ type: 'interact', targetId: snapshot.interactionId ?? undefined })}>{snapshot.prompt}</button>
      </div>}
      <div className="touch-controls" aria-label="Touch controls">
        <div className="touch-group">
          <button aria-label="Move left" data-testid="touch-left" {...controlProps('left')}>Left</button>
          <button aria-label="Move right" data-testid="touch-right" {...controlProps('right')}>Right</button>
        </div>
        <div className="touch-group touch-actions">
          {adventure && <>
            <button aria-label="Interact" data-testid="touch-interact" onPointerDown={(event) => { event.preventDefault(); bridge.send({ type: 'interact', targetId: snapshot.interactionId ?? undefined }); }}>E</button>
            <button aria-label="Open menu" data-testid="touch-menu" onPointerDown={(event) => { event.preventDefault(); bridge.send({ type: 'open-menu', menu: 'pause' }); }}>Menu</button>
            <button aria-label="Attack" data-testid="touch-attack" {...controlProps('attack')}>Attack</button>
            <button aria-label="Heavy attack" data-testid="touch-heavy" {...controlProps('heavy')}>Heavy</button>
            <button aria-label="Dodge" data-testid="touch-dodge" {...controlProps('dodge')}>Dodge</button>
            <button aria-label="Hold to block" data-testid="touch-block" {...controlProps('block')}>Block</button>
            {session && <PulseTouchButton session={session} handlers={controlProps('ability')} />}
          </>}
          <button className="touch-jump" aria-label="Jump" data-testid="touch-jump" {...controlProps('jump')}>Jump</button>
        </div>
      </div>
    </section>
  );
}

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type { BabylonGameRuntime } from '../game3d/core/BabylonGameRuntime';
import type { RuntimeSnapshot3D } from '../game3d/core/RuntimeTypes3D';
import type { GameAction3D } from '../game3d/input/InputController3D';
import { createDefaultAppearance3D, createInitialState3D, objectiveForStage } from '../game3d/state/GameState3D';
import { SaveStore3D, type SaveSummary3D } from '../game3d/state/SaveStore3D';
import type { Appearance } from '../game3d/state/Appearance';
import { ORREN_JOURNAL_3D } from '../game3d/dialogue/orrenDialogue3D';
import { HAVENWOOD_JOURNAL_3D } from '../game3d/dialogue/havenwoodDialogue3D';

const CharacterCreator = lazy(() => import('./CharacterCreator').then((module) => ({ default: module.CharacterCreator })));

type Phase = 'title' | 'creator' | 'loading' | 'ready' | 'error';
type Notice = { text: string; tone: 'info' | 'success' | 'warning' | 'error' };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unknown error occurred.';
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}

function journalEntry3D(id: string): { title: string; text: string; category: string } | null {
  if (id === 'orren-expedition') return ORREN_JOURNAL_3D[id];
  if (id === 'mira-veyra-cost') return HAVENWOOD_JOURNAL_3D[id];
  return null;
}

function Bar({ label, value, max, kind, testId }: { label: string; value: number; max: number; kind: string; testId: string }) {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`game3d-bar game3d-bar-${kind}`} data-testid={testId} data-value={value} data-max={max}>
      <div className="game3d-bar-label"><span>{label}</span><span>{Math.ceil(value)} / {max}</span></div>
      <div className="game3d-bar-track"><div className="game3d-bar-fill" style={{ width: `${percentage}%` }} /></div>
    </div>
  );
}

function Overlay({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`game3d-overlay ${className}`}>{children}</div>;
}

interface TouchControlsProps {
  onAction: (action: GameAction3D, down: boolean) => void;
  onInteract: () => void;
}

function TouchControls({ onAction, onInteract }: TouchControlsProps) {
  const controlProps = (action: GameAction3D) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      onAction(action, true);
    },
    onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      onAction(action, false);
    },
    onPointerCancel: () => onAction(action, false),
    onLostPointerCapture: () => onAction(action, false),
  });
  return (
    <div className="game3d-touch-controls" aria-label="3D touch controls">
      <div className="game3d-dpad">
        <button className="game3d-dpad-up" aria-label="Move forward" data-testid="touch3d-forward" {...controlProps('forward')}><span className="game3d-dpad-icon game3d-dpad-icon-up" aria-hidden="true" /></button>
        <button className="game3d-dpad-left" aria-label="Move left" data-testid="touch3d-left" {...controlProps('left')}><span className="game3d-dpad-icon game3d-dpad-icon-left" aria-hidden="true" /></button>
        <button className="game3d-dpad-down" aria-label="Move backward" data-testid="touch3d-back" {...controlProps('back')}><span className="game3d-dpad-icon game3d-dpad-icon-down" aria-hidden="true" /></button>
        <button className="game3d-dpad-right" aria-label="Move right" data-testid="touch3d-right" {...controlProps('right')}><span className="game3d-dpad-icon game3d-dpad-icon-right" aria-hidden="true" /></button>
      </div>
      <div className="game3d-touch-actions">
        <button aria-label="Jump" data-testid="touch3d-jump" {...controlProps('jump')}>Jump</button>
        <button aria-label="Attack" data-testid="touch3d-attack" {...controlProps('attack')}>Attack</button>
        <button aria-label="Heavy attack" data-testid="touch3d-heavy" {...controlProps('heavy')}>Heavy</button>
        <button aria-label="Dodge" data-testid="touch3d-dodge" {...controlProps('dodge')}>Dodge</button>
        <button aria-label="Hold to block" data-testid="touch3d-block" {...controlProps('block')}>Block</button>
        <button aria-label="Verdant Pulse" data-testid="touch3d-pulse" {...controlProps('pulse')}>Pulse</button>
        <button aria-label="Interact" data-testid="touch3d-interact" onPointerDown={(event) => { event.preventDefault(); onInteract(); }}>E</button>
      </div>
    </div>
  );
}

export function Stickverse3D() {
  const [store] = useState(() => new SaveStore3D());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runtimeRef = useRef<BabylonGameRuntime | null>(null);
  const mountedRef = useRef(true);
  const [phase, setPhase] = useState<Phase>('title');
  const [snapshot, setSnapshot] = useState<RuntimeSnapshot3D | null>(null);
  const [saveSummary, setSaveSummary] = useState<SaveSummary3D | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showCinematic, setShowCinematic] = useState(false);
  const [showJournal, setShowJournal] = useState(false);

  const refreshSaves = async (): Promise<void> => {
    try {
      const saves = await store.list();
      if (mountedRef.current) setSaveSummary(saves.find((save) => save.slot === 'autosave') ?? null);
    } catch (loadError) {
      if (mountedRef.current) setNotice({ text: errorMessage(loadError), tone: 'error' });
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    void refreshSaves();
    return () => {
      mountedRef.current = false;
      runtimeRef.current?.dispose();
      runtimeRef.current = null;
    };
  }, []);

  const startGame = async (mode: 'new' | 'continue', appearance?: Appearance): Promise<void> => {
    if (busy) return;
    setBusy(true);
    setPhase('loading');
    setError('');
    setNotice(null);
    setShowCinematic(false);
    setShowJournal(false);
    try {
      const initialState = mode === 'continue' ? (await store.load('autosave')).state : createInitialState3D(appearance);
      const canvas = canvasRef.current;
      if (!canvas) throw new Error('The 3D canvas is not available.');
      runtimeRef.current?.dispose();
      const { BabylonGameRuntime } = await import('../game3d/core/BabylonGameRuntime');
      const runtime = await BabylonGameRuntime.create(canvas, {
        initialState,
        callbacks: {
          onSnapshot: (next) => { if (mountedRef.current) setSnapshot(next); },
          onNotice: (text, tone = 'info') => { if (mountedRef.current) setNotice({ text, tone }); },
        },
      });
      if (!mountedRef.current) {
        runtime.dispose();
        return;
      }
      runtimeRef.current = runtime;
      setPhase('ready');
      void runtime.startAudio().catch(() => {
        // A later keyboard, pointer, or touch gesture retries; gameplay does not depend on audio.
      });
    } catch (startError) {
      if (mountedRef.current) {
        setPhase('error');
        setError(errorMessage(startError));
      }
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  const saveGame = async (): Promise<boolean> => {
    const runtime = runtimeRef.current;
    if (!runtime || busy) return false;
    setBusy(true);
    try {
      const envelope = await store.save('autosave', runtime.getSaveState());
      if (!mountedRef.current) return false;
      setSaveSummary({ slot: 'autosave', savedAt: envelope.savedAt, playerName: envelope.state.player.appearance.name, questStage: envelope.state.questStage, playTimeSeconds: envelope.state.player.playTimeSeconds });
      setNotice({ text: 'Saved locally in this browser · IndexedDB, not cloud.', tone: 'success' });
      return true;
    } catch (saveError) {
      if (mountedRef.current) setNotice({ text: `Save failed: ${errorMessage(saveError)}`, tone: 'error' });
      return false;
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  const exitToTitle = async (): Promise<void> => {
    if (runtimeRef.current && !(await saveGame())) return;
    runtimeRef.current?.dispose();
    runtimeRef.current = null;
    setSnapshot(null);
    setShowCinematic(false);
    setShowJournal(false);
    setPhase('title');
    await refreshSaves();
  };

  const openCreator = (): void => {
    runtimeRef.current?.dispose();
    runtimeRef.current = null;
    setSnapshot(null);
    setShowCinematic(false);
    setShowJournal(false);
    setNotice(null);
    setError('');
    setPhase('creator');
  };

  const restart = (): void => {
    if (window.confirm('Restart the 3D vertical slice? Your existing local save remains until you save again.')) openCreator();
  };

  const action = (name: GameAction3D, down: boolean): void => runtimeRef.current?.setVirtual(name, down);
  const current = snapshot;
  const muted = current?.state.settings.muted ?? false;

  const openJournal = (): void => {
    const runtime = runtimeRef.current;
    if (!runtime || runtime.getSnapshot().mode !== 'play') return;
    runtime.togglePause();
    setShowJournal(true);
  };

  const closeJournal = (): void => {
    setShowJournal(false);
    const runtime = runtimeRef.current;
    if (runtime?.getSnapshot().mode === 'paused') runtime.togglePause();
  };

  useEffect(() => {
    if (!showJournal && !showHelp) return;
    const closeModal = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (showJournal) closeJournal();
      else setShowHelp(false);
    };
    window.addEventListener('keydown', closeModal, true);
    return () => window.removeEventListener('keydown', closeModal, true);
  }, [showJournal, showHelp]);

  return (
    <div
      className="stickverse3d-shell"
      role={phase === 'creator' ? undefined : 'main'}
      onPointerDownCapture={() => runtimeRef.current?.unlockAudio()}
      onKeyDownCapture={() => runtimeRef.current?.unlockAudio()}
    >
      <header className="game3d-topbar">
        <div className="game3d-brand"><span className="eyebrow">STICKVERSE · VERDANT REACH</span><strong>{phase === 'ready' && current ? `${current.state.player.appearance.name} · ` : ''}The Hidden Signal <span>3D</span></strong></div>
        {phase === 'ready' && current && <div className="game3d-top-actions">
          <button className="button button-quiet" data-testid="game3d-mute" onClick={() => runtimeRef.current?.setMuted(!muted)}>{muted ? 'Unmute' : 'Mute'}</button>
          <button className="button button-quiet" data-testid="game3d-journal" disabled={current.mode !== 'play'} onClick={openJournal}>Journal{current.state.journal.length > 0 ? ` · ${current.state.journal.length}` : ''}</button>
          <button className="button button-quiet" data-testid="game3d-cinematic" disabled={current.mode !== 'play'} onClick={() => { runtimeRef.current?.startCinematic(); setShowCinematic(true); }}>Cinematic</button>
          <button className="button button-primary" data-testid="game3d-save" disabled={busy} onClick={() => void saveGame()}>{busy ? 'Saving…' : 'Save local'}</button>
          <button className="button button-quiet" data-testid="game3d-pause" onClick={() => { if (current.mode === 'cinematic-playing' || current.mode === 'cinematic-paused') { runtimeRef.current?.exitCinematic(); setShowCinematic(false); } else runtimeRef.current?.togglePause(); }}>{current.mode === 'cinematic-playing' || current.mode === 'cinematic-paused' ? 'Exit cinematic' : 'Pause'}</button>
        </div>}
      </header>

      <section className="game3d-stage" aria-label="STICKVERSE 3D Havenwood vertical slice">
        <canvas ref={canvasRef} className="game3d-canvas" data-testid="game3d-canvas" tabIndex={0} aria-label="Playable 3D Havenwood game canvas" />

        {phase === 'title' && <Overlay className="game3d-title-overlay">
          <div className="game3d-title-card">
            <span className="eyebrow">AN ORIGINAL 3D ACTION RPG</span>
            <h1>STICKVERSE</h1>
            <h2>THE HIDDEN SIGNAL</h2>
            <p>Enter Havenwood in full 3D. Follow Eira’s warning, read the Briarling’s windup, awaken the waystone, and open the root gate.</p>
            <div className="game3d-title-actions">
              <button className="button button-primary" data-testid="game3d-new" disabled={busy} onClick={openCreator}>New 3D journey</button>
              <button className="button button-quiet" data-testid="game3d-continue" disabled={busy || !saveSummary} onClick={() => void startGame('continue')}>Continue local save</button>
              <button className="button button-quiet" data-testid="game3d-help" onClick={() => setShowHelp(true)}>How to play</button>
            </div>
            {saveSummary && <p className="game3d-save-summary">{saveSummary.playerName} · {saveSummary.questStage} · {formatTime(saveSummary.playTimeSeconds)} played</p>}
            <p className="game3d-honesty">Vertical slice in development · procedural original art · WebGL 2 · local IndexedDB saves, not cloud saves.</p>
          </div>
        </Overlay>}

        {phase === 'loading' && <Overlay><div className="game3d-loading" role="status"><span className="game3d-spinner" /><strong>Growing Havenwood…</strong><span>Loading Babylon.js, Havok physics, and original 3D meshes.</span></div></Overlay>}
        {phase === 'error' && <Overlay><div className="game3d-error" role="alert"><strong>The 3D runtime could not start.</strong><p>{error}</p><button className="button button-primary" onClick={openCreator}>Try again</button><button className="button button-quiet" onClick={() => setPhase('title')}>Back to title</button></div></Overlay>}

        {phase === 'ready' && current && <>
          <div className="game3d-hud">
            <div className="game3d-vitals">
              <Bar label="Health" value={current.state.player.health} max={100} kind="health" testId="game3d-health" />
              <Bar label="Focus" value={current.state.player.focus} max={100} kind="focus" testId="game3d-focus" />
              <Bar label="Stamina" value={current.state.player.stamina} max={100} kind="stamina" testId="game3d-stamina" />
              <span className="game3d-pulse-status" data-testid="game3d-pulse-status">Verdant Pulse · {current.pulseCooldown > 0 ? `${current.pulseCooldown.toFixed(1)}s` : 'ready'}</span>
            </div>
            <div className="game3d-quest-card"><span className="eyebrow">THE HIDDEN SIGNAL</span><strong>{current.objective}</strong><span>{current.state.world.enemyDefeated ? 'Briarling defeated' : current.enemyActive ? `Briarling · ${current.enemyHealth}/${current.enemyMaxHealth}` : 'Briarling waiting'}</span>{current.enemyActive && current.enemyWindup > 0 && current.mode === 'play' && <span className="game3d-telegraph" role="status" data-testid="game3d-telegraph">Strike incoming · hold Block or time Dodge</span>}</div>
          </div>
          <div className="game3d-controls-hint">WASD move · drag camera · Space jump · J/K attack · Shift dodge · B block · Q Pulse · E interact</div>
          {current.prompt && current.mode === 'play' && <button className="game3d-interaction-prompt" data-testid="game3d-interact" data-interaction-id={current.interactionId ?? ''} onClick={() => runtimeRef.current?.interact()}>{current.prompt}</button>}
          {current.mode === 'paused' && <Overlay className="game3d-pause-overlay"><div className="game3d-panel"><span className="eyebrow">JOURNEY PAUSED</span><h2>Havenwood waits.</h2><button className="button button-primary" data-testid="game3d-resume" onClick={() => runtimeRef.current?.togglePause()}>Resume</button><button className="button button-quiet" onClick={() => void saveGame()}>Save local</button><button className="button button-quiet" onClick={() => setShowHelp(true)}>Controls & accessibility</button><button className="button button-quiet" data-testid="game3d-quality" onClick={() => runtimeRef.current?.setQuality(current.quality === 'performance')}>{current.quality === 'high' ? 'Use performance mode' : 'Use high quality'}</button><button className="button button-quiet" data-testid="game3d-pause-mute" onClick={() => runtimeRef.current?.setMuted(!muted)}>{muted ? 'Unmute audio' : 'Mute audio'}</button><label className="game3d-checkbox"><input type="checkbox" checked={current.state.settings.reducedMotion} onChange={(event) => runtimeRef.current?.setReducedMotion(event.target.checked)} /> Reduced motion</label><button className="button button-quiet" onClick={restart}>Restart slice</button><button className="button button-quiet" data-testid="game3d-exit" onClick={() => void exitToTitle()}>Save & exit to title</button></div></Overlay>}
          {showJournal && <Overlay className="game3d-journal-overlay"><div className="game3d-panel game3d-journal-panel" role="dialog" aria-modal="true" aria-label="Field journal">
            <span className="eyebrow">FIELD JOURNAL</span>
            <h2>{current.state.player.appearance.name}</h2>
            <section className="game3d-journal-objective"><strong>Current objective</strong><p>{current.objective}</p></section>
            <div className="game3d-journal-entries">
              {current.state.journal.length === 0 ? <p className="game3d-journal-empty">No field records yet. Conversations and discoveries will be preserved here.</p> : current.state.journal.map((id) => {
                const entry = journalEntry3D(id);
                return <article key={id} data-testid={`game3d-journal-entry-${id}`}>
                  {entry ? <><span className="eyebrow">{entry.category}</span><strong>{entry.title}</strong><p>{entry.text}</p></> : <><strong>Record unavailable in this build</strong><p>Saved record ID: {id}</p></>}
                </article>;
              })}
            </div>
            <button className="button button-primary" data-testid="game3d-journal-close" onClick={closeJournal}>Return to game</button>
          </div></Overlay>}
          {current.dialogue && <Overlay className="game3d-dialogue-overlay">
            <div className="game3d-dialogue-panel" role="dialog" aria-modal="true" aria-label={`Dialogue with ${current.dialogue.speaker}`} data-dialogue-node={current.dialogue.nodeId}>
              <span className="eyebrow">{current.dialogue.speaker}{current.dialogue.npcId === 'eira' ? ` · ${current.dialogue.index + 1}/${current.dialogue.total}` : ''}</span>
              <p>{current.dialogue.text}</p>
              <div className="game3d-dialogue-actions">
                {current.dialogue.choices.length > 0 ? current.dialogue.choices.map((choice) => (
                  <button className="button button-primary" key={choice.id} data-testid={`game3d-dialogue-choice-${choice.id}`} onClick={() => runtimeRef.current?.chooseDialogue(choice.id)}>{choice.text}</button>
                )) : <button className="button button-primary" data-testid="game3d-dialogue-next" onClick={() => runtimeRef.current?.advanceDialogue()}>
                  {current.dialogue.hasNext ? 'Continue' : current.dialogue.npcId === 'eira' && !current.state.world.eiraMet ? 'Accept quest' : 'Close'}
                </button>}
                <button className="button button-quiet" data-testid="game3d-dialogue-leave" onClick={() => runtimeRef.current?.togglePause()}>Leave</button>
              </div>
            </div>
          </Overlay>}
          {showCinematic && <Overlay className="game3d-cinematic-overlay"><div className="game3d-cinematic-panel"><span className="eyebrow">DETERMINISTIC SHOT · 8 SECONDS</span><h2>The Signal Awakens</h2><div className="game3d-cinematic-title" style={{ opacity: current.cinematicTitleOpacity }}>THE SIGNAL AWAKENS</div><label htmlFor="cinematic-time">Shot time · {current.cinematicTime.toFixed(2)}s</label><input id="cinematic-time" data-testid="game3d-cinematic-time" type="range" min="0" max="8" step={1 / 30} value={current.cinematicTime} onChange={(event) => runtimeRef.current?.seekCinematic(Number(event.target.value))} /><div className="game3d-cinematic-actions"><button className="button button-primary" data-testid="game3d-cinematic-play" onClick={() => { if (current.mode === 'cinematic-playing') runtimeRef.current?.seekCinematic(current.cinematicTime); else runtimeRef.current?.playCinematic(); }}>{current.mode === 'cinematic-playing' ? 'Pause' : 'Play'}</button><button className="button button-quiet" data-testid="game3d-capture" onClick={() => { const data = runtimeRef.current?.captureFrame(); if (data) { const link = document.createElement('a'); link.href = data; link.download = `stickverse-frame-${current.cinematicTime.toFixed(2)}.png`; link.click(); } }}>Capture PNG</button><button className="button button-quiet" data-testid="game3d-cinematic-exit" onClick={() => { runtimeRef.current?.exitCinematic(); setShowCinematic(false); }}>Return to game</button></div><p>Seek is a pure function of time. Capture writes the actual WebGL canvas, not a prerecorded video.</p></div></Overlay>}
          {notice && <div className={`game3d-notice game3d-notice-${notice.tone}`} role="status" data-testid="game3d-notice"><span>{notice.text}</span><button aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button></div>}
          <TouchControls onAction={action} onInteract={() => runtimeRef.current?.interact()} />
        </>}
      </section>

      <div className="game3d-runtime-strip" data-testid="game3d-state" data-phase={phase} data-mode={current?.mode ?? 'none'} data-interaction-id={current?.interactionId ?? ''} data-x={current?.position.x ?? ''} data-y={current?.position.y ?? ''} data-z={current?.position.z ?? ''} data-grounded={current?.grounded ?? ''} data-health={current?.state.player.health ?? ''} data-focus={current?.state.player.focus ?? ''} data-stamina={current?.state.player.stamina ?? ''} data-quest={current?.questStage ?? ''} data-enemy-health={current?.enemyHealth ?? ''} data-enemy-windup={current?.enemyWindup ?? ''} data-cinematic-time={current?.cinematicTime ?? ''} data-fps={current?.fps ?? ''} data-camera-x={current?.cameraPosition.x ?? ''} data-camera-y={current?.cameraPosition.y ?? ''} data-camera-z={current?.cameraPosition.z ?? ''} data-camera-target-x={current?.cameraTarget.x ?? ''} data-camera-target-z={current?.cameraTarget.z ?? ''} data-player-rotation={current?.playerRotationY ?? ''} data-collider-rotation={current?.colliderRotationY ?? ''} data-player-name={current?.state.player.appearance.name ?? ''} data-dialogue-node={current?.dialogue?.nodeId ?? ''} data-orren-met={current?.state.world.orrenMet ?? ''} data-world-time={current?.state.world.timeMinutes ?? ''} data-orren-trust={current?.state.npcs.orren?.trust ?? ''} data-kael-met={Boolean(current?.state.npcs.kael)} data-mira-met={Boolean(current?.state.npcs.mira)} data-mira-respect={current?.state.npcs.mira?.respect ?? ''} data-mira-memories={current?.state.npcs.mira?.memories.join(',') ?? ''} data-journal-count={current?.state.journal.length ?? ''} data-weapon-mesh={current?.runtimeAppearance.weaponMesh ?? ''} data-height-scale={current?.runtimeAppearance.heightScale ?? ''} data-skin-color={current?.runtimeAppearance.skinColor ?? ''} data-outfit-color={current?.runtimeAppearance.outfitColor ?? ''} data-cosmetic-meshes={current?.runtimeAppearance.cosmeticMeshCount ?? ''} data-quality={current?.quality ?? ''} data-mesh-count={current?.meshCount ?? ''} data-active-mesh-count={current?.activeMeshCount ?? ''} data-draw-calls={current?.drawCalls ?? ''} data-renderer={current?.renderer ?? ''} data-audio-state={current?.audioState ?? ''} data-audio-ambient={current?.audioAmbient ?? ''} data-muted={current?.state.settings.muted ?? ''} data-render-scale={current?.renderScale ?? ''} data-render-width={current?.renderWidth ?? ''} data-render-height={current?.renderHeight ?? ''} data-pulse-cooldown={current?.pulseCooldown ?? ''} data-attack-cooldown={current?.attackCooldown ?? ''} data-enemy-x={current?.enemyPosition.x ?? ''} data-enemy-z={current?.enemyPosition.z ?? ''} data-gate-collision={current?.gateCollisionEnabled ?? ''}>
        <span>{phase === 'ready' ? `${current?.mode} · ${current?.fps.toFixed(0) ?? '0'} fps · ${current?.meshCount ?? 0} meshes` : phase === 'title' ? '3D runtime ready to start' : phase}</span>
        <span>{current ? `x ${current.position.x.toFixed(2)} · y ${current.position.y.toFixed(2)} · z ${current.position.z.toFixed(2)} · ${current.grounded ? 'grounded' : 'airborne'}` : 'Original procedural 3D · no external art assets'}</span>
      </div>

      {showHelp && <Overlay className="game3d-help-overlay"><div className="game3d-panel game3d-help-panel" role="dialog" aria-modal="true" aria-label="How to play"><span className="eyebrow">FIELD GUIDE</span><h2>How to play</h2><div className="game3d-help-grid"><div><strong>Desktop</strong><p>WASD / arrows move · drag to orbit · wheel to zoom<br />Space jump · J light · K heavy · Shift dodge<br />B or right mouse hold block · Q Verdant Pulse · E interact<br />Esc pause</p></div><div><strong>Touch</strong><p>Use the directional pad and action buttons. Drag the canvas to orbit the camera. Every action button is connected to the same runtime input as keyboard controls.</p></div><div><strong>Your first objective</strong><p>{objectiveForStage('meet-eira')} Watch the enemy’s amber ring. Pulse costs 35 focus and has a 6 second cooldown.</p></div><div><strong>Saves, audio & honesty</strong><p>Save local writes a validated schema-4 3D save to IndexedDB. Schema-1, schema-2, and schema-3 saves migrate on load. It is not a cloud save. Original synthesized ambience and effects begin after a gesture; mute is also available in the pause menu. This is a vertical slice, not the complete RPG.</p></div></div><button className="button button-primary" data-testid="game3d-help-close" onClick={() => setShowHelp(false)}>Close field guide</button></div></Overlay>}

      {phase === 'creator' && <div className="game3d-creator-screen"><Suspense fallback={<main className="creator-shell"><p>Loading the 3D creator…</p></main>}><CharacterCreator initialAppearance={{ ...createDefaultAppearance3D(), name: '' }} onCancel={() => setPhase('title')} onComplete={(appearance) => void startGame('new', appearance)} /></Suspense></div>}
    </div>
  );
}

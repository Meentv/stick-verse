import { useEffect, useState, useSyncExternalStore } from 'react';
import { GameBridge } from '../game/core/GameBridge';
import { SaveRepository } from '../game/save/SaveRepository';
import { GameSession } from '../game/state/GameSession';
import { createDefaultAppearance } from '../game/state/GameState';
import type { Appearance, GameState } from '../game/state/GameState';
import { MAP_CATALOG } from '../game/data/maps';
import { GameCanvas } from '../components/GameCanvas';
import { MainMenu } from '../components/MainMenu';
import { CharacterCreator } from '../components/CharacterCreator';
import { AdventureHud, AdventureOverlays } from '../components/AdventureUI';

type Screen = 'menu' | 'creator' | 'prototype' | 'adventure';

export function App() {
  const [bridge] = useState(() => new GameBridge());
  const [session] = useState(() => new GameSession(new SaveRepository()));
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const [screen, setScreen] = useState<Screen>('menu');
  const [spawn, setSpawn] = useState({ x: 160, y: 400 });

  useEffect(() => {
    void session.refreshSaves();
  }, [session]);

  const enterState = (state: GameState): void => {
    setSpawn({ x: state.player.location.x, y: state.player.location.y });
    if (state.player.location.mapId === 'test-chamber') {
      setScreen('prototype');
      return;
    }
    if (MAP_CATALOG[state.player.location.mapId]) {
      setScreen('adventure');
      return;
    }
    session.report(`Location “${state.player.location.mapId}” is not available in this build.`);
    setScreen('menu');
  };

  const newPrototype = (): void => {
    if (snapshot.state && !window.confirm('Start a new prototype journey? Existing local save slots will not be deleted.')) return;
    enterState(session.newGame(createDefaultAppearance()));
  };

  const completeCreator = (appearance: Appearance): void => {
    const state = session.newGame(appearance, { mapId: 'havenwood', x: 170, y: 400 });
    enterState(state);
  };

  const loadJourney = (slot: string): void => {
    void session.load(slot).then((result) => enterState(result.state)).catch(() => {
      // The session exposes the expected storage/validation error in its status message.
    });
  };

  const saveJourney = async (): Promise<boolean> => {
    if (!snapshot.state) return false;
    const runtimePlayer = bridge.getSnapshot().player;
    const mapId = bridge.getSnapshot().location.mapId;
    try {
      session.update((draft) => {
        draft.player.location = { mapId: mapId === 'test-chamber' ? 'test-chamber' : draft.player.location.mapId, x: runtimePlayer.x, y: runtimePlayer.y };
      });
      await session.save('autosave');
      return true;
    } catch {
      // Invalid runtime data is rejected by GameSession rather than written to IndexedDB.
      return false;
    }
  };

  const exitAdventure = (): void => {
    void saveJourney().then((saved) => { if (saved) setScreen('menu'); });
  };

  const deleteJourney = (slot: string): void => {
    void session.delete(slot).catch(() => {
      // The session exposes the storage error and preserves the undeleted record.
    });
  };

  if (screen === 'creator') {
    return <CharacterCreator onCancel={() => setScreen('menu')} onComplete={completeCreator} />;
  }

  if (screen === 'adventure' && snapshot.state) {
    return (
      <main className="app-shell game-shell adventure-shell">
        <header className="game-topbar">
          <div><span className="eyebrow">STICKVERSE · VERDANT REACH</span><strong>{snapshot.state.player.appearance.name} · The Awakening</strong></div>
          <div className="topbar-actions"><button className="button button-primary" data-testid="save-local" disabled={snapshot.busy} onClick={() => void saveJourney()}>Save local</button><button className="button button-quiet" onClick={exitAdventure}>Exit to menu</button></div>
        </header>
        <div className="adventure-game-wrap"><AdventureHud bridge={bridge} session={session} /><GameCanvas bridge={bridge} session={session} initialPosition={spawn} /></div>
        <AdventureOverlays bridge={bridge} session={session} onSave={() => void saveJourney()} onExit={exitAdventure} />
        <p className="game-session-message" role="status" data-testid="game-session-message">{snapshot.message}</p>
      </main>
    );
  }

  if (screen === 'prototype' && snapshot.state) {
    return (
      <main className="app-shell game-shell">
        <header className="game-topbar"><div><span className="eyebrow">STICKVERSE</span><strong>{snapshot.state.player.appearance.name} · A0 Foundation</strong></div><div className="topbar-actions"><button className="button button-primary" data-testid="save-local" disabled={snapshot.busy} onClick={() => void saveJourney()}>Save local</button><button className="button button-quiet" onClick={() => setScreen('menu')}>Exit to menu</button></div></header>
        <GameCanvas bridge={bridge} initialPosition={spawn} />
        <p className="game-session-message" role="status" data-testid="game-session-message">{snapshot.message}</p>
      </main>
    );
  }

  return <MainMenu snapshot={snapshot} onNew={() => setScreen('creator')} onPrototype={newPrototype} onResume={() => snapshot.state && enterState(snapshot.state)} onLoad={loadJourney} onDelete={deleteJourney} />;
}

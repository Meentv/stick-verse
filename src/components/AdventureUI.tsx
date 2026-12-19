import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { GameBridge } from '../game/core/GameBridge';
import type { MenuPanel } from '../game/core/RuntimeTypes';
import { MAP_CATALOG } from '../game/data/maps';
import { JOURNAL_CATALOG, QUEST_CATALOG } from '../game/data/quests';
import { NPC_CATALOG } from '../game/data/npcs';
import { itemDisplayName } from '../game/data/items';
import type { GameSession } from '../game/state/GameSession';
import { signatureDisplayName } from '../game/veyra/VeyraSystem';
import { EIRA_PORTRAIT_ASSET } from '../game/world/AssetCatalog';

interface AdventureUIProps {
  bridge: GameBridge;
  session: GameSession;
  onSave: () => void;
  onExit: () => void;
}

const MAP_POSITIONS: Record<string, { x: number; y: number }> = {
  havenwood: { x: 110, y: 170 }, 'whispering-forest': { x: 330, y: 110 }, 'old-watchtower': { x: 570, y: 170 },
  'first-resonance-shrine': { x: 440, y: 35 }, 'forgotten-roots': { x: 440, y: 245 }, 'thornwarden-arena': { x: 680, y: 245 },
};

function DialoguePortrait({ portrait, speaker }: { portrait: string; speaker: string }) {
  const [failed, setFailed] = useState(false);
  const showImage = portrait === 'eira' && !failed;
  return <div className="dialogue-portrait" data-npc={portrait} aria-hidden="true">
    {showImage ? <img
      data-asset-key={EIRA_PORTRAIT_ASSET.key}
      src={EIRA_PORTRAIT_ASSET.url}
      width={EIRA_PORTRAIT_ASSET.width}
      height={EIRA_PORTRAIT_ASSET.height}
      alt=""
      draggable={false}
      onError={() => setFailed(true)}
    /> : speaker.slice(0, 1)}
  </div>;
}

export function AdventureHud({ bridge, session }: Pick<AdventureUIProps, 'bridge' | 'session'>) {
  const runtime = useSyncExternalStore(bridge.subscribe, bridge.getSnapshot);
  const sessionSnapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = sessionSnapshot.state;
  if (!state) return null;
  const healthPercent = Math.round(state.player.health / state.player.maxHealth * 100);
  const veyraPercent = Math.round(state.player.veyra / state.player.maxVeyra * 100);
  return (
    <>
      <div className="adventure-hud" aria-label="Adventure status">
        <div className="hud-location"><span className="eyebrow">{runtime.location.region}</span><strong>{runtime.location.name}</strong></div>
        <div className="hud-vitals">
          <label>Health <progress max={100} value={healthPercent} aria-label="Health" /><span data-testid="player-health" data-health={state.player.health}>{state.player.health}/{state.player.maxHealth}</span></label>
          <label>Veyra <progress max={100} value={veyraPercent} aria-label="Veyra" /><span data-testid="player-veyra" data-veyra={state.player.veyra.toFixed(2)}>{Math.ceil(state.player.veyra)}/{state.player.maxVeyra}</span></label>
        </div>
        {state.player.signature && <div className="hud-signature" data-testid="hud-signature" data-signature={state.player.signature} data-abilities={state.player.abilities.join(',')}><strong>{signatureDisplayName(state)}</strong><span>{state.player.awakening} · Q Pulse</span></div>}
        <div className="hud-level" data-testid="hud-level">Lv {state.player.level}<span>{state.player.experience} XP</span></div>
        <div className="hud-actions">
          <button disabled={runtime.status !== 'ready'} onClick={() => bridge.send({ type: 'open-menu', menu: 'journal' })}>Journal</button>
          <button disabled={runtime.status !== 'ready'} onClick={() => bridge.send({ type: 'open-menu', menu: 'map' })}>Map</button>
          <button data-testid="open-pause" disabled={runtime.status !== 'ready'} onClick={() => bridge.send({ type: 'open-menu', menu: 'pause' })}>Menu</button>
        </div>
      </div>
      {runtime.enemies.length > 0 && <div className="enemy-roster" aria-label="Nearby creatures">{runtime.enemies.map((enemy) => <div className="enemy-card" key={enemy.id} data-testid={`enemy-${enemy.id}`} data-health={enemy.health} data-state={enemy.state} data-telegraph-remaining={enemy.telegraphRemainingMs} data-phase={enemy.phase} data-attack={enemy.attackName} data-x={enemy.x} data-y={enemy.y}><div><strong>{enemy.name}{enemy.phase ? ` · Phase ${enemy.phase}` : ''}</strong><span>{enemy.state === 'telegraph' ? `! ${enemy.attackName || 'Attack incoming'}` : enemy.state === 'recover' && enemy.phase ? '… recovery opening' : enemy.state}</span></div><progress max={enemy.maxHealth} value={enemy.health} aria-label={`${enemy.name} health`} /><small>{enemy.health}/{enemy.maxHealth}</small></div>)}</div>}
      {runtime.trial && !runtime.dialogue && runtime.menu === 'none' && <div className="trial-panel" data-testid="trial-progress" data-completed={runtime.trial.completed} data-total={runtime.trial.total} role="status"><strong>{runtime.trial.title} · {runtime.trial.completed}/{runtime.trial.total}</strong><span>{runtime.trial.instruction}</span></div>}
      {runtime.notification && !runtime.dialogue && <div className="adventure-notification" role="status" data-testid="adventure-notification">
        <span>{runtime.notification}</span><button aria-label="Dismiss notification" onClick={() => bridge.send({ type: 'dismiss-notification' })}>×</button>
      </div>}
    </>
  );
}

export function AdventureOverlays({ bridge, session, onSave, onExit }: AdventureUIProps) {
  const runtime = useSyncExternalStore(bridge.subscribe, bridge.getSnapshot);
  const sessionSnapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = sessionSnapshot.state;
  const dialogueRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogueNode = runtime.dialogue?.nodeId;
  const menu = runtime.menu;

  useEffect(() => {
    if (runtime.dialogue) dialogueRef.current?.focus();
  }, [dialogueNode, runtime.dialogue]);
  useEffect(() => {
    if (menu !== 'none') menuRef.current?.focus();
  }, [menu]);

  if (!state) return null;
  const closeMenu = (): void => bridge.send({ type: 'close-menu' });
  const openMenu = (panel: Exclude<MenuPanel, 'none'>): void => bridge.send({ type: 'open-menu', menu: panel });

  return (
    <>
      {runtime.dialogue && <div className="modal-backdrop dialogue-backdrop">
        <div className="dialogue-panel" role="dialog" aria-modal="true" aria-labelledby="dialogue-speaker" tabIndex={-1} ref={dialogueRef} data-testid="dialogue-panel">
          <DialoguePortrait key={runtime.dialogue.portrait} portrait={runtime.dialogue.portrait} speaker={runtime.dialogue.speaker} />
          <div className="dialogue-content">
            <div className="dialogue-heading"><div><h2 id="dialogue-speaker">{runtime.dialogue.speaker}</h2><span>{runtime.dialogue.role}</span></div><button className="dialogue-close" aria-label="Close dialogue" onClick={() => bridge.send({ type: 'dialogue-close' })}>×</button></div>
            <p className="dialogue-text">{runtime.dialogue.text}</p>
            <div className="dialogue-choices">
              {runtime.dialogue.choices.map((choice) => <button key={choice.id} data-testid={`dialogue-choice-${choice.id}`} onClick={() => bridge.send({ type: 'dialogue-choice', choiceId: choice.id })}>{choice.text}</button>)}
              {runtime.dialogue.canContinue && <button className="button button-primary" data-testid="dialogue-continue" onClick={() => bridge.send({ type: 'dialogue-advance' })}>{runtime.dialogue.nodeId === 'accepted' || runtime.dialogue.nodeId === 'notes-reward' ? 'Continue' : 'Continue'} <span aria-hidden="true">→</span></button>}
            </div>
            <p className="dialogue-hint">Choose a response, or press E to continue. Escape closes the conversation.</p>
          </div>
        </div>
      </div>}
      {menu !== 'none' && !runtime.dialogue && <div className="modal-backdrop menu-backdrop">
        <div className="adventure-menu-panel" role="dialog" aria-modal="true" aria-labelledby="menu-title" tabIndex={-1} ref={menuRef} data-testid={`menu-${menu}`}>
          <div className="adventure-menu-heading"><div><p className="eyebrow">TRAVELLER’S FIELD KIT</p><h2 id="menu-title">{menu === 'pause' ? 'Journey paused' : menu === 'journal' ? 'Journal & quests' : menu === 'map' ? 'Verdant Reach map' : menu === 'travel' ? 'Waystone network' : menu === 'chapter-end' ? 'Chapter ending' : 'Settings'}</h2></div><button aria-label="Close menu" onClick={closeMenu}>×</button></div>
          {menu === 'pause' && <PausePanel bridge={bridge} session={session} onSave={onSave} onExit={onExit} openMenu={openMenu} closeMenu={closeMenu} />}
          {menu === 'journal' && <JournalPanel session={session} closeMenu={closeMenu} />}
          {menu === 'map' && <MapPanel session={session} closeMenu={closeMenu} />}
          {menu === 'settings' && <SettingsPanel session={session} closeMenu={closeMenu} />}
          {menu === 'travel' && <TravelPanel bridge={bridge} session={session} closeMenu={closeMenu} />}
          {menu === 'chapter-end' && <ChapterEndPanel session={session} onSave={onSave} onExit={onExit} closeMenu={closeMenu} />}
        </div>
      </div>}
    </>
  );
}

function PausePanel({ session, onSave, onExit, openMenu, closeMenu }: { bridge: GameBridge; session: GameSession; onSave: () => void; onExit: () => void; openMenu: (panel: Exclude<MenuPanel, 'none'>) => void; closeMenu: () => void }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = snapshot.state;
  if (!state) return null;
  const inventory = Object.entries(state.player.inventory).filter(([, count]) => count > 0);
  return <div className="pause-grid">
    <section><h3>Journey</h3><p>{state.player.appearance.name}{state.player.appearance.title ? ` · ${state.player.appearance.title}` : ''}</p><p>Level {state.player.level} · {state.player.currency} marks · {Math.floor(state.player.playTimeSeconds / 60)} min played</p><p>Signature: <strong>{signatureDisplayName(state)}</strong>{state.player.signature ? ` · ${state.player.awakening}` : ''}<br />Abilities: {state.player.abilities.length > 0 ? state.player.abilities.map((id) => id === 'veyra-pulse' ? 'Verdant Pulse (Q)' : id).join(', ') : 'None yet'}</p><div className="menu-button-stack"><button className="button button-primary" onClick={closeMenu}>Resume</button><button onClick={() => openMenu('journal')}>Journal & quests</button><button onClick={() => openMenu('map')}>World map</button><button onClick={() => openMenu('settings')}>Settings</button><button data-testid="menu-save" onClick={onSave} disabled={snapshot.busy}>Save local journey</button><button onClick={onExit}>Save & exit to menu</button></div></section>
    <section><h3>Inventory & equipment</h3><ul className="inventory-list">{inventory.map(([id, count]) => <li key={id}><span>{itemDisplayName(id)}</span><strong>×{count}</strong></li>)}</ul><p className="equipment-line">Weapon: {state.player.equipment.weapon ? itemDisplayName(state.player.equipment.weapon) : 'Unarmed'}<br />Outfit: {state.player.equipment.outfit ? itemDisplayName(state.player.equipment.outfit) : 'None'}</p><p className="field-help">Basic weapon attacks are available; consumable actions and equipment combinations are not implemented yet.</p></section>
  </div>;
}

function JournalPanel({ session, closeMenu }: { session: GameSession; closeMenu: () => void }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = snapshot.state;
  if (!state) return null;
  const quests = Object.entries(state.quests);
  return <div className="journal-layout"><section><h3>Active & completed quests</h3>{quests.length === 0 ? <p className="empty-state">Speak with Eira in Havenwood to begin.</p> : <div className="quest-list">{quests.map(([id, progress]) => { const definition = QUEST_CATALOG[id]; return <article className="quest-card" key={id} data-testid={`quest-${id}`} data-status={progress.status}><div><h4>{definition?.title ?? id}</h4><span className={`quest-status ${progress.status}`}>{progress.status}</span></div><p>{definition?.description}</p>{Object.entries(progress.objectives).map(([objectiveId, value]) => { const objective = definition?.objectives[objectiveId]; return <div className="objective-row" key={objectiveId}><span>{objective?.description ?? objectiveId}</span><strong>{Math.min(value, objective?.target ?? value)}/{objective?.target ?? '?'}</strong></div>; })}</article>; })}</div>}</section><section><h3>Field journal</h3>{state.journal.length === 0 ? <p className="empty-state">Discoveries and conversations will be recorded here.</p> : <div className="journal-list">{state.journal.map((id) => { const entry = JOURNAL_CATALOG[id]; return <article key={id}><h4>{entry?.title ?? 'Recovered journal record'}</h4><p>{entry?.text ?? 'This record is preserved in the local save.'}</p></article>; })}</div>}<h3>Relationships</h3><div className="relationship-list">{Object.entries(state.npcs).map(([id, relationship]) => <div key={id}><strong>{NPC_CATALOG[id]?.name ?? id}</strong><span>Trust {relationship.trust} · Respect {relationship.respect} · Friendship {relationship.friendship}</span>{relationship.memories.length > 0 && <small>{relationship.memories.length} shared {relationship.memories.length === 1 ? 'memory' : 'memories'}</small>}</div>)}</div></section><button className="button button-quiet journal-back" onClick={closeMenu}>Back to journey</button></div>;
}

function MapPanel({ session, closeMenu }: { session: GameSession; closeMenu: () => void }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = snapshot.state;
  if (!state) return null;
  const current = state.player.location.mapId;
  return <div className="map-panel"><svg className="world-map-schematic" viewBox="0 0 760 280" role="img" aria-label="Schematic map of discovered Verdant Reach locations"><path d="M110 170 C200 170 250 110 330 110 S480 170 570 170" fill="none" stroke="#58734d" strokeWidth="4" strokeDasharray="8 8" /><path d="M570 170 C520 110 500 70 440 35 M570 170 C520 210 500 230 440 245 L680 245" fill="none" stroke="#78c6c2" strokeWidth="3" strokeDasharray="6 7" />{Object.values(MAP_CATALOG).map((map) => { const point = MAP_POSITIONS[map.id] ?? { x: 380, y: 220 }; const discovered = state.world.discoveredMaps.includes(map.id); return <g key={map.id} opacity={discovered ? 1 : 0.25}><circle cx={point.x} cy={point.y} r={current === map.id ? 18 : 12} fill={current === map.id ? '#78c6c2' : '#d89b4a'} stroke="#e7d8b5" strokeWidth="3" /><text x={point.x} y={point.y + 38} textAnchor="middle" fill="#e7d8b5" fontSize="15">{discovered ? map.name : 'Undiscovered'}</text>{current === map.id && <text x={point.x} y={point.y - 28} textAnchor="middle" fill="#78c6c2" fontSize="12">YOU ARE HERE</text>}</g>; })}</svg><div className="map-location-list">{Object.values(MAP_CATALOG).map((map) => <div key={map.id} data-testid={`map-location-${map.id}`} data-discovered={state.world.discoveredMaps.includes(map.id)}><strong>{state.world.discoveredMaps.includes(map.id) ? map.name : 'Undiscovered location'}</strong><span>{map.region} · {state.world.travelPoints.includes(map.id) ? 'Waystone active' : 'Waystone not activated'}</span></div>)}</div><p className="field-help">This is a schematic, not a claim that later regions are implemented. Use an activated waystone in the world for fast travel.</p><button className="button button-quiet" onClick={closeMenu}>Back to journey</button></div>;
}

function SettingsPanel({ session, closeMenu }: { session: GameSession; closeMenu: () => void }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = snapshot.state;
  if (!state) return null;
  const updateSetting = (key: 'reducedMotion' | 'screenEffects', value: boolean): void => {
    session.update((draft) => { draft.settings[key] = value; });
  };
  return <div className="settings-panel"><label className="setting-row"><span><strong>Reduced motion</strong><small>Stops ambient movement and shortens NPC transitions.</small></span><input type="checkbox" checked={state.settings.reducedMotion} onChange={(event) => updateSetting('reducedMotion', event.target.checked)} /></label><label className="setting-row"><span><strong>Screen effects</strong><small>Controls ambient motes and collectible animation.</small></span><input type="checkbox" checked={state.settings.screenEffects} onChange={(event) => updateSetting('screenEffects', event.target.checked)} /></label><div className="controls-reference"><h3>Controls</h3><p><kbd>A</kbd><kbd>D</kbd> / arrows move · <kbd>Space</kbd> jumps · <kbd>E</kbd> interacts · <kbd>Esc</kbd> pauses</p><p><kbd>J</kbd> attack · <kbd>K</kbd> heavy attack · <kbd>L</kbd> dodge · <kbd>Shift</kbd> block. Enemy attacks show a ! telegraph.</p><p><kbd>Q</kbd> Verdant Pulse after Signature awakening · touch controls appear on coarse-pointer and small-screen devices.</p></div><p className="field-help">Audio, advanced combat combinations, later regions, and endgame settings are not implemented. Pulse has a real Veyra cost and cooldown.</p><button className="button button-quiet" onClick={closeMenu}>Back to journey</button></div>;
}

function ChapterEndPanel({ session, onSave, onExit, closeMenu }: { session: GameSession; onSave: () => void; onExit: () => void; closeMenu: () => void }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = snapshot.state;
  if (!state) return null;
  return <div className="chapter-end-panel" data-testid="chapter-ending">
    <p className="eyebrow">VERDANT REACH · CHAPTER COMPLETE</p>
    <h3>The Awakening</h3>
    <p>You followed the watchtower cipher, completed the First Resonance trial, awakened <strong>{signatureDisplayName(state)}</strong>, opened the root seals, and ended Thornwarden’s disturbance. Eira has preserved your account.</p>
    <p>This is the ending of the first chapter, not the ending of Aetherion’s full story. Havenwood, the shrine, and the quiet roots remain open to explore. Later regions and post-game content are not unlocked by this panel.</p>
    <dl className="chapter-record"><div><dt>Signature</dt><dd>{signatureDisplayName(state)} · {state.player.awakening}</dd></div><div><dt>Thornwarden</dt><dd>{state.world.defeatedBosses.includes('thornwarden') ? 'Disturbance ended' : 'Not recorded'}</dd></div><div><dt>Journey</dt><dd>Level {state.player.level} · {state.player.currency} marks</dd></div></dl>
    <div className="menu-button-stack"><button className="button button-primary" data-testid="continue-post-chapter" onClick={closeMenu}>Continue exploring</button><button data-testid="ending-save" onClick={onSave} disabled={snapshot.busy}>Save local journey</button><button onClick={onExit}>Save & exit to menu</button></div>
  </div>;
}

function TravelPanel({ bridge, session, closeMenu }: { bridge: GameBridge; session: GameSession; closeMenu: () => void }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const state = snapshot.state;
  if (!state) return null;
  return <div className="travel-panel"><p>Activated waystones let you return to a discovered location. Walking exits remain available.</p><div className="travel-list">{Object.values(MAP_CATALOG).filter((map) => state.world.discoveredMaps.includes(map.id)).map((map) => { const active = state.world.travelPoints.includes(map.id); const current = state.player.location.mapId === map.id; const point = map.travelPoint ?? map.spawns.default; return <button key={map.id} data-testid={`travel-${map.id}`} disabled={!active || current || !point} onClick={() => { if (point) bridge.send({ type: 'travel', mapId: map.id, x: point.x, y: point.y }); }}><span><strong>{map.name}</strong><small>{current ? 'Current location' : active ? 'Waystone active' : 'Activate this map’s waystone first'}</small></span><span aria-hidden="true">{current ? '•' : active ? '→' : '◇'}</span></button>; })}</div><button className="button button-quiet" onClick={closeMenu}>Back to journey</button></div>;
}

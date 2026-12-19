import type { SessionSnapshot } from '../game/state/GameSession';

interface MainMenuProps {
  snapshot: SessionSnapshot;
  onNew: () => void;
  onPrototype: () => void;
  onResume: () => void;
  onLoad: (slot: string) => void;
  onDelete: (slot: string) => void;
}

export function MainMenu({ snapshot, onNew, onPrototype, onResume, onLoad, onDelete }: MainMenuProps) {
  const confirmDelete = (slot: string): void => {
    if (window.confirm(`Delete local save “${slot}”? This cannot be undone.`)) onDelete(slot);
  };

  return (
    <main className="app-shell menu-shell">
      <section className="menu-card" aria-labelledby="game-title">
        <p className="eyebrow">AN ORIGINAL ADVENTURE IN AETHERION</p>
        <h1 id="game-title">STICKVERSE</h1>
        <h2>THE LAST SIGNAL</h2>
        <p className="menu-lore">Beyond the green horizon, an ancient signal is waking. Every path begins with an ordinary traveller.</p>
        <div className="menu-actions">
          <button className="button button-primary" disabled={snapshot.busy} onClick={onNew}>New journey</button>
          <button className="button button-quiet" disabled={snapshot.busy} onClick={onPrototype}>New prototype journey</button>
          {snapshot.state && <button className="button button-quiet" disabled={snapshot.busy} onClick={onResume}>Resume current journey</button>}
        </div>

        <section className="save-panel" aria-labelledby="save-heading">
          <div className="save-panel-heading">
            <h3 id="save-heading">Local journeys</h3>
            <span>IndexedDB • this browser only</span>
          </div>
          {snapshot.saves.length === 0 ? (
            <p className="empty-save">No local saves yet. Create a traveller or start the foundation prototype, then choose “Save local”.</p>
          ) : (
            <ul className="save-list">
              {snapshot.saves.map((save) => (
                <li key={save.slot} data-testid={`save-${save.slot}`} data-valid={save.valid}>
                  <div>
                    <strong>{save.playerName}</strong>
                    <span>{save.slot} · {save.mapId} · {save.savedAt === 'Unknown' ? 'date unknown' : new Date(save.savedAt).toLocaleString()}</span>
                    {!save.valid && save.hasRecovery && <small>Current data is damaged; a previous known-good save can be recovered.</small>}
                    {!save.valid && !save.hasRecovery && <small>No valid recovery data is available.</small>}
                  </div>
                  <div className="save-row-actions">
                    <button className="button button-quiet" disabled={snapshot.busy || (!save.valid && !save.hasRecovery)} onClick={() => onLoad(save.slot)}>
                      {save.valid ? 'Load' : 'Recover'}
                    </button>
                    <button className="button button-danger" disabled={snapshot.busy} onClick={() => confirmDelete(save.slot)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <p className="session-message" role="status" data-testid="session-message">{snapshot.message}</p>
        <p className="menu-status">Current build: the graybox Verdant Reach: The Awakening route is playable from creator to its chapter ending, including side quests, Verdant Pulse, dungeon checkpoints, and Thornwarden. The separate physics/persistence prototype remains available. Later regions, advanced mastery, audio, production assets, and endgame systems are not implemented.</p>
        <div className="control-hint"><kbd>A</kbd><kbd>D</kbd> or arrows to move <span>•</span> <kbd>Space</kbd> to jump <span>•</span> <kbd>E</kbd> to interact</div>
      </section>
    </main>
  );
}

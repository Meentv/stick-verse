import { lazy, Suspense, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createDefaultAppearance } from '../game3d/state/Appearance';
import type { Appearance } from '../game3d/state/Appearance';
import type { CharacterPose, CharacterView } from './CharacterPreview3D';

const CharacterPreview3D = lazy(() => import('./CharacterPreview3D').then((module) => ({ default: module.CharacterPreview3D })));

type TabId = 'identity' | 'body' | 'face' | 'hair' | 'clothing' | 'effects';
type Option = { value: string; label: string };

const TABS: { id: TabId; label: string }[] = [
  { id: 'identity', label: 'Identity' },
  { id: 'body', label: 'Body' },
  { id: 'face', label: 'Face' },
  { id: 'hair', label: 'Hair' },
  { id: 'clothing', label: 'Clothing' },
  { id: 'effects', label: 'Effects' },
];

interface CharacterCreatorProps {
  onCancel: () => void;
  onComplete: (appearance: Appearance) => void;
  initialAppearance?: Appearance;
}

const fieldTestId = (label: string): string => `creator-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <label className="creator-field">
      <span>{label}</span>
      <select data-testid={fieldTestId(label)} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
    </label>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="creator-field color-field">
      <span>{label}</span>
      <span className="color-input-wrap"><input data-testid={fieldTestId(label)} type="color" value={value} onChange={(event) => onChange(event.target.value)} /><code>{value}</code></span>
    </label>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="creator-panel">{children}</div>;
}

const options = (values: string[]): Option[] => values.map((value) => ({ value, label: value.replaceAll('-', ' ').replace(/^./, (letter) => letter.toUpperCase()) }));

export function CharacterCreator({ onCancel, onComplete, initialAppearance }: CharacterCreatorProps) {
  const [appearance, setAppearance] = useState<Appearance>(() => initialAppearance ? structuredClone(initialAppearance) : { ...createDefaultAppearance(), name: '' });
  const [tab, setTab] = useState<TabId>('identity');
  const [view, setView] = useState<CharacterView>('front');
  const [pose, setPose] = useState<CharacterPose>('idle');
  const [zoom, setZoom] = useState(1);
  const update = <K extends keyof Appearance>(key: K, value: Appearance[K]): void => setAppearance((current) => ({ ...current, [key]: value }));
  const valid = appearance.name.trim().length > 0;

  const applyPreset = (preset: 'wayfarer' | 'scholar' | 'wanderer'): void => {
    setAppearance((current) => {
      const base = { ...(initialAppearance ?? createDefaultAppearance()), name: current.name, title: current.title };
      if (preset === 'scholar') return { ...base, outfitStyle: 'cloak' as const, accessory: 'necklace' as const, hairStyle: 'wave' as const, outfitColor: '#40566b', startingWeapon: 'acolyte-staff' as const };
      if (preset === 'wanderer') return { ...base, outfitStyle: 'jacket' as const, accessory: 'scarf' as const, hairStyle: 'tie' as const, outfitColor: '#b97b3f', marking: 'scar' as const };
      return { ...base, outfitStyle: 'traveler' as const, accessory: 'headband' as const, hairStyle: 'crop' as const };
    });
  };

  const submit = (): void => {
    if (!valid) return;
    onComplete({ ...appearance, name: appearance.name.trim(), title: appearance.title.trim() });
  };

  return (
    <main className="creator-shell">
      <header className="creator-header">
        <div><p className="eyebrow">BEFORE THE UNFAMILIAR PATH</p><h1>Create your traveller</h1></div>
        <button className="button button-quiet" onClick={onCancel}>Cancel</button>
      </header>
      <div className="creator-layout">
        <aside className="creator-preview-panel">
          <div className="preview-toolbar" aria-label="Preview views">
            {(['front', 'side', 'back'] as CharacterView[]).map((item) => <button key={item} className={view === item ? 'selected' : ''} aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}
            {(['idle', 'ready'] as CharacterPose[]).map((item) => <button key={item} className={pose === item ? 'selected' : ''} aria-pressed={pose === item} onClick={() => setPose(item)}>{item}</button>)}
          </div>
          <div className="character-preview-stage" style={{ '--preview-zoom': zoom } as CSSProperties}>
            <Suspense fallback={<div className="character-preview-3d creator-preview-loading" role="status">Loading live 3D preview…</div>}><CharacterPreview3D appearance={appearance} view={view} pose={pose} zoom={zoom} /></Suspense>
          </div>
          <label className="zoom-field">Inspect zoom <input type="range" min="0.75" max="1.35" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><span>{Math.round(zoom * 100)}%</span></label>
          <h2>{appearance.name.trim() || 'Unnamed traveller'}{appearance.title && <small> · {appearance.title}</small>}</h2>
          <p>Signature: <strong>Undiscovered</strong></p>
          <p className="preview-note">Live Babylon mesh preview using the gameplay rig. Appearance and starting equipment do not choose your Signature or combat discipline.</p>
        </aside>

        <section className="creator-form" aria-label="Character customization">
          <div className="preset-row"><span>Starting presets</span>{(['wayfarer', 'scholar', 'wanderer'] as const).map((preset) => <button key={preset} onClick={() => applyPreset(preset)}>{preset}</button>)}</div>
          <div className="creator-tabs" role="tablist" aria-label="Customization categories">
            {TABS.map((item) => <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'selected' : ''} onClick={() => setTab(item.id)}>{item.label}</button>)}
          </div>

          {tab === 'identity' && <Panel>
            <label className="creator-field"><span>Character name *</span><input data-testid="character-name" value={appearance.name} maxLength={24} required onChange={(event) => update('name', event.target.value)} placeholder="How will Aetherion remember you?" /></label>
            <label className="creator-field"><span>Optional title or nickname</span><input value={appearance.title} maxLength={32} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Road-watcher" /></label>
            <p className="field-help">Your name and title are saved. Presets are starting points; every category remains editable.</p>
          </Panel>}
          {tab === 'body' && <Panel>
            <SelectField label="Body proportions" value={appearance.bodyPreset} options={options(['balanced', 'tall', 'compact'])} onChange={(value) => update('bodyPreset', value as Appearance['bodyPreset'])} />
            <ColorField label="Skin / body colour" value={appearance.skinColor} onChange={(value) => update('skinColor', value)} />
            <p className="field-help">Proportion presets change the preview and gameplay texture while preserving a stable collision footprint.</p>
          </Panel>}
          {tab === 'face' && <Panel>
            <SelectField label="Head shape" value={appearance.headShape} options={options(['round', 'angular', 'soft'])} onChange={(value) => update('headShape', value as Appearance['headShape'])} />
            <SelectField label="Facial structure" value={appearance.facialStructure} options={options(['soft', 'defined', 'sharp'])} onChange={(value) => update('facialStructure', value as Appearance['facialStructure'])} />
            <SelectField label="Eye shape" value={appearance.eyeShape} options={options(['round', 'sharp', 'calm'])} onChange={(value) => update('eyeShape', value as Appearance['eyeShape'])} />
            <ColorField label="Eye colour" value={appearance.eyeColor} onChange={(value) => update('eyeColor', value)} />
            <SelectField label="Eyebrows" value={appearance.eyebrows} options={options(['neutral', 'raised', 'stern'])} onChange={(value) => update('eyebrows', value as Appearance['eyebrows'])} />
            <SelectField label="Mouth" value={appearance.mouth} options={options(['neutral', 'smile', 'firm'])} onChange={(value) => update('mouth', value as Appearance['mouth'])} />
            <SelectField label="Facial marking / scar" value={appearance.marking} options={options(['none', 'stripe', 'freckles', 'scar'])} onChange={(value) => update('marking', value as Appearance['marking'])} />
          </Panel>}
          {tab === 'hair' && <Panel>
            <SelectField label="Hairstyle" value={appearance.hairStyle} options={options(['crop', 'wave', 'tie', 'cloud'])} onChange={(value) => update('hairStyle', value as Appearance['hairStyle'])} />
            <ColorField label="Hair colour" value={appearance.hairColor} onChange={(value) => update('hairColor', value)} />
            <SelectField label="Hair accessory" value={appearance.hairAccessory} options={options(['none', 'clip', 'beads'])} onChange={(value) => update('hairAccessory', value as Appearance['hairAccessory'])} />
          </Panel>}
          {tab === 'clothing' && <Panel>
            <SelectField label="Outfit silhouette" value={appearance.outfitStyle} options={options(['traveler', 'jacket', 'cloak', 'armor'])} onChange={(value) => update('outfitStyle', value as Appearance['outfitStyle'])} />
            <ColorField label="Shirt / jacket / armour colour" value={appearance.outfitColor} onChange={(value) => update('outfitColor', value)} />
            <ColorField label="Trousers" value={appearance.trouserColor} onChange={(value) => update('trouserColor', value)} />
            <ColorField label="Boots" value={appearance.bootColor} onChange={(value) => update('bootColor', value)} />
            <ColorField label="Gloves" value={appearance.gloveColor} onChange={(value) => update('gloveColor', value)} />
            <SelectField label="Accessory" value={appearance.accessory} options={options(['none', 'headband', 'scarf', 'earring', 'necklace'])} onChange={(value) => update('accessory', value as Appearance['accessory'])} />
            <SelectField label="Starting equipment" value={appearance.startingWeapon} options={options(['training-blade', 'unarmed', 'acolyte-staff'])} onChange={(value) => update('startingWeapon', value as Appearance['startingWeapon'])} />
          </Panel>}
          {tab === 'effects' && <Panel>
            <SelectField label="Cosmetic idle effect" value={appearance.cosmeticEffect} options={options(['none', 'motes', 'embers', 'ripples'])} onChange={(value) => update('cosmeticEffect', value as Appearance['cosmeticEffect'])} />
            <p className="field-help">Cosmetic effects are visual only. They grant no stats, combat power, discipline affinity, or Signature influence.</p>
          </Panel>}

          <div className="creator-confirm">
            <p>{valid ? 'Review the live preview, then begin the prologue.' : 'Enter a character name to continue.'}</p>
            <button className="button button-primary" data-testid="confirm-character" disabled={!valid} onClick={submit}>Enter Havenwood in 3D</button>
          </div>
        </section>
      </div>
    </main>
  );
}

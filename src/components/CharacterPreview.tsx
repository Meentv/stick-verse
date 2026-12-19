import type { Appearance } from '../game/state/GameState';

export type CharacterView = 'front' | 'side' | 'back';
export type CharacterPose = 'idle' | 'ready';

interface CharacterPreviewProps {
  appearance: Appearance;
  view?: CharacterView;
  pose?: CharacterPose;
}

/** Modular original vector preview driven by the exact saved appearance model. */
export function CharacterPreview({ appearance: a, view = 'front', pose = 'idle' }: CharacterPreviewProps) {
  const tall = a.bodyPreset === 'tall';
  const compact = a.bodyPreset === 'compact';
  const headY = tall ? 52 : compact ? 66 : 59;
  const shoulderY = headY + 43;
  const hipY = tall ? 178 : compact ? 151 : 165;
  const footY = tall ? 270 : compact ? 238 : 254;
  const headRx = a.headShape === 'angular' ? 25 : a.headShape === 'soft' ? 29 : 27;
  const headRy = a.facialStructure === 'sharp' ? 34 : a.facialStructure === 'soft' ? 29 : 32;
  const bodyScale = view === 'side' ? 0.78 : 1;
  const skin = a.skinColor;
  const ink = '#101c1b';
  const armReady = pose === 'ready';
  const leftHand = armReady ? { x: 77, y: shoulderY + 42 } : { x: 78, y: hipY - 6 };
  const rightHand = armReady ? { x: 169, y: shoulderY + 24 } : { x: 162, y: hipY - 6 };

  return (
    <svg className="character-preview-svg" viewBox="0 0 240 300" role="img" aria-label={`${a.name || 'Character'} ${view} ${pose} preview`}>
      <defs>
        <radialGradient id="preview-ground">
          <stop offset="0" stopColor="#78c6c2" stopOpacity=".24" />
          <stop offset="1" stopColor="#78c6c2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="278" rx="82" ry="15" fill="url(#preview-ground)" />
      {a.cosmeticEffect !== 'none' && (
        <g className={`cosmetic-preview cosmetic-${a.cosmeticEffect}`} fill="none" stroke={a.cosmeticEffect === 'embers' ? '#d89b4a' : '#78c6c2'} strokeWidth="2">
          <circle cx="62" cy="112" r="4" /><circle cx="183" cy="86" r="3" />
          <circle cx="48" cy="196" r="3" /><circle cx="192" cy="184" r="5" />
          <path d="M52 146 Q38 132 52 118 M188 146 Q202 132 188 118" />
        </g>
      )}
      <g transform={`translate(120 0) scale(${bodyScale} 1) translate(-120 0)`} strokeLinecap="round" strokeLinejoin="round">
        {a.outfitStyle === 'cloak' && <path d={`M91 ${shoulderY - 4} Q120 ${shoulderY - 20} 149 ${shoulderY - 4} L169 ${footY - 18} Q120 ${footY + 4} 71 ${footY - 18} Z`} fill={a.outfitColor} opacity=".48" stroke={ink} strokeWidth="5" />}

        {/* Legs, trousers and boots remain separate visible layers. */}
        <path d={`M106 ${hipY} L96 ${footY - 28} M134 ${hipY} L144 ${footY - 28}`} fill="none" stroke={ink} strokeWidth="18" />
        <path d={`M106 ${hipY} L96 ${footY - 28} M134 ${hipY} L144 ${footY - 28}`} fill="none" stroke={a.trouserColor} strokeWidth="11" />
        <path d={`M96 ${footY - 30} L88 ${footY} M144 ${footY - 30} L153 ${footY}`} fill="none" stroke={ink} strokeWidth="19" />
        <path d={`M96 ${footY - 30} L88 ${footY} M144 ${footY - 30} L153 ${footY}`} fill="none" stroke={a.bootColor} strokeWidth="12" />

        {/* Arms and gloves change with the inspected pose. */}
        <path d={`M94 ${shoulderY + 8} L${leftHand.x} ${leftHand.y} M146 ${shoulderY + 8} L${rightHand.x} ${rightHand.y}`} fill="none" stroke={ink} strokeWidth="15" />
        <path d={`M94 ${shoulderY + 8} L${leftHand.x} ${leftHand.y} M146 ${shoulderY + 8} L${rightHand.x} ${rightHand.y}`} fill="none" stroke={skin} strokeWidth="8" />
        <path d={`M${leftHand.x + (armReady ? 8 : 0)} ${leftHand.y - 8} L${leftHand.x} ${leftHand.y} M${rightHand.x - (armReady ? 8 : 0)} ${rightHand.y - 8} L${rightHand.x} ${rightHand.y}`} stroke={a.gloveColor} strokeWidth="11" />

        {/* Outfit silhouettes are genuinely different, not palette-only variants. */}
        {a.outfitStyle === 'traveler' && <path d={`M120 ${shoulderY - 4} L120 ${hipY}`} stroke={ink} strokeWidth="25" />}
        {a.outfitStyle === 'traveler' && <path d={`M120 ${shoulderY - 4} L120 ${hipY}`} stroke={a.outfitColor} strokeWidth="17" />}
        {a.outfitStyle === 'jacket' && <path d={`M91 ${shoulderY - 5} L120 ${shoulderY - 15} L149 ${shoulderY - 5} L142 ${hipY} L98 ${hipY} Z`} fill={a.outfitColor} stroke={ink} strokeWidth="5" />}
        {a.outfitStyle === 'jacket' && <path d={`M120 ${shoulderY - 12} L120 ${hipY - 3} M99 ${shoulderY + 12} L111 ${shoulderY + 20} M141 ${shoulderY + 12} L129 ${shoulderY + 20}`} stroke="#e7d8b5" strokeWidth="3" />}
        {a.outfitStyle === 'cloak' && <path d={`M96 ${shoulderY - 3} L120 ${shoulderY - 13} L144 ${shoulderY - 3} L137 ${hipY} L103 ${hipY} Z`} fill={a.outfitColor} stroke={ink} strokeWidth="5" />}
        {a.outfitStyle === 'armor' && <path d={`M90 ${shoulderY - 4} L120 ${shoulderY - 16} L150 ${shoulderY - 4} L142 ${hipY - 4} L120 ${hipY + 5} L98 ${hipY - 4} Z`} fill={a.outfitColor} stroke={ink} strokeWidth="5" />}
        {a.outfitStyle === 'armor' && <path d={`M96 ${shoulderY + 14} L144 ${shoulderY + 14} M100 ${shoulderY + 34} L140 ${shoulderY + 34} M120 ${shoulderY - 10} L120 ${hipY}`} stroke="#e7d8b5" strokeOpacity=".55" strokeWidth="3" />}

        {/* Hair behind the head is visible in every inspection view. */}
        {a.hairStyle === 'wave' && <path d={`M${120 - headRx} ${headY - 4} Q${120 - headRx - 12} ${headY + 38} ${120 - headRx + 3} ${headY + 52} M${120 + headRx} ${headY - 4} Q${120 + headRx + 12} ${headY + 38} ${120 + headRx - 3} ${headY + 52}`} fill="none" stroke={a.hairColor} strokeWidth="13" />}
        {a.hairStyle === 'tie' && <path d={`M${120 + headRx - 3} ${headY - 12} Q${120 + headRx + 35} ${headY + 8} ${120 + headRx + 18} ${headY + 55}`} fill="none" stroke={ink} strokeWidth="17" />}
        {a.hairStyle === 'tie' && <path d={`M${120 + headRx - 3} ${headY - 12} Q${120 + headRx + 35} ${headY + 8} ${120 + headRx + 18} ${headY + 55}`} fill="none" stroke={a.hairColor} strokeWidth="11" />}
        {a.hairStyle === 'cloud' && <g fill={a.hairColor} stroke={ink} strokeWidth="4"><circle cx="91" cy={headY - 19} r="18" /><circle cx="120" cy={headY - 29} r="21" /><circle cx="149" cy={headY - 19} r="18" /></g>}

        {a.headShape === 'angular' ? (
          <path d={`M${120 - headRx} ${headY - 15} L120 ${headY - headRy} L${120 + headRx} ${headY - 15} L${120 + headRx - 5} ${headY + 18} L120 ${headY + headRy} L${120 - headRx + 5} ${headY + 18} Z`} fill={skin} stroke={ink} strokeWidth="5" />
        ) : (
          <ellipse cx="120" cy={headY} rx={headRx} ry={headRy} fill={skin} stroke={ink} strokeWidth="5" />
        )}

        {/* Front hair silhouettes. */}
        {a.hairStyle === 'crop' && <path d={`M${120 - headRx + 2} ${headY - 10} Q120 ${headY - headRy - 14} ${120 + headRx - 2} ${headY - 10} L${120 + headRx - 7} ${headY - 22} Q120 ${headY - headRy - 4} ${120 - headRx + 7} ${headY - 22} Z`} fill={a.hairColor} stroke={ink} strokeWidth="4" />}
        {a.hairStyle === 'wave' && <path d={`M${120 - headRx} ${headY - 8} Q${120 - 12} ${headY - headRy - 15} ${120 + 4} ${headY - 20} Q${120 + 24} ${headY - headRy - 5} ${120 + headRx} ${headY - 7}`} fill="none" stroke={a.hairColor} strokeWidth="14" />}
        {a.hairStyle === 'tie' && <path d={`M${120 - headRx} ${headY - 9} Q120 ${headY - headRy - 13} ${120 + headRx} ${headY - 9}`} fill="none" stroke={a.hairColor} strokeWidth="14" />}

        {view !== 'back' && (
          <g className="preview-face">
            {a.eyeShape === 'round' && <g fill={a.eyeColor}><circle cx={view === 'side' ? 130 : 108} cy={headY + 1} r="4" />{view !== 'side' && <circle cx="132" cy={headY + 1} r="4" />}</g>}
            {a.eyeShape === 'sharp' && <path d={view === 'side' ? `M124 ${headY} L137 ${headY - 2}` : `M100 ${headY} L115 ${headY - 3} M125 ${headY - 3} L140 ${headY}`} stroke={a.eyeColor} strokeWidth="4" />}
            {a.eyeShape === 'calm' && <path d={view === 'side' ? `M124 ${headY + 2} Q131 ${headY + 5} 138 ${headY + 2}` : `M100 ${headY + 2} Q108 ${headY + 6} 116 ${headY + 2} M124 ${headY + 2} Q132 ${headY + 6} 140 ${headY + 2}`} fill="none" stroke={a.eyeColor} strokeWidth="3" />}
            <path d={a.eyebrows === 'stern' ? `M99 ${headY - 10} L115 ${headY - 6} M125 ${headY - 6} L141 ${headY - 10}` : a.eyebrows === 'raised' ? `M99 ${headY - 12} Q107 ${headY - 17} 115 ${headY - 12} M125 ${headY - 12} Q133 ${headY - 17} 141 ${headY - 12}` : `M99 ${headY - 9} L115 ${headY - 9} M125 ${headY - 9} L141 ${headY - 9}`} stroke={a.hairColor} strokeWidth="3" fill="none" />
            {view === 'side' && <path d={`M143 ${headY + 3} L151 ${headY + 8} L143 ${headY + 11}`} fill={skin} stroke={ink} strokeWidth="2" />}
            <path d={a.mouth === 'smile' ? `M108 ${headY + 19} Q120 ${headY + 27} 132 ${headY + 19}` : a.mouth === 'firm' ? `M109 ${headY + 21} L131 ${headY + 21}` : `M111 ${headY + 21} Q120 ${headY + 23} 129 ${headY + 21}`} fill="none" stroke={ink} strokeWidth="3" />
            {a.marking === 'stripe' && <path d={`M99 ${headY + 7} L113 ${headY + 12} M99 ${headY + 13} L111 ${headY + 17}`} stroke="#9b5f8d" strokeWidth="3" />}
            {a.marking === 'freckles' && <g fill="#9b6b4f"><circle cx="103" cy={headY + 12} r="1.6" /><circle cx="109" cy={headY + 14} r="1.6" /><circle cx="132" cy={headY + 13} r="1.6" /><circle cx="138" cy={headY + 11} r="1.6" /></g>}
            {a.marking === 'scar' && <path d={`M137 ${headY - 7} L130 ${headY + 15} M133 ${headY + 2} L140 ${headY + 4}`} stroke="#9b5f5f" strokeWidth="2.5" />}
          </g>
        )}

        {a.accessory === 'headband' && <path d={`M${120 - headRx} ${headY - 13} Q120 ${headY - 22} ${120 + headRx} ${headY - 13}`} stroke="#d89b4a" strokeWidth="6" fill="none" />}
        {a.accessory === 'scarf' && <path d={`M96 ${shoulderY - 10} Q120 ${shoulderY + 3} 144 ${shoulderY - 10} L154 ${shoulderY + 35} L135 ${shoulderY + 20}`} fill="#9b5f8d" stroke={ink} strokeWidth="4" />}
        {a.accessory === 'earring' && view !== 'back' && <circle cx={120 + headRx + 3} cy={headY + 14} r="5" fill="none" stroke="#e2c977" strokeWidth="3" />}
        {a.accessory === 'necklace' && <path d={`M103 ${shoulderY - 5} Q120 ${shoulderY + 18} 137 ${shoulderY - 5} M120 ${shoulderY + 12} L120 ${shoulderY + 22}`} fill="none" stroke="#e2c977" strokeWidth="3" />}
        {a.hairAccessory === 'clip' && <path d={`M89 ${headY - 20} L105 ${headY - 25}`} stroke="#d89b4a" strokeWidth="5" />}
        {a.hairAccessory === 'beads' && <g fill="#e2c977" stroke={ink} strokeWidth="2"><circle cx={120 + headRx + 12} cy={headY + 24} r="4" /><circle cx={120 + headRx + 15} cy={headY + 36} r="4" /><circle cx={120 + headRx + 17} cy={headY + 48} r="4" /></g>}

        {/* Starting equipment is visible and saved independently of Signature. */}
        {a.startingWeapon === 'training-blade' && <g transform={`translate(${rightHand.x} ${rightHand.y}) rotate(-18)`}><path d="M0 0 L0 -62" stroke={ink} strokeWidth="8" /><path d="M0 -8 L0 -62" stroke="#c9c1b2" strokeWidth="4" /><path d="M-9 -7 L9 -7" stroke="#d89b4a" strokeWidth="5" /></g>}
        {a.startingWeapon === 'acolyte-staff' && <g transform={`translate(${rightHand.x} ${rightHand.y})`}><path d="M0 14 L0 -82" stroke={ink} strokeWidth="8" /><path d="M0 14 L0 -82" stroke="#7b8178" strokeWidth="4" /><circle cx="0" cy="-88" r="10" fill="#78c6c2" stroke={ink} strokeWidth="4" /></g>}
      </g>
    </svg>
  );
}

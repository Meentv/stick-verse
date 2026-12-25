import type { GameState3D, QuestStage, Vector3State } from '../state/GameState3D';

export type RuntimeMode3D = 'play' | 'paused' | 'dialogue' | 'cinematic-playing' | 'cinematic-paused';
export type InteractionId3D = 'eira' | 'orren' | 'kael' | 'mira' | 'waystone' | 'gate' | null;
export type DialogueNpc3D = 'eira' | 'orren' | 'kael' | 'mira';

export interface DialogueChoiceSnapshot3D {
  id: string;
  text: string;
}

export interface DialogueSnapshot3D {
  speaker: string;
  text: string;
  index: number;
  total: number;
  npcId: DialogueNpc3D;
  nodeId: string;
  hasNext: boolean;
  choices: DialogueChoiceSnapshot3D[];
}

export interface RuntimeSnapshot3D {
  state: GameState3D;
  mode: RuntimeMode3D;
  prompt: string | null;
  interactionId: InteractionId3D;
  dialogue: DialogueSnapshot3D | null;
  enemyHealth: number;
  enemyMaxHealth: number;
  enemyActive: boolean;
  enemyWindup: number;
  enemyPosition: Vector3State;
  gateCollisionEnabled: boolean;
  grounded: boolean;
  pulseCooldown: number;
  attackCooldown: number;
  cinematicTime: number;
  cinematicTitleOpacity: number;
  fps: number;
  meshCount: number;
  activeMeshCount: number;
  drawCalls: number;
  quality: 'high' | 'performance';
  renderer: string;
  audioState: string;
  audioAmbient: boolean;
  renderScale: number;
  renderWidth: number;
  renderHeight: number;
  position: Vector3State;
  cameraPosition: Vector3State;
  cameraTarget: Vector3State;
  playerRotationY: number;
  colliderRotationY: number;
  runtimeAppearance: {
    weaponMesh: string | null;
    heightScale: number;
    skinColor: string;
    outfitColor: string;
    cosmeticMeshCount: number;
  };
  objective: string;
  questStage: QuestStage;
}

export interface RuntimeCallbacks3D {
  onSnapshot: (snapshot: RuntimeSnapshot3D) => void;
  onNotice: (message: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
}

export interface RuntimeOptions3D {
  initialState: GameState3D;
  callbacks: RuntimeCallbacks3D;
}

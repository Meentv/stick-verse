import type { GameState, SignatureId } from '../state/GameState';

export const VEYRA_PULSE_ABILITY = 'veyra-pulse';
export const VEYRA_PULSE_COST = 10;
export const VEYRA_PULSE_COOLDOWN_MS = 1100;
export const VEYRA_PULSE_RADIUS = 170;
export const VEYRA_PULSE_DAMAGE = 12;
export const VEYRA_REGEN_PER_SECOND = 5;
export const VEYRA_REGEN_DELAY_MS = 900;

export function hasVeyraPulse(state: GameState): boolean {
  return state.player.signature === 'verdant-pulse' && state.player.abilities.includes(VEYRA_PULSE_ABILITY);
}

/** Returns true only when the authoritative draft paid for an available pulse. */
export function spendVeyraPulse(state: GameState, cooldownRemainingMs: number): boolean {
  if (!hasVeyraPulse(state) || cooldownRemainingMs > 0 || state.player.veyra < VEYRA_PULSE_COST) return false;
  state.player.veyra -= VEYRA_PULSE_COST;
  return true;
}

export function regenerateVeyra(state: GameState, deltaMs: number, sincePulseMs: number): number {
  if (sincePulseMs < VEYRA_REGEN_DELAY_MS || state.player.veyra >= state.player.maxVeyra) return sincePulseMs + Math.max(0, deltaMs);
  const previous = state.player.veyra;
  state.player.veyra = Math.min(state.player.maxVeyra, previous + Math.max(0, deltaMs) / 1000 * VEYRA_REGEN_PER_SECOND);
  return sincePulseMs + Math.max(0, deltaMs);
}

export function awakenSignature(state: GameState, signature: SignatureId): boolean {
  if (signature !== 'verdant-pulse' || state.player.signature) return false;
  state.player.signature = signature;
  state.player.awakening = 'resonance';
  if (!state.player.abilities.includes(VEYRA_PULSE_ABILITY)) state.player.abilities.push(VEYRA_PULSE_ABILITY);
  state.player.affinities.drive += 1;
  state.player.affinities.echo += 1;
  state.player.maxVeyra += 10;
  state.player.veyra = state.player.maxVeyra;
  state.world.flags['signature-awakened'] = true;
  return true;
}

export function signatureDisplayName(state: GameState): string {
  return state.player.signature === 'verdant-pulse' ? 'Verdant Pulse' : 'Undiscovered';
}

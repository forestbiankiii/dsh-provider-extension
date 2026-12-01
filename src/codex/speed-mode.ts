/** Native configuration owner for the Codex speed preference. */
import type { Context } from '@deepseek-ai/cordis'
import { createEnumOwner, volatileEnum, type EnumConfig } from './enum-preference.ts'
export const SPEED_MODES = ['standard', 'fast', 'ultrafast'] as const
export type SpeedMode = typeof SPEED_MODES[number]
export type SpeedModeConfig = EnumConfig<SpeedMode>
export const speedModeSchema = volatileEnum(SPEED_MODES, 'standard', 'Codex speed preference. Fast and Ultrafast may consume quota faster and apply only to supported models.')
export function createSpeedModeOwner(ctx: Context, config?: SpeedModeConfig) {
  return createEnumOwner(ctx, config, 'codexSpeedMode', SPEED_MODES, 'standard', 'Codex speed mode')
}

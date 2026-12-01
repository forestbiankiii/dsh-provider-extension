import type { Context } from '@deepseek-ai/cordis'
import { createEnumOwner, volatileEnum, type EnumConfig } from './enum-preference.ts'
import { IMAGE_OUTPUT_QUALITIES, type ImageOutputQuality } from './image-quality-values.ts'

export type ImageOutputQualityConfig = EnumConfig<ImageOutputQuality>
export const imageOutputQualitySchema = /* @__PURE__ */ volatileEnum(IMAGE_OUTPUT_QUALITIES, 'auto', 'Default Codex image output quality when the tool call omits quality.')
export function createImageOutputQualityOwner(ctx: Context, config?: ImageOutputQualityConfig) {
  return createEnumOwner(ctx, config, 'codexImageOutputQuality', IMAGE_OUTPUT_QUALITIES, 'auto', 'Codex image output quality')
}

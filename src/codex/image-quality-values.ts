export const IMAGE_OUTPUT_QUALITIES = ['auto', 'low', 'medium', 'high'] as const
export type ImageOutputQuality = typeof IMAGE_OUTPUT_QUALITIES[number]

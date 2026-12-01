import type { Context } from '@deepseek-ai/cordis';
import { type EnumConfig } from './enum-preference.ts';
import { type ImageOutputQuality } from './image-quality-values.ts';
export type ImageOutputQualityConfig = EnumConfig<ImageOutputQuality>;
export declare const imageOutputQualitySchema: import("@deepseek-ai/schemastery").default<"low" | "medium" | "high" | "auto", "low" | "medium" | "high" | "auto">;
export declare function createImageOutputQualityOwner(ctx: Context, config?: ImageOutputQualityConfig): {
    current: () => "low" | "medium" | "high" | "auto";
    writable: boolean;
    save(value: "low" | "medium" | "high" | "auto", signal?: AbortSignal): Promise<void>;
};

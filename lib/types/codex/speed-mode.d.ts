/** Native configuration owner for the Codex speed preference. */
import type { Context } from '@deepseek-ai/cordis';
import { type EnumConfig } from './enum-preference.ts';
export declare const SPEED_MODES: readonly ["standard", "fast", "ultrafast"];
export type SpeedMode = typeof SPEED_MODES[number];
export type SpeedModeConfig = EnumConfig<SpeedMode>;
export declare const speedModeSchema: import("@deepseek-ai/schemastery").default<"standard" | "fast" | "ultrafast", "standard" | "fast" | "ultrafast">;
export declare function createSpeedModeOwner(ctx: Context, config?: SpeedModeConfig): {
    current: () => "standard" | "fast" | "ultrafast";
    writable: boolean;
    save(value: "standard" | "fast" | "ultrafast", signal?: AbortSignal): Promise<void>;
};

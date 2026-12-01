import type { SpeedMode } from '../codex/speed-mode.ts'
import type { CodexVerbosityProps } from './CodexVerbositySettings.tsx'
import { CodexSelectSetting, type CodexSelectView } from './CodexSelectSetting.tsx'
const basic = ['standard', 'fast'] as const
const choices = [...basic, 'ultrafast'] as const
const labels = ['codexSpeedStandard', 'codexSpeedFast', 'codexSpeedUltrafast'] as const
export interface CodexSpeedView { speedMode: SpeedMode; writable: boolean; fastModels: string[]; ultrafastModels: string[] }
const modelIds = (value: unknown): value is string[] => Array.isArray(value) && value.every(id => typeof id === 'string' && id.length > 0 && id.length <= 256)
export async function requestCodexSpeed(rpc: CodexVerbosityProps['rpc'], value?: SpeedMode, signal?: AbortSignal): Promise<CodexSpeedView> {
  if (value !== undefined && !choices.includes(value)) throw Error('Invalid Codex speed mode preference')
  const response = await rpc.call('/api', value === undefined ? 'codex-subscription/preferences/status' : 'codex-subscription/preferences/update', value === undefined ? {} : { speedMode: value }, signal)
  if (!response.ok) throw Error(response.error.message)
  const result = response.value as { speedMode?: unknown; speedModeWritable?: unknown; writable?: unknown; fastModels?: unknown; ultrafastModels?: unknown } | null
  const writable = result?.speedModeWritable ?? result?.writable
  const ultrafastModels = result?.ultrafastModels ?? []
  if (!choices.includes(result?.speedMode as SpeedMode) || typeof writable !== 'boolean' || !modelIds(result?.fastModels) || !modelIds(ultrafastModels)) throw Error('Invalid Codex speed mode response')
  if (value !== undefined && result?.speedMode !== value) throw Error('DSH did not accept the Codex speed mode update')
  return { speedMode: result.speedMode as SpeedMode, writable, fastModels: result.fastModels, ultrafastModels }
}
const load = async (rpc: CodexVerbosityProps['rpc'], value?: string, signal?: AbortSignal): Promise<CodexSelectView> => {
  const result = await requestCodexSpeed(rpc, value as SpeedMode | undefined, signal)
  const ultrafast = result.ultrafastModels.length > 0
  const unavailable = !ultrafast && result.speedMode === 'ultrafast'
  const note = unavailable ? 'codexSpeedUltrafastUnavailable' : !ultrafast && result.fastModels.length === 0 ? 'codexSpeedUnsupported' : undefined
  return { value: unavailable ? 'standard' : result.speedMode, savedValue: result.speedMode, writable: result.writable, choices: ultrafast ? choices : basic, ...(note ? { note } : {}) }
}
export function CodexSpeedSettings(props: CodexVerbosityProps) {
  return <CodexSelectSetting {...props} choices={choices} initialChoices={basic} labels={labels} title="codexSpeed" hint="codexSpeedHint" savedLabel="codexSpeedSaved" load={load} />
}

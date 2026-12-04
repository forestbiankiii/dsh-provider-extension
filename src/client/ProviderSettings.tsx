/** Settings page: Level 1 hub with expandable quick views, and Level 2 provider-only detail view. */

import { useEffect, useId, useState, type ReactNode } from 'react'
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { maskedEmail, type CodexAccountsState, type CodexAccountView, type CodexQuotaView } from './providers/codex.ts'
import type { ModelCatalogModel } from '@deepseek-ai/dsh-api-session-controller/types'
import { codexEnabledModels, saveCodexEnabledModels } from './codex-visibility.ts'
import { type AntigravityState } from './providers/antigravity.ts'
import {
  type OpencodeState,
  DEFAULT_OPENCODE_BASE_URL,
  DEFAULT_OPENCODE_MODELS,
  OPENCODE_API_KEY_STORAGE_KEY,
  OPENCODE_BASE_URL_STORAGE_KEY,
} from './providers/opencode.ts'
import {
  loadDisabledModels, saveDisabledModels, loadAccountDisabledModels,
  saveAccountDisabledModels, getDisabledModelsForAccount, type AccountDisabledModelsMap, MODELS_VISIBILITY_EVENT,
} from './selection.ts'
import css from './ProviderSettings.module.css'
import { ProviderIcon } from './ProviderIcon.tsx'
import { ClaudeSettings } from './ClaudeSettings.tsx'
import type { ClaudeClientState } from './providers/claude.ts'
import { CodexResetCredits, type CodexResetCreditsProps } from './usage/CodexResetCredits.tsx'
import { CodexVerbositySettings, type CodexVerbosityProps } from './CodexVerbositySettings.tsx'
import { CodexContextSettings } from './CodexContextSettings.tsx'
import { CodexSpeedSettings } from './CodexSpeedSettings.tsx'
import { CodexSubtasksSettings } from './CodexSubtasksSettings.tsx'
import { CodexCompactionSettings } from './CodexCompactionSettings.tsx'
import { CodexConnectionSettings } from './CodexConnectionSettings.tsx'
import { CodexImageFeaturesSettings, type CodexImageFeaturesProps } from './CodexImageFeaturesSettings.tsx'

/** Per-surface actions and stores injected by the client plugin. */
export interface ProviderSettingsInjected {
  hooks: {
    /** Secret-free ChatGPT account roster from the Codex integration. */
    accounts: SnapshotStore<CodexAccountsState>
    /** Antigravity companion status and advisory model catalog. */
    antigravity: SnapshotStore<AntigravityState>
    claude: SnapshotStore<ClaudeClientState>
  }
  loadClaude?: () => Promise<void>
  loginClaude?: () => Promise<void>
  loadClaudeModels?: () => Promise<readonly { id: string; name: string }[]>
  loadAccounts: () => Promise<void>
  /** Same authoritative Host catalog used by the composer, not a hardcoded product list. */
  loadCodexModels?: (accountId: string) => Promise<readonly ModelCatalogModel[]>
  readQuota: (id: string) => Promise<void>
  loginCodex: () => Promise<void>
  selectCodexAccount?: (id: string) => Promise<void>
  renameCodexAccount?: (id: string, label: string) => Promise<void>
  removeCodexAccount: (id: string) => Promise<void>
  codexReset?: Pick<CodexResetCreditsProps, 'rpc' | 't' | 'locale'>
  onCodexReset?: (id: string) => Promise<void>
  codexVerbosity?: Omit<CodexVerbosityProps, 't'>
  codexContext?: Omit<CodexVerbosityProps, 't'>
  codexSpeed?: Omit<CodexVerbosityProps, 't'>
  codexImageFeatures?: Omit<CodexImageFeaturesProps, 't'>
  codexSubtasks?: Omit<CodexVerbosityProps, 't'>
  codexCompaction?: Omit<CodexVerbosityProps, 't'>
  codexConnection?: Omit<CodexVerbosityProps, 't'>
  loadAntigravity: () => Promise<void>
  refreshAntigravityModels: () => Promise<void>
  loginAntigravity: () => Promise<void>
  logoutAntigravity: () => Promise<void>
  selectAntigravityAccount?: (id: string) => Promise<void>
  updateAntigravityAccount?: (id: string, patch: { label?: string; tier?: string }) => Promise<void>
  renameAntigravityAccount?: (id: string, label: string) => Promise<void>
  removeAntigravityAccount?: (id: string) => Promise<void>
  readAntigravityQuota?: (id?: string) => Promise<void>
  useOpencode?: <T>(selector: (state: OpencodeState) => T) => T
  saveOpencodeConfig?: (apiKey: string, baseURL?: string) => void
  readOpencodeUsage?: () => Promise<void>
  refreshOpencodeModels?: () => Promise<void>
}

/** Settings-section props: the shell lends `close`, the plugin injects the rest. */
export type ProviderSettingsProps =
  PropsRuntime<'settings.section'>
  & PropsLocale<'providerExtension'>
  & InjectFace<ProviderSettingsInjected>

type PhaseKey = 'antigravityIdle' | 'antigravityPending' | 'antigravitySuccess'
  | 'antigravityCancelled' | 'antigravityExpired' | 'antigravityPortConflict' | 'antigravityFailed'

type ProviderId = 'codex' | 'antigravity' | 'claude' | 'opencode'

/** Copy shown for one Antigravity login phase. */
function phaseKey(phase: string | undefined): PhaseKey {
  switch (phase) {
    case 'pending': return 'antigravityPending'
    case 'success': return 'antigravitySuccess'
    case 'cancelled': return 'antigravityCancelled'
    case 'expired': return 'antigravityExpired'
    case 'port-conflict': return 'antigravityPortConflict'
    case 'failed': return 'antigravityFailed'
    default: return 'antigravityIdle'
  }
}

function formatResetTime(iso: string): string {
  try {
    const d = new Date(iso)
    if (!Number.isFinite(d.getTime())) return ''
    const now = Date.now()
    const diffMs = d.getTime() - now
    if (diffMs > 0 && diffMs < 86_400_000) {
      const hours = Math.floor(diffMs / 3_600_000)
      const mins = Math.floor((diffMs % 3_600_000) / 60_000)
      if (hours > 0) return `${hours}h ${mins}m`
      return `${mins}m`
    }
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  } catch {
    return ''
  }
}

export const GEMINI_TIERS = ['Free', 'Pro', 'Ultra'] as const
export type GeminiTier = typeof GEMINI_TIERS[number]

function resolveAccountTier(account: { tier?: string | undefined }): GeminiTier {
  if (account.tier === 'Ultra') return 'Ultra'
  if (account.tier === 'Free') return 'Free'
  if (account.tier === 'Pro') return 'Pro'
  return 'Pro'
}

function formatCockpitTime(epochSeconds?: number): string {
  if (!epochSeconds) return '满额可用'
  try {
    const target = new Date(epochSeconds * 1000)
    const diffMs = target.getTime() - Date.now()
    if (diffMs <= 0) return '即将重置'
    const totalMins = Math.floor(diffMs / 60_000)
    const days = Math.floor(totalMins / (24 * 60))
    const hours = Math.floor((totalMins % (24 * 60)) / 60)
    const mins = totalMins % 60

    let countdown = ''
    if (days > 0) countdown = `${days}d ${hours}h ${mins}m`
    else if (hours > 0) countdown = `${hours}h ${mins}m`
    else countdown = `${Math.max(1, mins)}m`

    const mm = String(target.getMonth() + 1).padStart(2, '0')
    const dd = String(target.getDate()).padStart(2, '0')
    const hh = String(target.getHours()).padStart(2, '0')
    const min = String(target.getMinutes()).padStart(2, '0')
    return `${countdown} (${mm}/${dd} ${hh}:${min})`
  } catch {
    return ''
  }
}

function calcDaysRemaining(epochMs?: number): string {
  if (!epochMs) return ''
  const diffMs = epochMs - Date.now()
  if (diffMs <= 0) return '已过期'
  const days = Math.ceil(diffMs / (24 * 3600 * 1000))
  return `${days}天`
}

function formatDateTime(epochMs?: number): string {
  if (!epochMs) return ''
  const d = new Date(epochMs)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`
}

function formatResetSeconds(epochSeconds?: number): string {
  if (!epochSeconds) return ''
  try {
    const diffMs = epochSeconds * 1000 - Date.now()
    if (diffMs <= 0) return '即将重置'
    const totalMinutes = Math.floor(diffMs / 60_000)
    const days = Math.floor(totalMinutes / (24 * 60))
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60)
    const mins = totalMinutes % 60
    if (days > 0) return `${days}天${hours > 0 ? ` ${hours}小时` : ''}后重置`
    if (hours > 0) return `${hours}小时${mins > 0 ? ` ${mins}分` : ''}后重置`
    return `${Math.max(1, mins)}分钟后重置`
  } catch {
    return ''
  }
}

/** Render two-level provider hub: Level 1 overview with quick views, and Level 2 single-provider detail. */
export function ProviderSettings({
  useAccounts, useAntigravity, loadAccounts, loadCodexModels, readQuota, loginCodex, selectCodexAccount, renameCodexAccount, removeCodexAccount, codexReset, onCodexReset, codexVerbosity, codexContext, codexSpeed, codexImageFeatures, codexSubtasks, codexCompaction, codexConnection,
  loadAntigravity, refreshAntigravityModels, loginAntigravity, logoutAntigravity, selectAntigravityAccount, updateAntigravityAccount, renameAntigravityAccount, removeAntigravityAccount, readAntigravityQuota,
  useOpencode, saveOpencodeConfig, readOpencodeUsage, refreshOpencodeModels, useClaude, loadClaude, loginClaude, loadClaudeModels, t,
}: ProviderSettingsProps): ReactNode {
  const claude = useClaude ? useClaude(snapshot => snapshot) : undefined
  const accounts = useAccounts(snapshot => snapshot)
  const antigravity = useAntigravity(snapshot => snapshot)
  const renderCodexQuotaExtras = (value?: CodexQuotaView) => {
    const groups = value?.additionalRateLimits ?? []
    const credits = value?.credits
    const hasCredits = credits !== undefined && (credits.unlimited || credits.balance !== undefined)
    const limit = value?.individualLimit
    if (!groups.length && !hasCredits && !limit && value?.spendControlReached !== true) return null
    const windowLabel = (seconds: number) => seconds === 18000 ? t('codexQuotaWindow5h')
      : seconds === 604800 ? t('codexQuotaWindowWeek')
        : seconds >= 3600 && seconds % 3600 === 0 ? t('codexQuotaWindowHours', { hours: seconds / 3600 }) : t('codexQuotaWindowSeconds', { seconds })
    return <div className={css.codexQuotaExtras}>
      {groups.length > 0 && <strong className={css.codexQuotaExtraTitle}>{t('codexAdditionalLimits')}</strong>}
      {groups.map(group => <section key={group.id} className={css.codexQuotaExtraGroup}>
        <strong>{group.name ?? group.id}</strong>
        {group.windows.map((win, index) => <div key={`${win.windowSeconds}/${index}`} className={css.codexQuotaExtraRow}>
          <span>{windowLabel(win.windowSeconds)}</span>
          <span>{Math.round(win.remainingPercent)}%{win.resetsAt ? ` · ${formatResetSeconds(win.resetsAt)}` : ''}</span>
        </div>)}
      </section>)}
      {hasCredits && <div className={css.codexQuotaExtraRow}><span>{t('codexCreditsLabel')} <small>{t('codexCreditsNotMoney')}</small></span><strong>{credits.unlimited ? t('codexCreditsUnlimited') : credits.balance}</strong></div>}
      {limit && <div className={css.codexQuotaExtraRow}><span>{t('codexIndividualLimit')}</span><strong>{t('codexIndividualLimitValue', { used: limit.used, limit: limit.limit, remaining: Math.round(limit.remainingPercent) })}</strong></div>}
      {value?.spendControlReached === true && <p className={css.quotaErrorRow}>{t('codexSpendLimitReached')}</p>}
    </div>
  }
  const opencodeState = useOpencode ? useOpencode(s => s) : {
    apiKey: '',
    baseURL: DEFAULT_OPENCODE_BASE_URL,
    configured: false,
    usageStatus: 'idle' as const,
    models: DEFAULT_OPENCODE_MODELS,
    modelsStatus: 'idle' as const,
  }

  const [stagedOpencodeKey, setStagedOpencodeKey] = useState<string>(() => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(OPENCODE_API_KEY_STORAGE_KEY) || '' : ''
    } catch { return '' }
  })
  const [stagedOpencodeURL, setStagedOpencodeURL] = useState<string>(() => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(OPENCODE_BASE_URL_STORAGE_KEY) || DEFAULT_OPENCODE_BASE_URL : DEFAULT_OPENCODE_BASE_URL
    } catch { return DEFAULT_OPENCODE_BASE_URL }
  })
  const [showOpencodeKey, setShowOpencodeKey] = useState<boolean>(false)
  const [opencodeSaveMsg, setOpencodeSaveMsg] = useState<string | null>(null)

  useEffect(() => {
    if (opencodeState.apiKey && (!stagedOpencodeKey || stagedOpencodeKey !== opencodeState.apiKey)) {
      setStagedOpencodeKey(opencodeState.apiKey)
    }
    if (opencodeState.baseURL && stagedOpencodeURL === DEFAULT_OPENCODE_BASE_URL && opencodeState.baseURL !== DEFAULT_OPENCODE_BASE_URL) {
      setStagedOpencodeURL(opencodeState.baseURL)
    }
  }, [opencodeState.apiKey, opencodeState.baseURL])

  const isOpencodeConfigured = Boolean(opencodeState.configured || stagedOpencodeKey.trim().length > 0)

  const handleSaveOpencode = () => {
    if (saveOpencodeConfig) {
      saveOpencodeConfig(stagedOpencodeKey, stagedOpencodeURL)
    } else {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(OPENCODE_API_KEY_STORAGE_KEY, stagedOpencodeKey.trim())
          window.localStorage.setItem(OPENCODE_BASE_URL_STORAGE_KEY, stagedOpencodeURL.trim())
        }
      } catch {}
    }
    setOpencodeSaveMsg(t('opencodeSaved'))
    setTimeout(() => setOpencodeSaveMsg(null), 3000)
  }

  const [codexPane, setCodexPane] = useState<'accounts' | 'settings'>('accounts')
  const codexTabsId = useId()
  const renderCodexTabs = (surface: 'quick' | 'detail') => <div className={css.codexTabs} role="tablist" aria-label={t('providerCodex')}
    onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next = event.key === 'Home' ? 'accounts' : event.key === 'End' ? 'settings' : codexPane === 'accounts' ? 'settings' : 'accounts'
      setCodexPane(next)
      event.currentTarget.querySelector<HTMLButtonElement>(`[data-pane="${next}"]`)?.focus()
    }}>
    {(['accounts', 'settings'] as const).map(pane => <button key={pane} type="button" role="tab" data-pane={pane}
      id={`${codexTabsId}-${surface}-tab-${pane}`} aria-controls={`${codexTabsId}-${surface}-panel-${pane}`}
      aria-selected={codexPane === pane} tabIndex={codexPane === pane ? 0 : -1}
      className={`${css.action} ${codexPane === pane ? css.primary : ''}`} onClick={() => setCodexPane(pane)}>
      {t(pane === 'accounts' ? 'codexManageAccounts' : 'codexManageSettings')}
    </button>)}
  </div>
  const [selectedProvider, setSelectedProvider] = useState<ProviderId | null>(null)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [disabledModels, setDisabledModels] = useState<Set<string>>(() => loadDisabledModels())
  const [accountDisabledMap, setAccountDisabledMap] = useState<AccountDisabledModelsMap>(() => loadAccountDisabledModels())
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null)
  const [editingAccountLabel, setEditingAccountLabel] = useState<string>('')
  const [editingCodexAccountId, setEditingCodexAccountId] = useState<string | null>(null)
  const [editingCodexAccountLabel, setEditingCodexAccountLabel] = useState<string>('')
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)
  const [expandedQuotaAccounts, setExpandedQuotaAccounts] = useState<Record<string, boolean>>({})
  const [expandedCodexQuotaAccounts, setExpandedCodexQuotaAccounts] = useState<Record<string, boolean>>({})

  const toggleCodexAccountQuota = (id: string) => {
    setExpandedCodexQuotaAccounts(prev => {
      const next = { ...prev, [id]: !prev[id] }
      if (next[id] && (!accounts.usage[id] || accounts.usage[id]?.status === 'error')) {
        void readQuota(id).catch(() => {})
      }
      return next
    })
  }

  const startRenameCodex = (id: string, currentLabel: string) => {
    setEditingCodexAccountId(id)
    setEditingCodexAccountLabel(currentLabel)
  }

  const saveRenameCodex = async (id: string) => {
    if (editingCodexAccountLabel.trim() && renameCodexAccount) {
      await renameCodexAccount(id, editingCodexAccountLabel.trim())
    }
    setEditingCodexAccountId(null)
  }

  useEffect(() => {
    const handleVisibilityChange = () => {
      setDisabledModels(loadDisabledModels())
      setAccountDisabledMap(loadAccountDisabledModels())
    }
    window.addEventListener(MODELS_VISIBILITY_EVENT, handleVisibilityChange)
    return () => { window.removeEventListener(MODELS_VISIBILITY_EVENT, handleVisibilityChange) }
  }, [])

  const [catalogRefresh, setCatalogRefresh] = useState(0)
  const [codexCatalogs, setCodexCatalogs] = useState<Record<string, {
    models: readonly ModelCatalogModel[]; error?: string
  }>>({})
  const codexAccountIds = accounts.accounts.map(account => account.id).join('\u0000')
  const codexOpen = selectedProvider === 'codex' || expanded.codex === true
  useEffect(() => {
    if (!codexOpen || accounts.accounts.length === 0 || !loadCodexModels) return
    let cancelled = false
    // Each account reads its own catalog directly; no active-account switching.
    void Promise.all(accounts.accounts.map(async account => {
      try {
        const models = await loadCodexModels(account.id)
        if (!cancelled) setCodexCatalogs(previous => ({ ...previous, [account.id]: { models } }))
      } catch (error) {
        if (!cancelled) setCodexCatalogs(previous => ({ ...previous, [account.id]: { models: [], error: String(error) } }))
      }
    }))
    return () => { cancelled = true }
  }, [codexOpen, codexAccountIds, loadCodexModels, catalogRefresh])

  const refreshCodexModels = (): void => setCatalogRefresh(value => value + 1)
  const refreshCodex = (): void => {
    void loadAccounts()
    refreshCodexModels()
  }

  const renderCodexModels = (account: CodexAccountView): ReactNode => {
    const catalog = codexCatalogs[account.id]
    if (!catalog) return <p className={css.note}>{t('providerChecking')}</p>
    if (catalog.error) return <p className={css.error} role="alert">{catalog.error}</p>
    const enabled = codexEnabledModels(account.id, account.email)
    const disabled = getDisabledModelsForAccount(account.id, account.email)
    const missing = [...enabled ?? []].filter(id => !catalog.models.some(model => model.id === id))
    return <>
      <p className={css.note}>{t('codexModelsScope')}</p>
      {missing.length > 0 ? <p className={css.note}>{t('codexModelsMissing', { models: missing.join(', ') })}</p> : null}
      {catalog.models.length === 0 ? <p className={css.note}>{t('empty')}</p> : null}
      <ul className={css.models}>
        {catalog.models.map(model => <li key={model.id}>
          <span className={css.modelName}>{model.name}</span>
          <div className={css.modelToggleRow}>
            <label className={css.switch} title={t('modelToggle')}>
              <input type="checkbox" aria-label={model.name}
                checked={enabled ? enabled.has(model.id) : !disabled.has(model.id)}
                onChange={() => {
                  const next = enabled ?? new Set(catalog.models.filter(entry => !disabled.has(entry.id)).map(entry => entry.id))
                  if (next.has(model.id)) next.delete(model.id)
                  else next.add(model.id)
                  saveCodexEnabledModels(account.id, account.email, next)
                }} />
              <span className={css.switchSlider} />
            </label>
          </div>
        </li>)}
      </ul>
    </>
  }

  const toggleAccountModel = (accountId: string, modelId: string, email?: string) => {
    setAccountDisabledMap(prev => {
      const currentList = prev[accountId] ?? (email ? prev[email] : undefined) ?? []
      const nextList = currentList.includes(modelId)
        ? currentList.filter(id => id !== modelId)
        : [...currentList, modelId]
      const nextMap = { ...prev, [accountId]: nextList }
      if (email) nextMap[email] = nextList
      saveAccountDisabledModels(nextMap)
      return nextMap
    })
  }

  const toggleModel = (id: string) => {
    const next = new Set(disabledModels)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setDisabledModels(next)
    saveDisabledModels(next)
  }

  const toggleAccountQuota = (id: string) => {
    setExpandedQuotaAccounts(prev => {
      const next = { ...prev, [id]: !prev[id] }
      if (next[id] && !agUsage[id]) {
        void readAntigravityQuota?.(id)
      }
      return next
    })
  }

  const startRename = (id: string, currentLabel: string) => {
    setEditingAccountId(id)
    setEditingAccountLabel(currentLabel)
  }

  const saveRename = async (id: string) => {
    if (editingAccountLabel.trim() && renameAntigravityAccount) {
      await renameAntigravityAccount(id, editingAccountLabel.trim())
    }
    setEditingAccountId(null)
  }

  const login = antigravity?.view?.login
  const agAccounts = antigravity?.accounts ?? []
  const agUsage = antigravity?.usage ?? {}
  const antigravityConnected = login?.configured === true
  const codexConnected = accounts.accounts.length > 0

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const refreshAll = () => {
    void loadAccounts()
    void loadAntigravity()
  }

  // Automatic self-check on mount to ensure fresh status without manual refresh
  useEffect(() => {
    void loadAccounts()
    void loadAntigravity()
  }, [loadAccounts, loadAntigravity])

  // =========================================================================
  // LEVEL 2: Single Provider Detail View
  // =========================================================================
  if (selectedProvider !== null) {
    const providerTitles: Record<ProviderId, string> = {
      codex: t('providerCodex'),
      antigravity: t('providerAntigravity'),
      claude: t('providerClaude'),
      opencode: t('providerOpenCode'),
    }

    return (
      <section className={css.page} data-testid="provider-settings-detail">
        <div className={css.navBack}>
          <button
            type="button"
            className={css.backButton}
            onClick={() => setSelectedProvider(null)}
          >
            ← {t('backToProviders')}
          </button>
          <div className={css.breadcrumb}>
            <span>{t('settingsNav')}</span>
            <span>/</span>
            <span className={css.breadcrumbCurrent}>{providerTitles[selectedProvider]}</span>
          </div>
        </div>

        {selectedProvider === 'codex' && (
          <article className={css.card}>
            <div className={css.cardHead}>
              <div className={css.codexHeadMain}>
                <span className={css.cardTitle}>{t('providerCodex')}</span>
                {renderCodexTabs('detail')}
              </div>
              <span className={css.badge} data-state={codexConnected ? 'ready' : 'idle'}>
                {accounts.status === 'error' ? t('providerError') : t('accountCount', { count: accounts.accounts.length })}
              </span>
            </div>

            <div className={`${css.actions} ${css.codexAccountActions}`} hidden={codexPane !== 'accounts'}>
              <button
                type="button"
                className={`${css.action} ${css.primary}`}
                disabled={accounts.loginPending === true}
                onClick={() => { void loginCodex().catch(() => {}) }}
              >{accounts.loginPending === true ? t('providerWorking') : t('addAccount')}</button>
              {typeof accounts.loginUrl === 'string' ? (
                <a className={css.action} href={accounts.loginUrl} target="_blank" rel="noreferrer">
                  {t('codexOpenLink')}
                </a>
              ) : null}
              <button type="button" className={css.action} onClick={refreshCodex}>{t('providerRefresh')}</button>
              <button type="button" className={css.action}
                disabled={!codexConnected}
                onClick={refreshCodexModels}
              >{t('codexFetchModels')}</button>
            </div>
            <div className={css.codexPanels}>
                <div className={`${css.codexSettings} ${css.codexPane}`} role="tabpanel" tabIndex={0}
                  id={`${codexTabsId}-detail-panel-settings`} aria-labelledby={`${codexTabsId}-detail-tab-settings`} hidden={codexPane !== 'settings'}>
                  {codexVerbosity && <CodexVerbositySettings {...codexVerbosity} t={t} />}
                  {codexContext && <CodexContextSettings {...codexContext} t={t} />}
                  {codexSpeed && <CodexSpeedSettings {...codexSpeed} t={t} />}
                  {codexImageFeatures && <CodexImageFeaturesSettings {...codexImageFeatures} t={t} />}
                  {codexSubtasks && <CodexSubtasksSettings {...codexSubtasks} t={t} />}
                  {codexCompaction && <CodexCompactionSettings {...codexCompaction} t={t} />}
                  {codexConnection && <CodexConnectionSettings {...codexConnection} t={t} />}
                </div>
                <div className={`${css.codexAccounts} ${css.codexPane}`} role="tabpanel" tabIndex={0}
                  id={`${codexTabsId}-detail-panel-accounts`} aria-labelledby={`${codexTabsId}-detail-tab-accounts`} hidden={codexPane !== 'accounts'}>
                  {accounts.error ? <p className={css.error} role="alert">{accounts.error}</p> : null}
                  {accounts.accounts.length === 0 ? (
                    <p className={css.note}>{t('codexNoAccounts')}</p>
                  ) : (
                    <div className={css.accounts}>
                      {accounts.accounts.map(account => {
                        const usage = accounts.usage[account.id]
                        const usageVal = usage?.status === 'ready' ? usage.value : undefined
                        const weekly = usageVal?.weeklyPercent
                        const email = maskedEmail(account.email)
                        const isEditing = editingCodexAccountId === account.id
                        const isQuotaOpen = expandedCodexQuotaAccounts[account.id] === true
                        return (
                          <div
                            key={account.id}
                            className={css.accountCardButton}
                            role="button"
                            aria-label={isQuotaOpen ? t('quotaHide') : t('quotaView')}
                            tabIndex={0}
                            onClick={() => toggleCodexAccountQuota(account.id)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                toggleCodexAccountQuota(account.id)
                              }
                            }}
                          >
                            <div className={css.accountCardTop}>
                              <div className={css.accountIdentityCol}>
                                <div className={css.accountTitleRow}>
                                  {isEditing ? (
                                    <input
                                      className={css.renameInput}
                                      value={editingCodexAccountLabel}
                                      onChange={e => setEditingCodexAccountLabel(e.target.value)}
                                      onClick={e => e.stopPropagation()}
                                      onBlur={() => { void saveRenameCodex(account.id) }}
                                      onKeyDown={e => {
                                        if (e.key === 'Enter') void saveRenameCodex(account.id)
                                        if (e.key === 'Escape') setEditingCodexAccountId(null)
                                      }}
                                      autoFocus
                                    />
                                  ) : (
                                    <span
                                      className={css.accountName}
                                      onClick={e => {
                                        e.stopPropagation()
                                        startRenameCodex(account.id, account.label)
                                      }}
                                      title="点击直接重命名"
                                    >
                                      {account.label}
                                    </span>
                                  )}
                                  {account.active ? (
                                    <span className={css.cockpitCurrentBadge}>
                                      {t('accountCurrent')}
                                    </span>
                                  ) : null}
                                  <span className={css.accountTierBadge} data-tier="Pro">
                                    {account.planType ?? 'PLUS'}
                                  </span>
                                  {weekly !== undefined ? (
                                    <span className={css.accountTierBadge} data-tier="Pro">
                                      {t('weeklyQuota', { value: weekly })}
                                    </span>
                                  ) : null}
                                </div>
                                {email === undefined ? null : <span className={css.note}>{email}</span>}
                              </div>
                              <div className={css.actions} onClick={e => e.stopPropagation()}>
                                {confirmingDeleteId === account.id ? (
                                  <div className={css.deleteConfirmRow} onClick={e => e.stopPropagation()}>
                                    <span className={css.deleteConfirmPrompt}>{t('confirmDelete')}</span>
                                    <button
                                      type="button"
                                      className={`${css.action} ${css.danger}`}
                                      onClick={e => {
                                        e.stopPropagation()
                                        setConfirmingDeleteId(null)
                                        void removeCodexAccount(account.id).catch(() => {})
                                      }}
                                    >{t('confirmYes')}</button>
                                    <button
                                      type="button"
                                      className={css.action}
                                      onClick={e => {
                                        e.stopPropagation()
                                        setConfirmingDeleteId(null)
                                      }}
                                    >{t('confirmNo')}</button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    className={css.action}
                                    disabled={accounts.switchingId !== undefined}
                                    onClick={e => {
                                      e.stopPropagation()
                                      setConfirmingDeleteId(account.id)
                                    }}
                                  >{t('accountRemove')}</button>
                                )}
                                <span className={css.accountChevron} data-open={isQuotaOpen}>▼</span>
                              </div>
                            </div>

                            {isQuotaOpen && (
                              <div className={css.cockpitPanel} onClick={e => e.stopPropagation()}>
                                {/* Account metadata stays separate from the full-width reset section. */}
                                <div className={css.cockpitSubRow}>
                                  <div className={css.cockpitTeam}>
                                    <span className={css.cockpitMuted}>Team Name:</span>
                                    <span className={css.cockpitText}>个人账户</span>
                                  </div>
                                </div>

                                {/* Sub-row 2: 登录方式与用户 ID */}
                                <div className={css.cockpitUserRow}>
                                  <span>使用 Google / Password 登录</span>
                                  {account.accountId ? (
                                    <>
                                      <span className={css.cockpitDivider}>|</span>
                                      <span title={account.accountId}>
                                        用户 ID: {account.accountId.slice(0, 18)}...
                                      </span>
                                    </>
                                  ) : null}
                                </div>

                                {/* 5h 额度条 (PRO 账号无 5h 限额，不展示) */}
                                {(!account.planType || account.planType.toUpperCase() !== 'PRO') && usageVal?.shortPercent !== undefined && (
                                  <div className={css.cockpitQuotaSection}>
                                    <div className={css.cockpitQuotaHeader}>
                                      <span className={css.cockpitQuotaTitle}>5h</span>
                                      <span className={css.cockpitQuotaVal5h}>{usageVal?.shortPercent}%</span>
                                    </div>
                                    <div className={css.cockpitTrack}>
                                      <div
                                        className={css.cockpitFill5h}
                                        style={{ width: `${Math.min(100, Math.max(0, usageVal?.shortPercent ?? 0))}%` }}
                                      />
                                    </div>
                                    <div className={css.cockpitTimeSub}>
                                      {formatCockpitTime(usageVal?.shortResetsAt)}
                                    </div>
                                  </div>
                                )}

                                {/* Weekly quota, only when reported. */}
                                {usageVal?.weeklyPercent !== undefined && <div className={css.cockpitQuotaSection}>
                                  <div className={css.cockpitQuotaHeader}>
                                    <span className={css.cockpitQuotaTitle}>Weekly</span>
                                    <span className={css.cockpitQuotaValWeekly}>{usageVal?.weeklyPercent}%</span>
                                  </div>
                                  <div className={css.cockpitTrack}>
                                    <div
                                      className={css.cockpitFillWeekly}
                                      style={{ width: `${Math.min(100, Math.max(0, usageVal?.weeklyPercent ?? 0))}%` }}
                                    />
                                  </div>
                                  <div className={css.cockpitTimeSub}>
                                    {formatCockpitTime(usageVal?.weeklyResetsAt)}
                                  </div>
                                </div>}
                                {renderCodexQuotaExtras(usageVal)}

                                {/* 订阅有效期 Banner */}
                                {account.subscriptionUntil ? (
                                  <div className={css.cockpitSubBanner}>
                                    <div className={css.cockpitSubLeft}>
                                      <span>订阅有效期 {calcDaysRemaining(new Date(account.subscriptionUntil).getTime())}</span>
                                    </div>
                                    <div className={css.cockpitSubRight}>
                                      {formatDateTime(new Date(account.subscriptionUntil).getTime())}
                                    </div>
                                  </div>
                                ) : null}

                                {codexReset && usage?.status === 'ready' && usage.value.resetCredits !== undefined && <CodexResetCredits {...codexReset} key={account.id} accountId={account.id} label={account.label} availableCount={usage.value.resetCredits} onReset={() => onCodexReset?.(account.id)} />}

                                <div className={css.accountModelsBlock}>
                                  <div className={css.blockHeadRow}>
                                    <span className={css.quotaGroupTitle}>{t('codexModels')}</span>
                                  </div>
                                  {renderCodexModels(account)}
                                </div>

                                {usage?.status === 'error' && (
                                  <div className={css.quotaErrorRow}>
                                    <span className={css.note}>{t('quotaFailedShort')}</span>
                                    <button
                                      type="button"
                                      className={css.action}
                                      onClick={() => { void readQuota(account.id).catch(() => {}) }}
                                    >
                                      {t('readQuota')}
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
            </div>
          </article>
        )}

        {selectedProvider === 'antigravity' && (
          <article className={css.card}>
            <div className={css.cardHead}>
              <span className={css.cardTitle}>{t('providerAntigravity')}</span>
              <span className={css.badge} data-state={antigravityConnected ? 'ready' : 'idle'}>
                {antigravity.status === 'error' ? t('providerError')
                  : antigravity.status === 'checking' ? t('providerChecking')
                    : antigravityConnected ? t('providerStatusConnected') : t('providerStatusIdle')}
              </span>
            </div>

            {antigravity.status === 'absent' ? (
              <p className={css.note}>{t('antigravityInstallHint')}</p>
            ) : (
              <>
                <div className={css.actions}>
                  <button
                    type="button"
                    className={`${css.action} ${css.primary}`}
                    disabled={antigravity.busy === true || login?.phase === 'pending'}
                    onClick={() => { void loginAntigravity().catch(() => {}) }}
                  >{antigravity.busy === true ? t('providerWorking') : t('addAccount')}</button>
                  {typeof login?.authorizationUrl === 'string' ? (
                    <a className={css.action} href={login.authorizationUrl} target="_blank" rel="noreferrer">
                      {t('antigravityOpenLink')}
                    </a>
                  ) : null}
                  <button type="button" className={css.action} onClick={() => { void loadAntigravity() }}>{t('providerRefresh')}</button>
                  <button
                    type="button"
                    className={css.action}
                    disabled={!antigravityConnected || antigravity.modelsRefreshing === true || antigravity.switchingId !== undefined}
                    onClick={() => { void refreshAntigravityModels().catch(() => {}) }}
                  >{antigravity.modelsRefreshing === true ? t('antigravityModelsRefreshing') : t('antigravityFetchModels')}</button>
                </div>

                {antigravity.error === undefined ? null : <p className={css.error} role="alert">{antigravity.error}</p>}

                <div className={css.block}>
                  <div className={css.blockHeadRow}>
                    <span className={css.blockTitle}>{t('antigravityAccounts')}</span>
                    <span className={css.badge}>{t('accountCount', { count: agAccounts.length })}</span>
                  </div>
                  {agAccounts.length === 0 ? (
                    <p className={css.note}>{t('antigravityNoAccounts')}</p>
                  ) : (
                    <div className={css.accounts}>
                      {agAccounts.map(account => {
                        const email = account.email ? maskedEmail(account.email) : (account.active && login?.maskedEmail ? login.maskedEmail : 'Google 账号已绑定')
                        const tier = resolveAccountTier(account)
                        const isEditing = editingAccountId === account.id
                        const isQuotaOpen = expandedQuotaAccounts[account.id] === true
                        const quota = agUsage[account.id] ?? (account.active ? agUsage['default'] : undefined)
                        return (
                          <div
                            key={account.id}
                            className={css.accountCardButton}
                            role="button"
                            aria-label={isQuotaOpen ? t('quotaHide') : t('quotaView')}
                            tabIndex={0}
                            onClick={() => toggleAccountQuota(account.id)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                toggleAccountQuota(account.id)
                              }
                            }}
                          >
                            <div className={css.accountCardTop}>
                              <div className={css.accountIdentityCol}>
                                <div className={css.accountTitleRow}>
                                  {isEditing ? (
                                    <input
                                      className={css.renameInput}
                                      value={editingAccountLabel}
                                      onChange={e => setEditingAccountLabel(e.target.value)}
                                      onClick={e => e.stopPropagation()}
                                      onKeyDown={e => {
                                        if (e.key === 'Enter') void saveRename(account.id)
                                        if (e.key === 'Escape') setEditingAccountId(null)
                                      }}
                                      autoFocus
                                    />
                                  ) : (
                                    <span
                                      className={css.accountName}
                                      onClick={e => {
                                        e.stopPropagation()
                                        startRename(account.id, account.label)
                                      }}
                                      title="点击直接重命名"
                                    >
                                      {account.label}
                                    </span>
                                  )}
                                  {account.active ? (
                                    <span className={css.cockpitCurrentBadge}>
                                      {t('accountCurrent')}
                                    </span>
                                  ) : null}
                                  <span className={css.accountTierBadge} data-tier={tier}>
                                    {tier}
                                  </span>
                                </div>
                                <span className={css.note}>{email}</span>
                              </div>
                              <div className={css.actions} onClick={e => e.stopPropagation()}>
                                {isEditing ? (
                                  <>
                                    <button type="button" className={css.action} onClick={() => { void saveRename(account.id) }}>{t('renameSave')}</button>
                                    <button type="button" className={css.action} onClick={() => setEditingAccountId(null)}>{t('renameCancel')}</button>
                                  </>
                                ) : null}
                                {removeAntigravityAccount ? (
                                  confirmingDeleteId === account.id ? (
                                    <div className={css.deleteConfirmRow} onClick={e => e.stopPropagation()}>
                                      <span className={css.deleteConfirmPrompt}>{t('confirmDelete')}</span>
                                      <button
                                        type="button"
                                        className={`${css.action} ${css.danger}`}
                                        onClick={() => {
                                          setConfirmingDeleteId(null)
                                          void removeAntigravityAccount(account.id)
                                        }}
                                      >{t('confirmYes')}</button>
                                      <button
                                        type="button"
                                        className={css.action}
                                        onClick={() => setConfirmingDeleteId(null)}
                                      >{t('confirmNo')}</button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      className={css.action}
                                      disabled={antigravity.switchingId !== undefined}
                                      onClick={e => {
                                        e.stopPropagation()
                                        setConfirmingDeleteId(account.id)
                                      }}
                                    >{t('accountRemove')}</button>
                                  )
                                ) : null}
                                <span className={css.accountChevron} data-open={isQuotaOpen}>▼</span>
                              </div>
                            </div>

                            {isQuotaOpen ? (
                              <div className={css.accountExpandQuota} onClick={e => e.stopPropagation()}>
                                <div className={css.blockHeadRow}>
                                  <span className={css.quotaGroupTitle}>{t('quotaBalance')}</span>
                                  <button
                                    type="button"
                                    className={css.action}
                                    onClick={() => { void readAntigravityQuota?.(account.id) }}
                                  >{t('readQuota')}</button>
                                </div>
                                {quota?.groups && quota.groups.length > 0 ? (
                                  <div className={css.quotaCards}>
                                    {quota.groups.map(group => {
                                      const groupTitle = group.group === 'gemini' ? t('quotaGemini') : t('quotaClaude')
                                      return (
                                        <div key={group.group} className={css.quotaCard}>
                                          <span className={css.quotaGroupTitle}>{groupTitle}</span>
                                          <div className={css.quotaWindows}>
                                            {group.windows.map(win => {
                                              const pct = Math.round(win.remainingFraction * 100)
                                              const label = win.window === '5h' ? t('quota5h', { value: pct }) : t('quotaWeeklyFraction', { value: pct })
                                              const resetText = win.resetTime ? formatResetTime(win.resetTime) : ''
                                              return (
                                                <div key={win.window} className={css.quotaWindowItem}>
                                                  <div className={css.quotaWindowHead}>
                                                    <span className={css.quotaWindowLabel}>{label}</span>
                                                    {resetText ? <span className={css.quotaResetTime}>{t('quotaResetAt', { time: resetText })}</span> : null}
                                                  </div>
                                                  <progress className={css.quotaBar} max={100} value={pct} />
                                                </div>
                                              )
                                            })}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <p className={css.note}>{t('quotaNoData')}</p>
                                )}

                                <div className={css.accountModelsBlock}>
                                  <div className={css.blockHeadRow}>
                                    <span className={css.quotaGroupTitle}>{t('antigravityModels')}</span>
                                  </div>
                                  {antigravity.models === undefined || antigravity.models.models.length === 0 ? (
                                    <p className={css.note}>{t('antigravityNoModels')}</p>
                                  ) : (
                                    <ul className={css.models}>
                                      {antigravity.models.models.map(model => {
                                        const isModelDisabled = (accountDisabledMap[account.id]?.includes(model.id)
                                          || (account.email ? accountDisabledMap[account.email]?.includes(model.id) : false)) === true
                                        return (
                                          <li key={model.id}>
                                            <span className={css.modelName}>{model.name}</span>
                                            <div className={css.modelToggleRow}>
                                              {model.state === 'unavailable' ? (
                                                <span className={css.modelState} data-state="unavailable">
                                                  {t('antigravityModelUnavailable')}
                                                </span>
                                              ) : null}
                                              <label className={css.switch} title={t('modelToggle')}>
                                                <input
                                                  type="checkbox"
                                                  checked={!isModelDisabled}
                                                  onChange={() => toggleAccountModel(account.id, model.id, account.email)}
                                                />
                                                <span className={css.switchSlider} />
                                              </label>
                                            </div>
                                          </li>
                                        )
                                      })}
                                    </ul>
                                  )}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </article>
        )}

        {selectedProvider === 'opencode' && (
          <article className={css.card}>
            <div className={css.cardHead}>
              <div className={css.cardTitleRow}>
                <div className={css.providerIcon} data-provider="opencode"><ProviderIcon provider="opencode" /></div>
                <div className={css.cardTitles}>
                  <span className={css.cardTitle}>{t('providerOpenCode')}</span>
                  <span className={css.cardSubtitle}>{t('providerOpenCodeDesc')}</span>
                </div>
              </div>
              <span className={css.providerBadge} data-status={isOpencodeConfigured ? 'ready' : 'idle'}>
                {isOpencodeConfigured ? t('opencodeConfigured') : t('opencodeNotConfigured')}
              </span>
            </div>

            {/* 1. API 密钥与网关配置 */}
            <div className={css.opencodeConfigSection}>
              <div className={css.fieldGroup}>
                <label className={css.fieldLabel}>{t('opencodeApiKey')}</label>
                <div className={css.inputWithAction}>
                  <input
                    type={showOpencodeKey ? 'text' : 'password'}
                    className={css.input}
                    placeholder={t('opencodeApiKeyPlaceholder')}
                    value={stagedOpencodeKey}
                    onChange={e => setStagedOpencodeKey(e.target.value)}
                  />
                  <button
                    type="button"
                    className={css.action}
                    onClick={() => setShowOpencodeKey(!showOpencodeKey)}
                  >
                    {showOpencodeKey ? '隐藏' : '显示'}
                  </button>
                </div>
              </div>

              <div className={css.fieldGroup}>
                <label className={css.fieldLabel}>{t('opencodeBaseUrl')}</label>
                <div className={css.inputWithAction}>
                  <input
                    type="text"
                    className={css.input}
                    value={stagedOpencodeURL}
                    onChange={e => setStagedOpencodeURL(e.target.value)}
                  />
                  <button
                    type="button"
                    className={css.action}
                    onClick={() => setStagedOpencodeURL(DEFAULT_OPENCODE_BASE_URL)}
                  >
                    {t('opencodeResetDefault')}
                  </button>
                </div>
              </div>

              <div className={css.saveActionRow}>
                <button
                  type="button"
                  className={`${css.action} ${css.primary}`}
                  onClick={handleSaveOpencode}
                >
                  {t('opencodeSave')}
                </button>
                {opencodeSaveMsg && (
                  <span className={css.saveSuccessMsg}>{opencodeSaveMsg}</span>
                )}
              </div>
            </div>

            {/* 2. 配额与用量监控 */}
            {opencodeState.usage && (
              <div className={css.cockpitPanel}>
                <div className={css.blockHeadRow}>
                  <span className={css.quotaGroupTitle}>{t('opencodeUsage')}</span>
                  <button
                    type="button"
                    className={css.action}
                    onClick={() => { void readOpencodeUsage?.() }}
                  >
                    {t('providerRefresh')}
                  </button>
                </div>
                {opencodeState.usage.rolling && (
                  <div className={css.cockpitQuotaSection}>
                    <div className={css.cockpitQuotaHeader}>
                      <span className={css.cockpitQuotaTitle}>5h</span>
                      <span className={css.cockpitQuotaVal5h}>{opencodeState.usage.rolling.percent}%</span>
                    </div>
                    <div className={css.cockpitTrack}>
                      <div
                        className={css.cockpitFill5h}
                        style={{ width: `${Math.min(100, Math.max(0, opencodeState.usage.rolling.percent))}%` }}
                      />
                    </div>
                  </div>
                )}
                {opencodeState.usage.weekly && (
                  <div className={css.cockpitQuotaSection}>
                    <div className={css.cockpitQuotaHeader}>
                      <span className={css.cockpitQuotaTitle}>Weekly</span>
                      <span className={css.cockpitQuotaValWeekly}>{opencodeState.usage.weekly.percent}%</span>
                    </div>
                    <div className={css.cockpitTrack}>
                      <div
                        className={css.cockpitFillWeekly}
                        style={{ width: `${Math.min(100, Math.max(0, opencodeState.usage.weekly.percent))}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. 可用模型管理与独立开关 */}
            <div className={css.accountModelsBlock}>
              <div className={css.blockHeadRow}>
                <span className={css.quotaGroupTitle}>{t('opencodeModels')}</span>
                <button
                  type="button"
                  className={css.action}
                  onClick={() => { void refreshOpencodeModels?.() }}
                >
                  {t('providerRefresh')}
                </button>
              </div>
              <ul className={css.models}>
                {opencodeState.models.map(model => {
                  const isModelDisabled = disabledModels.has(model.id)
                  return (
                    <li key={model.id}>
                      <span className={css.modelName}>{model.name}</span>
                      <div className={css.modelToggleRow}>
                        <label className={css.switch} title={t('modelToggle')}>
                          <input
                            type="checkbox"
                            checked={!isModelDisabled}
                            onChange={() => toggleModel(model.id)}
                          />
                          <span className={css.switchSlider} />
                        </label>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </article>
        )}

        {selectedProvider === 'claude' && (
          <article className={css.card}>
            <div className={css.cardHead}>
              <span className={css.cardTitle}>{t('providerClaude')}</span>
              <span className={css.badge} data-state={claude?.status === 'ready' ? 'ready' : 'idle'}>{t(claude?.status === 'ready' ? 'providerStatusConnected' : 'providerStatusIdle')}</span>
            </div>
            <ClaudeSettings state={claude} load={loadClaude} login={loginClaude} loadModels={loadClaudeModels} t={t} />
          </article>
        )}
      </section>
    )
  }

  // =========================================================================
  // LEVEL 1: Providers Overview & Expandable Quick Views
  // =========================================================================
  return (
    <section className={css.page} data-testid="provider-settings">
      <header className={css.head}>
        <div>
          <h2 className={css.title}>{t('settingsNav')}</h2>
          <p className={css.intro}>{t('providersIntro')}</p>
        </div>
      </header>

      <div className={css.providerList}>
        {/* 1. Antigravity (Google) */}
        <article className={css.providerCard} data-provider="antigravity">
          <div
            className={css.providerCardHead}
            onClick={() => toggleExpand('antigravity')}
          >
            <div className={css.providerMain}>
              <div className={css.providerIcon} data-provider="antigravity"><ProviderIcon provider="antigravity" /></div>
              <div className={css.providerTitles}>
                <span className={css.providerTitle}>{t('providerAntigravity')}</span>
                <span className={css.providerSubtitle}>
                  {login?.configured ? `${t('antigravitySuccess')} · ${t('antigravityProject')}: ${login.projectAvailable ? t('antigravityProjectReady') : t('antigravityProjectUnavailable')}` : t(phaseKey(login?.phase))}
                </span>
              </div>
            </div>
            <div className={css.providerRight} onClick={e => e.stopPropagation()}>
              <span className={css.providerBadge} data-status={antigravityConnected ? 'ready' : 'idle'}>
                {antigravityConnected ? t('providerStatusConnected') : t('providerStatusIdle')}
              </span>
              <button
                type="button"
                className={`${css.action} ${css.primary}`}
                onClick={() => setSelectedProvider('antigravity')}
              >
                {t('providerManage')} →
              </button>
              <span
                className={css.accountChevron}
                data-open={expanded.antigravity}
                onClick={() => toggleExpand('antigravity')}
              >▼</span>
            </div>
          </div>

          {expanded.antigravity && (
            <div className={css.quickView}>
              {antigravity.status === 'absent' ? (
                <p className={css.note}>{t('antigravityInstallHint')}</p>
              ) : (
                <>
                  <div className={css.actions}>
                    <button
                      type="button"
                      className={`${css.action} ${css.primary}`}
                      disabled={antigravity.busy === true || login?.phase === 'pending'}
                      onClick={() => { void loginAntigravity().catch(() => {}) }}
                    >{antigravity.busy === true ? t('providerWorking') : t('addAccount')}</button>
                    {typeof login?.authorizationUrl === 'string' ? (
                      <a className={css.action} href={login.authorizationUrl} target="_blank" rel="noreferrer">
                        {t('antigravityOpenLink')}
                      </a>
                    ) : null}
                    <button type="button" className={css.action} onClick={() => { void loadAntigravity() }}>{t('providerRefresh')}</button>
                    <button
                      type="button"
                      className={css.action}
                      disabled={!antigravityConnected || antigravity.modelsRefreshing === true || antigravity.switchingId !== undefined}
                      onClick={() => { void refreshAntigravityModels().catch(() => {}) }}
                    >{antigravity.modelsRefreshing === true ? t('antigravityModelsRefreshing') : t('antigravityFetchModels')}</button>
                  </div>

                  {agAccounts.length > 0 ? (
                    <div className={css.block}>
                      <span className={css.blockTitle}>{t('antigravityAccounts')}</span>
                      <div className={css.accounts}>
                        {agAccounts.map(account => {
                          const email = account.email ? maskedEmail(account.email) : (account.active && login?.maskedEmail ? login.maskedEmail : 'Google 账号已绑定')
                          const tier = resolveAccountTier(account)
                          const isQuotaOpen = expandedQuotaAccounts[account.id] === true
                          const quota = agUsage[account.id] ?? (account.active ? agUsage['default'] : undefined)
                          return (
                            <div
                              key={account.id}
                              className={css.accountCardButton}
                              role="button"
                              aria-label={isQuotaOpen ? t('quotaHide') : t('quotaView')}
                              tabIndex={0}
                              onClick={() => toggleAccountQuota(account.id)}
                              onKeyDown={e => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  toggleAccountQuota(account.id)
                                }
                              }}
                            >
                              <div className={css.accountCardTop}>
                                <div className={css.accountIdentityCol}>
                                  <div className={css.accountTitleRow}>
                                    {editingAccountId === account.id ? (
                                      <input
                                        className={css.renameInput}
                                        value={editingAccountLabel}
                                        onChange={e => setEditingAccountLabel(e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                        onBlur={() => { void saveRename(account.id) }}
                                        onKeyDown={e => {
                                          if (e.key === 'Enter') void saveRename(account.id)
                                          if (e.key === 'Escape') setEditingAccountId(null)
                                        }}
                                        autoFocus
                                      />
                                    ) : (
                                      <span
                                        className={css.accountName}
                                        onClick={e => {
                                          e.stopPropagation()
                                          startRename(account.id, account.label)
                                        }}
                                        title="点击直接重命名"
                                      >
                                        {account.label}
                                      </span>
                                    )}
                                    {account.active ? (
                                      <span className={css.cockpitCurrentBadge}>
                                        {t('accountCurrent')}
                                      </span>
                                    ) : null}
                                    <span className={css.accountTierBadge} data-tier={tier}>
                                      {tier}
                                    </span>
                                  </div>
                                  <span className={css.note}>{email}</span>
                                </div>
                                <div className={css.actions} onClick={e => e.stopPropagation()}>
                                  <span className={css.accountChevron} data-open={isQuotaOpen}>▼</span>
                                </div>
                              </div>

                              {isQuotaOpen ? (
                                <div className={css.accountExpandQuota} onClick={e => e.stopPropagation()}>
                                  <div className={css.blockHeadRow}>
                                    <span className={css.quotaGroupTitle}>{t('quotaBalance')}</span>
                                    <button
                                      type="button"
                                      className={css.action}
                                      onClick={() => { void readAntigravityQuota?.(account.id) }}
                                    >{t('readQuota')}</button>
                                  </div>
                                  {quota?.groups && quota.groups.length > 0 ? (
                                    <div className={css.quotaCards}>
                                      {quota.groups.map(group => {
                                        const groupTitle = group.group === 'gemini' ? t('quotaGemini') : t('quotaClaude')
                                        return (
                                          <div key={group.group} className={css.quotaCard}>
                                            <span className={css.quotaGroupTitle}>{groupTitle}</span>
                                            <div className={css.quotaWindows}>
                                              {group.windows.map(win => {
                                                const pct = Math.round(win.remainingFraction * 100)
                                                const label = win.window === '5h' ? t('quota5h', { value: pct }) : t('quotaWeeklyFraction', { value: pct })
                                                const resetText = win.resetTime ? formatResetTime(win.resetTime) : ''
                                                return (
                                                  <div key={win.window} className={css.quotaWindowItem}>
                                                    <div className={css.quotaWindowHead}>
                                                      <span className={css.quotaWindowLabel}>{label}</span>
                                                      {resetText ? <span className={css.quotaResetTime}>{t('quotaResetAt', { time: resetText })}</span> : null}
                                                    </div>
                                                    <progress className={css.quotaBar} max={100} value={pct} />
                                                  </div>
                                                )
                                              })}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <p className={css.note}>{t('quotaNoData')}</p>
                                  )}

                                  <div className={css.accountModelsBlock}>
                                    <div className={css.blockHeadRow}>
                                      <span className={css.quotaGroupTitle}>{t('antigravityModels')}</span>
                                    </div>
                                    {antigravity.models === undefined || antigravity.models.models.length === 0 ? (
                                      <p className={css.note}>{t('antigravityNoModels')}</p>
                                    ) : (
                                      <ul className={css.models}>
                                        {antigravity.models.models.map(model => {
                                          const isModelDisabled = (accountDisabledMap[account.id]?.includes(model.id)
                                            || (account.email ? accountDisabledMap[account.email]?.includes(model.id) : false)) === true
                                          return (
                                            <li key={model.id}>
                                              <span className={css.modelName}>{model.name}</span>
                                              <div className={css.modelToggleRow}>
                                                {model.state === 'unavailable' ? (
                                                  <span className={css.modelState} data-state="unavailable">
                                                    {t('antigravityModelUnavailable')}
                                                  </span>
                                                ) : null}
                                                <label className={css.switch} title={t('modelToggle')}>
                                                  <input
                                                    type="checkbox"
                                                    checked={!isModelDisabled}
                                                    onChange={() => toggleAccountModel(account.id, model.id, account.email)}
                                                  />
                                                  <span className={css.switchSlider} />
                                                </label>
                                              </div>
                                            </li>
                                          )
                                        })}
                                      </ul>
                                    )}
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          )}
        </article>

        {/* 2. ChatGPT / Codex 订阅 */}
        <article className={css.providerCard} data-provider="codex">
          <div
            className={css.providerCardHead}
            onClick={() => toggleExpand('codex')}
          >
            <div className={css.providerMain}>
              <div className={css.providerIcon} data-provider="codex"><ProviderIcon provider="codex" /></div>
              <div className={css.providerTitles}>
                <span className={css.providerTitle}>{t('providerCodex')}</span>
                <span className={css.providerSubtitle}>
                  {codexConnected ? t('accountCount', { count: accounts.accounts.length }) : t('codexNoAccounts')}
                </span>
              </div>
            </div>
            <div className={css.providerRight} onClick={e => e.stopPropagation()}>
              <span className={css.providerBadge} data-status={codexConnected ? 'ready' : 'idle'}>
                {codexConnected ? t('providerStatusConnected') : t('providerStatusIdle')}
              </span>
              <button
                type="button"
                className={`${css.action} ${css.primary}`}
                onClick={() => setSelectedProvider('codex')}
              >
                {t('providerManage')} →
              </button>
              <span
                className={css.accountChevron}
                data-open={expanded.codex}
                onClick={() => toggleExpand('codex')}
              >▼</span>
            </div>
          </div>

          {expanded.codex && (
            <div className={css.quickView}>
              {renderCodexTabs('quick')}
              <div className={`${css.actions} ${css.codexAccountActions}`} hidden={codexPane !== 'accounts'}>
                <button
                  type="button"
                  className={`${css.action} ${css.primary}`}
                  disabled={accounts.loginPending === true}
                  onClick={() => { void loginCodex().catch(() => {}) }}
                >{accounts.loginPending === true ? t('providerWorking') : t('addAccount')}</button>
                {typeof accounts.loginUrl === 'string' ? (
                  <a className={css.action} href={accounts.loginUrl} target="_blank" rel="noreferrer">
                    {t('codexOpenLink')}
                  </a>
                ) : null}
                <button type="button" className={css.action} onClick={refreshCodex}>{t('providerRefresh')}</button>
                <button type="button" className={css.action}
                  disabled={!codexConnected}
                  onClick={refreshCodexModels}
                >{t('codexFetchModels')}</button>
              </div>
              <div className={css.codexPanels}>
                  <div className={`${css.codexSettings} ${css.codexPane}`} role="tabpanel" tabIndex={0}
                    id={`${codexTabsId}-quick-panel-settings`} aria-labelledby={`${codexTabsId}-quick-tab-settings`} hidden={codexPane !== 'settings'}>
                    {codexVerbosity && <CodexVerbositySettings {...codexVerbosity} t={t} />}
                    {codexContext && <CodexContextSettings {...codexContext} t={t} />}
                    {codexSpeed && <CodexSpeedSettings {...codexSpeed} t={t} />}
                  {codexImageFeatures && <CodexImageFeaturesSettings {...codexImageFeatures} t={t} />}
                  {codexSubtasks && <CodexSubtasksSettings {...codexSubtasks} t={t} />}
                  {codexCompaction && <CodexCompactionSettings {...codexCompaction} t={t} />}
                  {codexConnection && <CodexConnectionSettings {...codexConnection} t={t} />}
                  </div>
                  <div className={`${css.codexAccounts} ${css.codexPane}`} role="tabpanel" tabIndex={0}
                    id={`${codexTabsId}-quick-panel-accounts`} aria-labelledby={`${codexTabsId}-quick-tab-accounts`} hidden={codexPane !== 'accounts'}>
                    {accounts.error ? <p className={css.error} role="alert">{accounts.error}</p> : null}
                    {accounts.accounts.length === 0 ? (
                      <p className={css.note}>{t('codexNoAccounts')}</p>
                    ) : (
                      <div className={css.accounts}>
                        {accounts.accounts.map(account => {
                          const usage = accounts.usage[account.id]
                          const usageVal = usage?.status === 'ready' ? usage.value : undefined
                          const weekly = usageVal?.weeklyPercent
                          const email = maskedEmail(account.email)
                          const isEditing = editingCodexAccountId === account.id
                          const isQuotaOpen = expandedCodexQuotaAccounts[account.id] === true
                          return (
                            <div
                              key={account.id}
                              className={css.accountCardButton}
                              role="button"
                              aria-label={isQuotaOpen ? t('quotaHide') : t('quotaView')}
                              tabIndex={0}
                              onClick={() => toggleCodexAccountQuota(account.id)}
                              onKeyDown={e => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  toggleCodexAccountQuota(account.id)
                                }
                              }}
                            >
                              <div className={css.accountCardTop}>
                                <div className={css.accountIdentityCol}>
                                  <div className={css.accountTitleRow}>
                                    {isEditing ? (
                                      <input
                                        className={css.renameInput}
                                        value={editingCodexAccountLabel}
                                        onChange={e => setEditingCodexAccountLabel(e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                        onBlur={() => { void saveRenameCodex(account.id) }}
                                        onKeyDown={e => {
                                          if (e.key === 'Enter') void saveRenameCodex(account.id)
                                          if (e.key === 'Escape') setEditingCodexAccountId(null)
                                        }}
                                        autoFocus
                                      />
                                    ) : (
                                      <span
                                        className={css.accountName}
                                        onClick={e => {
                                          e.stopPropagation()
                                          startRenameCodex(account.id, account.label)
                                        }}
                                        title="点击直接重命名"
                                      >
                                        {account.label}
                                      </span>
                                    )}
                                    {account.active ? (
                                      <span className={css.cockpitCurrentBadge}>
                                        {t('accountCurrent')}
                                      </span>
                                    ) : null}
                                    <span className={css.accountTierBadge} data-tier="Pro">
                                      {account.planType ?? 'PLUS'}
                                    </span>
                                    {weekly !== undefined ? (
                                      <span className={css.accountTierBadge} data-tier="Pro">
                                        {t('weeklyQuota', { value: weekly })}
                                      </span>
                                    ) : null}
                                  </div>
                                  {email === undefined ? null : <span className={css.note}>{email}</span>}
                                </div>
                                <div className={css.actions} onClick={e => e.stopPropagation()}>
                                  {confirmingDeleteId === account.id ? (
                                    <div className={css.deleteConfirmRow} onClick={e => e.stopPropagation()}>
                                      <span className={css.deleteConfirmPrompt}>{t('confirmDelete')}</span>
                                      <button
                                        type="button"
                                        className={`${css.action} ${css.danger}`}
                                        onClick={e => {
                                          e.stopPropagation()
                                          setConfirmingDeleteId(null)
                                          void removeCodexAccount(account.id).catch(() => {})
                                        }}
                                      >{t('confirmYes')}</button>
                                      <button
                                        type="button"
                                        className={css.action}
                                        onClick={e => {
                                          e.stopPropagation()
                                          setConfirmingDeleteId(null)
                                        }}
                                      >{t('confirmNo')}</button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      className={css.action}
                                      disabled={accounts.switchingId !== undefined}
                                      onClick={e => {
                                        e.stopPropagation()
                                        setConfirmingDeleteId(account.id)
                                      }}
                                    >{t('accountRemove')}</button>
                                  )}
                                  <span className={css.accountChevron} data-open={isQuotaOpen}>▼</span>
                                </div>
                              </div>

                              {isQuotaOpen && (
                                <div className={css.cockpitPanel} onClick={e => e.stopPropagation()}>
                                  {/* Account metadata stays separate from the full-width reset section. */}
                                  <div className={css.cockpitSubRow}>
                                    <div className={css.cockpitTeam}>
                                      <span className={css.cockpitMuted}>Team Name:</span>
                                      <span className={css.cockpitText}>个人账户</span>
                                    </div>
                                  </div>

                                  {/* Sub-row 2: 登录方式与用户 ID */}
                                  <div className={css.cockpitUserRow}>
                                    <span>使用 Google / Password 登录</span>
                                    {account.accountId ? (
                                      <>
                                        <span className={css.cockpitDivider}>|</span>
                                        <span title={account.accountId}>
                                          用户 ID: {account.accountId.slice(0, 18)}...
                                        </span>
                                      </>
                                    ) : null}
                                  </div>

                                  {/* 5h 额度条 (PRO 账号无 5h 限额，不展示) */}
                                  {(!account.planType || account.planType.toUpperCase() !== 'PRO') && usageVal?.shortPercent !== undefined && (
                                    <div className={css.cockpitQuotaSection}>
                                      <div className={css.cockpitQuotaHeader}>
                                        <span className={css.cockpitQuotaTitle}>5h</span>
                                        <span className={css.cockpitQuotaVal5h}>{usageVal?.shortPercent}%</span>
                                      </div>
                                      <div className={css.cockpitTrack}>
                                        <div
                                          className={css.cockpitFill5h}
                                          style={{ width: `${Math.min(100, Math.max(0, usageVal?.shortPercent ?? 0))}%` }}
                                        />
                                      </div>
                                      <div className={css.cockpitTimeSub}>
                                        {formatCockpitTime(usageVal?.shortResetsAt)}
                                      </div>
                                    </div>
                                  )}

                                  {/* Weekly quota, only when reported. */}
                                  {usageVal?.weeklyPercent !== undefined && <div className={css.cockpitQuotaSection}>
                                    <div className={css.cockpitQuotaHeader}>
                                      <span className={css.cockpitQuotaTitle}>Weekly</span>
                                      <span className={css.cockpitQuotaValWeekly}>{usageVal?.weeklyPercent}%</span>
                                    </div>
                                    <div className={css.cockpitTrack}>
                                      <div
                                        className={css.cockpitFillWeekly}
                                        style={{ width: `${Math.min(100, Math.max(0, usageVal?.weeklyPercent ?? 0))}%` }}
                                      />
                                    </div>
                                    <div className={css.cockpitTimeSub}>
                                      {formatCockpitTime(usageVal?.weeklyResetsAt)}
                                    </div>
                                  </div>}
                                  {renderCodexQuotaExtras(usageVal)}

                                {/* 订阅有效期 Banner */}
                                  {account.subscriptionUntil ? (
                                    <div className={css.cockpitSubBanner}>
                                      <div className={css.cockpitSubLeft}>
                                        <span>订阅有效期 {calcDaysRemaining(new Date(account.subscriptionUntil).getTime())}</span>
                                      </div>
                                      <div className={css.cockpitSubRight}>
                                        {formatDateTime(new Date(account.subscriptionUntil).getTime())}
                                      </div>
                                    </div>
                                  ) : null}

                                  {codexReset && usage?.status === 'ready' && usage.value.resetCredits !== undefined && <CodexResetCredits {...codexReset} key={account.id} accountId={account.id} label={account.label} availableCount={usage.value.resetCredits} onReset={() => onCodexReset?.(account.id)} />}

                                  <div className={css.accountModelsBlock}>
                                    <div className={css.blockHeadRow}>
                                      <span className={css.quotaGroupTitle}>{t('codexModels')}</span>
                                    </div>
                                    {renderCodexModels(account)}
                                  </div>

                                  {usage?.status === 'error' && (
                                    <div className={css.quotaErrorRow}>
                                      <span className={css.note}>{t('quotaFailedShort')}</span>
                                      <button
                                        type="button"
                                        className={css.action}
                                        onClick={() => { void readQuota(account.id).catch(() => {}) }}
                                      >
                                        {t('readQuota')}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
              </div>
            </div>
          )}
        </article>

        {/* 3. Claude (Anthropic) */}
        <article className={css.providerCard} data-provider="claude">
          <div
            className={css.providerCardHead}
            onClick={() => toggleExpand('claude')}
          >
            <div className={css.providerMain}>
              <div className={css.providerIcon} data-provider="claude"><ProviderIcon provider="claude" /></div>
              <div className={css.providerTitles}>
                <span className={css.providerTitle}>{t('providerClaude')}</span>
                <span className={css.providerSubtitle}>{t('providerClaudeDesc')}</span>
              </div>
            </div>
            <div className={css.providerRight} onClick={e => e.stopPropagation()}>
              <span className={css.providerBadge} data-status={claude?.status === 'ready' ? 'ready' : 'idle'}>
                {t(claude?.status === 'ready' ? 'providerStatusConnected' : 'providerStatusIdle')}
              </span>
              <button
                type="button"
                className={`${css.action} ${css.primary}`}
                onClick={() => setSelectedProvider('claude')}
              >
                {t('providerManage')} →
              </button>
              <span
                className={css.accountChevron}
                data-open={expanded.claude}
                onClick={() => toggleExpand('claude')}
              >▼</span>
            </div>
          </div>
          {expanded.claude && (
            <div className={css.quickView}>
              <ClaudeSettings state={claude} load={loadClaude} login={loginClaude} loadModels={loadClaudeModels} t={t} />
            </div>
          )}
        </article>

        {/* 4. OpenCode */}
        <article className={css.providerCard} data-provider="opencode">
          <div
            className={css.providerCardHead}
            onClick={() => toggleExpand('opencode')}
          >
            <div className={css.providerMain}>
              <div className={css.providerIcon} data-provider="opencode"><ProviderIcon provider="opencode" /></div>
              <div className={css.providerTitles}>
                <span className={css.providerTitle}>{t('providerOpenCode')}</span>
                <span className={css.providerSubtitle}>
                  {isOpencodeConfigured
                    ? (opencodeState.models.length > 0 ? `${t('opencodeConfigured')} · ${opencodeState.models.length} 个模型` : t('opencodeConfigured'))
                    : t('providerOpenCodeDesc')}
                </span>
              </div>
            </div>
            <div className={css.providerRight} onClick={e => e.stopPropagation()}>
              <span className={css.providerBadge} data-status={isOpencodeConfigured ? 'ready' : 'idle'}>
                {isOpencodeConfigured ? t('opencodeConfigured') : t('opencodeNotConfigured')}
              </span>
              <button
                type="button"
                className={`${css.action} ${css.primary}`}
                onClick={() => setSelectedProvider('opencode')}
              >
                {t('providerManage')} →
              </button>
              <span
                className={css.accountChevron}
                data-open={expanded.opencode}
                onClick={() => toggleExpand('opencode')}
              >▼</span>
            </div>
          </div>
          {expanded.opencode && (
            <div className={css.quickView}>
              <div className={css.opencodeConfigSection}>
                <div className={css.fieldGroup}>
                  <label className={css.fieldLabel}>{t('opencodeApiKey')}</label>
                  <div className={css.inputWithAction}>
                    <input
                      type={showOpencodeKey ? 'text' : 'password'}
                      className={css.input}
                      placeholder={t('opencodeApiKeyPlaceholder')}
                      value={stagedOpencodeKey}
                      onChange={e => setStagedOpencodeKey(e.target.value)}
                    />
                    <button
                      type="button"
                      className={css.action}
                      onClick={() => setShowOpencodeKey(!showOpencodeKey)}
                    >
                      {showOpencodeKey ? '隐藏' : '显示'}
                    </button>
                    <button
                      type="button"
                      className={`${css.action} ${css.primary}`}
                      onClick={handleSaveOpencode}
                    >
                      {t('opencodeSave')}
                    </button>
                  </div>
                </div>
                {opencodeSaveMsg && (
                  <span className={css.saveSuccessMsg}>{opencodeSaveMsg}</span>
                )}
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  )
}

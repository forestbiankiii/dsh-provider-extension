window.__ModuleLoader__.load({id:"dsh-provider-extension",factory:(require)=>{var module={exports:{}};var exports=module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  AntigravityController: () => AntigravityController,
  CodexAccountsController: () => CodexAccountsController,
  NS: () => NS2,
  OpencodeController: () => OpencodeController,
  ProviderPanel: () => ProviderPanel,
  ProviderSettings: () => ProviderSettings,
  accentFor: () => accentFor,
  activeGroup: () => activeGroup,
  apply: () => apply,
  decodeModels: () => decodeModels,
  decodeQuota: () => decodeQuota,
  decodeStatus: () => decodeStatus2,
  effortIndex: () => effortIndex,
  inject: () => inject,
  isAntigravityProvider: () => isAntigravityProvider,
  isCodexProvider: () => isCodexProvider,
  isCurrentModel: () => isCurrentModel,
  isOpencodeProvider: () => isOpencodeProvider,
  maskedEmail: () => maskedEmail,
  restingEffort: () => restingEffort,
  selectionForRow: () => selectionForRow
});
module.exports = __toCommonJS(index_exports);

// src/client/ProviderPanel.tsx
var import_react = require("react");

// src/client/store.ts
function createLocalStore(initial) {
  let value = initial;
  const listeners = /* @__PURE__ */ new Set();
  return {
    getSnapshot: () => value,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update: (mutator) => {
      const draft = { ...value };
      mutator(draft);
      value = draft;
      for (const listener of [...listeners]) listener();
    },
    set: (next) => {
      value = next;
      for (const listener of [...listeners]) listener();
    }
  };
}
function failureMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function record(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return void 0;
  return value;
}

// src/client/selection.ts
var FAMILY_ACCENTS = [
  ["astra", "color-mix(in srgb, var(--dsw-alias-label-primary) 72%, var(--dsw-alias-label-secondary))"],
  ["sol", "var(--dsw-alias-state-error-primary)"],
  ["terra", "var(--dsw-alias-state-warn-primary)"],
  ["luna", "var(--dsw-alias-state-business-primary)"]
];
var PALETTE = [
  "var(--dsw-alias-brand-primary)",
  "var(--dsw-alias-label-secondary)",
  "var(--dsw-alias-state-success-primary)",
  "var(--dsw-alias-state-warn-primary)"
];
function accentFor(modelId, index) {
  const key = modelId.toLowerCase();
  for (const [family, accent] of FAMILY_ACCENTS) if (key.includes(family)) return accent;
  return PALETTE[index % PALETTE.length] ?? PALETTE[0] ?? "currentColor";
}
function assertSelectionSucceeded(result) {
  if (typeof result !== "object" || result === null || !("ok" in result) || result.ok !== false) return;
  const error = "error" in result ? result.error : void 0;
  if (typeof error === "object" && error !== null && "message" in error) {
    const code = "code" in error ? `${String(error.code)}: ` : "";
    throw new Error(`${code}${String(error.message)}`);
  }
  throw new Error("Model selection was rejected");
}
function sameSelection(a, b) {
  return a?.provider === b?.provider && a?.model === b?.model && a?.reasoningEffort === b?.reasoningEffort;
}
function effortIndex(model, effortId) {
  if (effortId === void 0) return -1;
  return model.reasoning?.efforts.findIndex((effort) => effort.id === effortId) ?? -1;
}
function restingEffort(model) {
  const effort = model.reasoning?.defaultEffort;
  return effortIndex(model, effort) >= 0 ? effort : void 0;
}
function resolveModelEffort(model, rememberedEffort) {
  if (rememberedEffort !== void 0 && effortIndex(model, rememberedEffort) >= 0) {
    return rememberedEffort;
  }
  return restingEffort(model);
}
function isCurrentModel(current, provider, model) {
  return current?.provider === provider && current.model === model.id;
}
function selectionForRow(model, provider, effortId) {
  const supportedEffort = effortIndex(model, effortId) >= 0 ? effortId : void 0;
  return {
    provider,
    model: model.id,
    ...supportedEffort === void 0 ? {} : { reasoningEffort: supportedEffort }
  };
}
function activeGroup(state) {
  return state.groups.find((group) => group.id === state.current?.provider) ?? state.groups[0];
}
var DISABLED_MODELS_STORAGE_KEY = "dsh-provider-extension:disabled-models";
var ACCOUNT_DISABLED_MODELS_STORAGE_KEY = "dsh-provider-extension:account-disabled-models";
var CUSTOM_ACCOUNT_LABELS_STORAGE_KEY = "dsh-provider-extension:custom-account-labels";
var MODELS_VISIBILITY_EVENT = "dsh-provider-extension:models-visibility-changed";
function loadCustomAccountLabels() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(CUSTOM_ACCOUNT_LABELS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch {
  }
  return {};
}
function saveCustomAccountLabel(id, email, label) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const map = loadCustomAccountLabels();
      map[id] = label;
      if (email) map[email] = label;
      window.localStorage.setItem(CUSTOM_ACCOUNT_LABELS_STORAGE_KEY, JSON.stringify(map));
      window.dispatchEvent(new Event(MODELS_VISIBILITY_EVENT));
    }
  } catch {
  }
}
function getCustomAccountLabel(id, email) {
  const map = loadCustomAccountLabels();
  return map[id] ?? (email ? map[email] : void 0);
}
function loadAccountDisabledModels() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(ACCOUNT_DISABLED_MODELS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch {
  }
  return {};
}
function saveAccountDisabledModels(map) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(ACCOUNT_DISABLED_MODELS_STORAGE_KEY, JSON.stringify(map));
      window.dispatchEvent(new Event(MODELS_VISIBILITY_EVENT));
    }
  } catch {
  }
}
function getDisabledModelsForAccount(accountId, email) {
  const map = loadAccountDisabledModels();
  if (accountId && Array.isArray(map[accountId])) {
    return new Set(map[accountId]);
  }
  if (email && Array.isArray(map[email])) {
    return new Set(map[email]);
  }
  return loadDisabledModels();
}
function loadDisabledModels() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(DISABLED_MODELS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    }
  } catch {
  }
  return /* @__PURE__ */ new Set();
}
function saveDisabledModels(disabled) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(DISABLED_MODELS_STORAGE_KEY, JSON.stringify([...disabled]));
      window.dispatchEvent(new Event(MODELS_VISIBILITY_EVENT));
    }
  } catch {
  }
}

// src/client/providers/codex.ts
var WEEK_SECONDS = 604800;
var SHORT_WINDOW_SECONDS = 18e3;
var initialState = Object.freeze({
  status: "idle",
  accounts: [],
  error: null,
  usage: {},
  restoreFailed: false
});
var CODEX_CACHE_KEY = "dsh-provider-extension:codex-accounts-cache";
function loadCachedCodexState() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(CODEX_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.accounts) && parsed.accounts.length > 0) {
          return Object.freeze({
            status: "ready",
            accounts: parsed.accounts,
            error: null,
            usage: parsed.usage && typeof parsed.usage === "object" ? parsed.usage : {},
            restoreFailed: false
          });
        }
      }
    }
  } catch {
  }
  return initialState;
}
function saveCachedCodexState(state) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      if (state.status === "ready" && state.accounts.length > 0) {
        window.localStorage.setItem(CODEX_CACHE_KEY, JSON.stringify({
          accounts: state.accounts,
          usage: state.usage
        }));
      }
    }
  } catch {
  }
}
var LOADING = Object.freeze({ status: "loading" });
function decodeAccount(value) {
  const candidate = record(value);
  if (candidate === void 0) return void 0;
  if (typeof candidate.id !== "string" || candidate.id.length === 0) return void 0;
  if (typeof candidate.label !== "string" || candidate.label.length === 0) return void 0;
  if (typeof candidate.active !== "boolean") return void 0;
  const email = typeof candidate.email === "string" && candidate.email.length > 0 ? candidate.email : void 0;
  const customLabel = getCustomAccountLabel(candidate.id, email);
  const label = customLabel || candidate.label;
  return Object.freeze({
    id: candidate.id,
    label,
    active: candidate.active,
    ...email !== void 0 ? { email } : {},
    ...typeof candidate.expiresAt === "number" ? { expiresAt: candidate.expiresAt } : {},
    ...typeof candidate.planType === "string" ? { planType: candidate.planType } : { planType: "PLUS" },
    ...typeof candidate.accountId === "string" ? { accountId: candidate.accountId } : {},
    ...typeof candidate.userId === "string" ? { userId: candidate.userId } : {},
    ...typeof candidate.subscriptionUntil === "string" ? { subscriptionUntil: candidate.subscriptionUntil } : {}
  });
}
function decodeStatus(value) {
  const root = record(value);
  if (root === void 0) throw new Error("Invalid Codex account status");
  const raw = root.accounts;
  if (raw === void 0) return [];
  if (!Array.isArray(raw)) throw new Error("Invalid Codex account roster");
  const accounts = raw.map(decodeAccount);
  if (accounts.some((account) => account === void 0)) throw new Error("Invalid Codex account entry");
  return Object.freeze(accounts);
}
function decodeQuota(value) {
  const root = record(value);
  const limits = (Array.isArray(root?.rateLimits) ? root.rateLimits : []).map(record).filter((limit) => limit !== void 0);
  const rateLimits = [];
  for (const limit of limits) {
    if (typeof limit.id !== "string" || limit.id.length === 0 || limit.id.length > 128 || !Array.isArray(limit.windows)) continue;
    const windows = limit.windows.map(record).filter((window2) => window2 !== void 0).flatMap((window2) => {
      const seconds = window2.windowSeconds, used = window2.usedPercent, remaining = window2.remainingPercent;
      if (!Number.isSafeInteger(seconds) || seconds <= 0 || !Number.isFinite(remaining) || remaining < 0 || remaining > 100) return [];
      return [{ windowSeconds: seconds, ...Number.isFinite(used) && used >= 0 && used <= 100 ? { usedPercent: used } : {}, remainingPercent: remaining, ...Number.isSafeInteger(window2.resetsAt) ? { resetsAt: window2.resetsAt } : {} }];
    });
    if (windows.length) rateLimits.push({ id: limit.id, ...typeof limit.name === "string" && limit.name.length <= 160 ? { name: limit.name } : {}, windows });
  }
  const primary = rateLimits.find((limit) => limit.id === "codex") ?? rateLimits[0];
  const additionalRateLimits = rateLimits.filter((limit) => limit !== primary);
  const first = (seconds) => primary?.windows.find((window2) => Math.abs(window2.windowSeconds - seconds) < 60);
  const week = first(WEEK_SECONDS), short = first(SHORT_WINDOW_SECONDS);
  const rawCredits = record(root?.credits);
  const balance = rawCredits && typeof rawCredits.balance === "string" && /^-?\d+(?:\.\d+)?$/.test(rawCredits.balance) ? rawCredits.balance : void 0;
  const credits = rawCredits && typeof rawCredits.unlimited === "boolean" ? { unlimited: rawCredits.unlimited, ...balance === void 0 ? {} : { balance } } : void 0;
  const rawLimit = record(root?.individualLimit);
  const decimal = (item) => typeof item === "string" && /^-?\d+(?:\.\d+)?$/.test(item);
  const individualLimit = rawLimit && decimal(rawLimit.limit) && decimal(rawLimit.used) && Number.isFinite(rawLimit.remainingPercent) && rawLimit.remainingPercent >= 0 && rawLimit.remainingPercent <= 100 ? { limit: rawLimit.limit, used: rawLimit.used, remainingPercent: rawLimit.remainingPercent, ...Number.isSafeInteger(rawLimit.resetsAt) ? { resetsAt: rawLimit.resetsAt } : {} } : void 0;
  const reached = typeof root?.spendControlReached === "boolean" ? root.spendControlReached : void 0;
  const resetCreditsCount = Number(record(root?.resetCredits)?.availableCount);
  const resetCredits = Number.isSafeInteger(resetCreditsCount) && resetCreditsCount >= 0 ? resetCreditsCount : void 0;
  return Object.freeze({
    ...week === void 0 ? {} : { weeklyPercent: Math.round(week.remainingPercent), ...week.resetsAt === void 0 ? {} : { weeklyResetsAt: week.resetsAt } },
    ...short === void 0 ? {} : { shortPercent: Math.round(short.remainingPercent), ...short.resetsAt === void 0 ? {} : { shortResetsAt: short.resetsAt } },
    ...additionalRateLimits.length ? { additionalRateLimits } : {},
    ...credits === void 0 ? {} : { credits },
    ...individualLimit === void 0 ? {} : { individualLimit },
    ...reached === void 0 ? {} : { spendControlReached: reached },
    ...resetCredits === void 0 ? {} : { resetCredits }
  });
}
async function call(rpc, endpoint, payload, timeoutMs = 1e4) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("请求超时，请检查网络或稍后重试")), timeoutMs);
  });
  try {
    const response = await Promise.race([
      rpc.call("/api", `codex-subscription/${endpoint}`, payload),
      timeoutPromise
    ]);
    if (response?.ok !== true) {
      const message = response?.error?.message;
      throw new Error(typeof message === "string" && message.length > 0 ? message : "Codex subscription service is unavailable");
    }
    return response.value;
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
async function readRoster(rpc, endpoint, payload) {
  return decodeStatus(await call(rpc, endpoint, payload));
}
function isCodexProvider(provider) {
  return provider !== void 0 && (provider === "openai-codex" || provider.startsWith("openai-codex-"));
}
function maskedEmail(email) {
  if (email === void 0) return void 0;
  const at = email.indexOf("@");
  if (at <= 0 || at === email.length - 1) return void 0;
  const local = email.slice(0, at);
  return `${local.slice(0, Math.min(2, local.length))}***@${email.slice(at + 1)}`;
}
var CodexAccountsController = class {
  constructor(rpc) {
    this.rpc = rpc;
  }
  rpc;
  store = createLocalStore(loadCachedCodexState());
  generation = 0;
  disposed = false;
  /** Load the roster, then read the active account's quota. */
  async load() {
    if (this.store.getSnapshot().switchingId !== void 0) return;
    const generation = ++this.generation;
    const previous = this.store.getSnapshot();
    this.store.set(Object.freeze({
      ...previous,
      status: previous.accounts.length > 0 ? "ready" : "loading",
      error: null,
      restoreFailed: false
    }));
    try {
      const accounts = await readRoster(this.rpc, "status", {});
      if (this.disposed || generation !== this.generation) return;
      const latest = this.store.getSnapshot();
      const nextState = Object.freeze({ ...latest, status: "ready", accounts, error: null });
      this.store.set(nextState);
      saveCachedCodexState(nextState);
      void this.loadUsage(generation);
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      const latest = this.store.getSnapshot();
      this.store.set(Object.freeze({
        ...latest,
        status: latest.accounts.length > 0 ? "ready" : "error",
        error: failureMessage(error)
      }));
    }
  }
  /**
   * Read the active account's quota. Never changes which account is active.
   * @param generation - operation allowed to publish the result.
   */
  async loadUsage(generation = this.generation) {
    const active = this.store.getSnapshot().accounts.find((account) => account.active);
    if (active === void 0) return;
    this.setUsage(active.id, LOADING);
    try {
      const value = decodeQuota(await call(this.rpc, "usage", { force: false }));
      if (this.disposed || generation !== this.generation) return;
      this.setUsage(active.id, { status: "ready", value });
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      this.setUsage(active.id, { status: "error", message: failureMessage(error) });
    }
  }
  /** Wait for the Host's online catalog before a surface reads its directory. */
  async refreshModels() {
    await call(this.rpc, "preferences/models", {}, 15e3);
  }
  /** Read one account's own model catalog directly, without switching the active account. */
  async readAccountModels(id) {
    const value = await call(this.rpc, "models", { id }, 15e3);
    if (!Array.isArray(value)) throw new Error("Invalid Codex model catalog");
    return value.flatMap((entry) => {
      const model = entry;
      return typeof model?.id === "string" && model.id.length > 0 && typeof model.name === "string" && model.name.length > 0 ? [{ id: model.id, name: model.name }] : [];
    });
  }
  /** Permanently switch the active account and read its quota. */
  async select(id) {
    const current = this.store.getSnapshot();
    if (current.switchingId !== void 0) throw new Error("Another account operation is still running");
    if (!current.accounts.some((account) => account.id === id)) throw new Error("Unknown Codex account");
    if (current.accounts.find((account) => account.id === id)?.active === true) return;
    const generation = ++this.generation;
    this.store.set(Object.freeze({
      ...current,
      error: null,
      switchingId: id,
      usage: { ...current.usage, [id]: LOADING }
    }));
    try {
      await this.switchTo(id, generation);
      if (this.disposed || generation !== this.generation) return;
      const latest = this.store.getSnapshot();
      this.store.set(Object.freeze({ ...latest, status: "ready", error: null, switchingId: void 0 }));
      void this.loadUsage(generation);
    } catch (error) {
      if (!this.disposed && generation === this.generation) {
        const latest = this.store.getSnapshot();
        this.store.set(Object.freeze({ ...latest, status: "error", switchingId: void 0, error: failureMessage(error) }));
      }
      throw error;
    }
  }
  /**
   * Read one account's quota, switching to it first and restoring the previous
   * account immediately afterwards. The active account is left unchanged unless
   * the restore itself fails, which the state then reports.
   * @param id - DSH-local account identity to measure.
   */
  async readQuota(id) {
    const current = this.store.getSnapshot();
    if (current.switchingId !== void 0) throw new Error("Another account operation is still running");
    const target = current.accounts.find((account) => account.id === id);
    if (target === void 0) throw new Error("Unknown Codex account");
    if (target.active) {
      await this.loadUsage();
      return;
    }
    const origin = current.accounts.find((account) => account.active)?.id;
    const generation = ++this.generation;
    this.store.set(Object.freeze({
      ...current,
      error: null,
      restoreFailed: false,
      switchingId: id,
      usage: { ...current.usage, [id]: LOADING }
    }));
    let failure;
    try {
      await this.switchTo(id, generation);
      const value = decodeQuota(await call(this.rpc, "usage", { force: false }));
      if (!this.disposed && generation === this.generation) this.setUsage(id, { status: "ready", value });
    } catch (error) {
      failure = error;
      if (!this.disposed && generation === this.generation) {
        this.setUsage(id, { status: "error", message: failureMessage(error) });
      }
    } finally {
      let restored = origin === void 0;
      if (origin !== void 0) {
        try {
          await this.switchTo(origin, generation);
          restored = true;
        } catch {
          restored = false;
        }
      }
      if (!this.disposed) {
        const latest = this.store.getSnapshot();
        this.store.set(Object.freeze({ ...latest, switchingId: void 0, restoreFailed: !restored }));
      }
    }
    if (failure !== void 0) throw failure;
  }
  /** Start interactive ChatGPT OAuth login and wait for completion. */
  async login() {
    const current = this.store.getSnapshot();
    if (current.loginPending) return;
    this.store.set(Object.freeze({ ...current, loginPending: true, error: null }));
    try {
      const nextIndex = current.accounts.length + 1;
      const startResult = await call(this.rpc, "login/start", {
        method: "browser",
        openExternal: true,
        label: `Account ${nextIndex}`
      });
      const flowId = startResult?.id;
      if (typeof flowId !== "string") throw new Error("Could not start ChatGPT login");
      if (typeof startResult.authUrl === "string" && startResult.externalOpened !== true) {
        try {
          window.open(startResult.authUrl, "_blank");
        } catch {
        }
      }
      const latest = this.store.getSnapshot();
      this.store.set(Object.freeze({ ...latest, loginPending: true, loginUrl: startResult.authUrl }));
      const poll = async () => {
        if (this.disposed) return;
        try {
          const status = await call(this.rpc, "login/status", { id: flowId });
          if (status?.authenticated === true) {
            window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
            await this.load();
            const s = this.store.getSnapshot();
            this.store.set(Object.freeze({ ...s, loginPending: false, loginUrl: void 0 }));
            return;
          }
          if (status?.phase === "cancelled" || status?.phase === "failed" || status?.phase === "expired") {
            const s = this.store.getSnapshot();
            this.store.set(Object.freeze({
              ...s,
              loginPending: false,
              loginUrl: void 0,
              error: status.error ?? status.phase
            }));
            return;
          }
        } catch {
        }
        setTimeout(poll, 1500);
      };
      setTimeout(poll, 1500);
    } catch (error) {
      const latest = this.store.getSnapshot();
      this.store.set(Object.freeze({ ...latest, loginPending: false, loginUrl: void 0, error: failureMessage(error) }));
    }
  }
  /** Rename one saved ChatGPT account. */
  async renameAccount(id, label) {
    const current = this.store.getSnapshot();
    const target = current.accounts.find((acc) => acc.id === id);
    saveCustomAccountLabel(id, target?.email, label);
    const nextAccounts = current.accounts.map((acc) => acc.id === id ? { ...acc, label } : acc);
    const nextState = Object.freeze({ ...current, accounts: nextAccounts });
    this.store.set(nextState);
    saveCachedCodexState(nextState);
    try {
      const accounts = await readRoster(this.rpc, "account/rename", { id, label });
      if (!this.disposed) {
        this.store.set(Object.freeze({ ...this.store.getSnapshot(), accounts }));
      }
    } catch {
    }
  }
  /** Refresh after an explicit account-bound reset without switching inference accounts. */
  async readQuotaForAccount(id) {
    if (!this.store.getSnapshot().accounts.some((account) => account.id === id)) throw new Error("Unknown Codex account");
    const generation = this.generation;
    try {
      const value = decodeQuota(await call(this.rpc, "usage", { id, force: true }));
      if (!this.disposed && generation === this.generation) this.setUsage(id, { status: "ready", value });
    } catch (error) {
      if (!this.disposed && generation === this.generation) this.setUsage(id, { status: "error", message: failureMessage(error) });
      throw error;
    }
  }
  /** Remove one saved ChatGPT account. */
  async removeAccount(id) {
    const current = this.store.getSnapshot();
    const nextAccounts = current.accounts.filter((account) => account.id !== id);
    const nextUsage = { ...current.usage };
    delete nextUsage[id];
    const nextState = Object.freeze({
      ...current,
      switchingId: void 0,
      accounts: nextAccounts,
      usage: nextUsage,
      error: null
    });
    this.store.set(nextState);
    saveCachedCodexState(nextState);
    try {
      await call(this.rpc, "account/remove", { id });
      window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
      const accounts = await readRoster(this.rpc, "status", {});
      if (!this.disposed) {
        const latest = this.store.getSnapshot();
        const updated = Object.freeze({ ...latest, accounts });
        this.store.set(updated);
        saveCachedCodexState(updated);
      }
    } catch (error) {
      if (!this.disposed) {
        this.store.set(Object.freeze({ ...current, switchingId: void 0, error: failureMessage(error) }));
      }
      throw error;
    }
  }
  /** Reload the roster only when a surface already asked for it. */
  invalidate() {
    if (this.store.getSnapshot().status === "idle") return;
    void this.load();
  }
  dispose() {
    this.disposed = true;
    ++this.generation;
  }
  async switchTo(id, generation) {
    const accounts = await readRoster(this.rpc, "account/select", { id });
    if (this.disposed || generation !== this.generation) return;
    const latest = this.store.getSnapshot();
    this.store.set(Object.freeze({ ...latest, accounts }));
  }
  setUsage(id, value) {
    const latest = this.store.getSnapshot();
    const nextState = Object.freeze({ ...latest, usage: { ...latest.usage, [id]: value } });
    this.store.set(nextState);
    saveCachedCodexState(nextState);
  }
};

// src/client/providers/antigravity.ts
var ANTIGRAVITY_PROVIDER = "google-antigravity";
var ANTIGRAVITY_PACKAGE = "dsh-antigravity-auth";
var ANTIGRAVITY_LOGIN_PHASES = [
  "idle",
  "pending",
  "success",
  "cancelled",
  "expired",
  "port-conflict",
  "failed"
];
var initialState2 = Object.freeze({
  status: "idle",
  accounts: [],
  usage: {}
});
var ANTIGRAVITY_CACHE_KEY = "dsh-provider-extension:antigravity-state-cache";
function loadCachedAntigravityState() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(ANTIGRAVITY_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.view?.login?.configured) {
          return Object.freeze({
            status: "ready",
            view: parsed.view,
            accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
            models: parsed.models,
            usage: parsed.usage && typeof parsed.usage === "object" ? parsed.usage : {}
          });
        }
      }
    }
  } catch {
  }
  return initialState2;
}
function saveCachedAntigravityState(state) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      if (state.status === "ready" && state.view?.login?.configured) {
        window.localStorage.setItem(ANTIGRAVITY_CACHE_KEY, JSON.stringify({
          view: state.view,
          accounts: state.accounts,
          models: state.models,
          usage: state.usage
        }));
      } else if (state.view?.login?.configured !== true) {
        window.localStorage.removeItem(ANTIGRAVITY_CACHE_KEY);
      }
    }
  } catch {
  }
}
function isAntigravityProvider(provider) {
  return provider !== void 0 && (provider === ANTIGRAVITY_PROVIDER || provider.startsWith(`${ANTIGRAVITY_PROVIDER}-`));
}
function decodePhase(value) {
  return typeof value === "string" && ANTIGRAVITY_LOGIN_PHASES.includes(value) ? value : void 0;
}
function decodeLoginStatus(value) {
  const candidate = record(value);
  if (candidate === void 0) return void 0;
  const phase = decodePhase(candidate.phase);
  if (phase === void 0) return void 0;
  if (typeof candidate.configured !== "boolean" || typeof candidate.projectAvailable !== "boolean") return void 0;
  return Object.freeze({
    phase,
    configured: candidate.configured,
    projectAvailable: candidate.projectAvailable,
    ...typeof candidate.authorizationUrl === "string" ? { authorizationUrl: candidate.authorizationUrl } : {},
    ...typeof candidate.expiresAt === "string" ? { expiresAt: candidate.expiresAt } : {},
    ...typeof candidate.maskedEmail === "string" ? { maskedEmail: candidate.maskedEmail } : {},
    ...typeof candidate.errorCode === "string" ? { errorCode: candidate.errorCode } : {}
  });
}
function decodeStatus2(value) {
  const root = record(value);
  const status = record(root?.status);
  if (status === void 0) return void 0;
  if (status.pluginId !== ANTIGRAVITY_PACKAGE && status.pluginId !== "dsh-provider-extension") return void 0;
  const login = decodeLoginStatus(status.login);
  if (login === void 0) return void 0;
  return Object.freeze({ riskAcknowledged: status.riskAcknowledged === true, login });
}
function decodeAccounts(value) {
  const root = record(value);
  if (!root || !Array.isArray(root.accounts)) return [];
  const accounts = [];
  for (const raw of root.accounts) {
    const acc = record(raw);
    if (!acc || typeof acc.id !== "string") continue;
    const email = typeof acc.email === "string" ? acc.email : void 0;
    const customLabel = getCustomAccountLabel(acc.id, email);
    const baseLabel = typeof acc.label === "string" ? acc.label : email || "Google Account";
    accounts.push(Object.freeze({
      id: acc.id,
      label: customLabel || baseLabel,
      ...email !== void 0 ? { email } : {},
      ...typeof acc.tier === "string" && acc.tier.length > 0 ? { tier: acc.tier } : {},
      active: Boolean(acc.active)
    }));
  }
  return Object.freeze(accounts);
}
function decodeAntigravityQuota(value) {
  const root = record(value);
  if (!root || typeof root.state !== "string") return void 0;
  const groups = [];
  if (Array.isArray(root.groups)) {
    for (const g of root.groups) {
      const groupRec = record(g);
      if (!groupRec) continue;
      const groupName = groupRec.group === "gemini" || groupRec.group === "non-gemini" ? groupRec.group : void 0;
      if (!groupName) continue;
      const windows = [];
      if (Array.isArray(groupRec.windows)) {
        for (const w of groupRec.windows) {
          const wRec = record(w);
          if (!wRec) continue;
          const winName = wRec.window === "5h" || wRec.window === "weekly" ? wRec.window : void 0;
          const fraction = typeof wRec.remainingFraction === "number" ? wRec.remainingFraction : void 0;
          if (!winName || fraction === void 0) continue;
          windows.push(Object.freeze({
            window: winName,
            remainingFraction: fraction,
            resetTime: String(wRec.resetTime || "")
          }));
        }
      }
      groups.push(Object.freeze({
        group: groupName,
        modelCount: Number(groupRec.modelCount) || 0,
        windows: Object.freeze(windows)
      }));
    }
  }
  return Object.freeze({
    state: root.state,
    ...typeof root.checkedAt === "string" ? { checkedAt: root.checkedAt } : {},
    groups: Object.freeze(groups)
  });
}
function decodeModels(value) {
  const root = record(value);
  if (root === void 0) return void 0;
  const states = ["snapshot", "live-available", "refresh-failed", "protocol-drift"];
  const state = typeof root.state === "string" && states.includes(root.state) ? root.state : void 0;
  if (state === void 0 || !Array.isArray(root.models)) return void 0;
  const models = [];
  for (const raw of root.models) {
    const model = record(raw);
    if (model === void 0) continue;
    if (typeof model.id !== "string" || model.id.length === 0) continue;
    if (typeof model.name !== "string" || model.name.length === 0) continue;
    const availability = model.state === "snapshot" || model.state === "live-available" || model.state === "unavailable" ? model.state : void 0;
    if (availability === void 0) continue;
    models.push(Object.freeze({ id: model.id, name: model.name, state: availability }));
  }
  return Object.freeze({
    state,
    models: Object.freeze(models),
    ...typeof root.checkedAt === "string" ? { checkedAt: root.checkedAt } : {}
  });
}
var AntigravityController = class {
  constructor(rpc) {
    this.rpc = rpc;
  }
  rpc;
  store = createLocalStore(loadCachedAntigravityState());
  generation = 0;
  disposed = false;
  /** Read status, accounts, models, and quota. */
  async load() {
    const generation = ++this.generation;
    const current = this.store.getSnapshot();
    this.patch({
      status: current.view?.login?.configured ? "ready" : "checking",
      error: void 0,
      modelsRefreshing: false
    });
    try {
      const rawStatus = await this.callRaw("status", {});
      const status = decodeStatus2(rawStatus);
      const accounts = decodeAccounts(rawStatus);
      if (this.disposed || generation !== this.generation) return;
      if (status === void 0) throw new Error("Status envelope failed validation");
      const models = status.login.configured ? await this.readModels().catch(() => void 0) : void 0;
      if (this.disposed || generation !== this.generation) return;
      const nextState = Object.freeze({
        status: "ready",
        view: status,
        accounts: accounts.length > 0 ? accounts : status.login.configured ? [{
          id: status.login.maskedEmail || "default",
          label: status.login.maskedEmail || "Google Account",
          email: status.login.maskedEmail,
          active: true
        }] : [],
        error: void 0,
        loginPending: status.login.phase === "pending",
        ...models === void 0 ? {} : { models },
        ...current.usage === void 0 ? {} : { usage: current.usage }
      });
      this.store.set(nextState);
      saveCachedAntigravityState(nextState);
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      this.patch({
        status: current.view?.login?.configured ? "ready" : isAbsent(error) ? "absent" : "error",
        error: failureMessage(error)
      });
    }
  }
  /** Force-refresh the companion's live model availability catalog. */
  async refreshModels() {
    const current = this.store.getSnapshot();
    if (current.modelsRefreshing || current.view?.login.configured !== true) return;
    const generation = this.generation;
    this.patch({ modelsRefreshing: true, error: void 0 });
    try {
      const models = await this.readModels(true);
      if (this.disposed || generation !== this.generation) return;
      this.patch({ models, modelsRefreshing: false, error: void 0 });
      saveCachedAntigravityState(this.store.getSnapshot());
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      this.patch({ modelsRefreshing: false, error: failureMessage(error) });
      throw error;
    }
  }
  /** Switch active Google account by id. */
  async selectAccount(id) {
    this.patch({ switchingId: id, error: void 0 });
    try {
      const raw = await this.callRaw("account/select", { id });
      const accounts = decodeAccounts(raw);
      this.patch({ accounts, switchingId: void 0 });
      await this.load();
    } catch (error) {
      this.patch({ switchingId: void 0, error: failureMessage(error) });
      throw error;
    }
  }
  /** Remove one saved Google account. */
  async removeAccount(id) {
    this.patch({ switchingId: id, error: void 0 });
    try {
      const raw = await this.callRaw("account/remove", { id });
      const accounts = decodeAccounts(raw);
      this.patch({ accounts, switchingId: void 0 });
      await this.load();
    } catch (error) {
      this.patch({ switchingId: void 0, error: failureMessage(error) });
      throw error;
    }
  }
  /** Update label or tier of one saved Google account. */
  async updateAccount(id, patch) {
    try {
      const raw = await this.callRaw("account/update", { id, ...patch });
      const accounts = decodeAccounts(raw);
      this.patch({ accounts });
      saveCachedAntigravityState(this.store.getSnapshot());
    } catch (error) {
      this.patch({ error: failureMessage(error) });
      throw error;
    }
  }
  /** Rename one saved Google account. */
  async renameAccount(id, label) {
    const current = this.store.getSnapshot();
    const target = current.accounts.find((a) => a.id === id);
    saveCustomAccountLabel(id, target?.email, label);
    try {
      const raw = await this.callRaw("account/rename", { id, label });
      const accounts = decodeAccounts(raw);
      this.patch({ accounts });
      saveCachedAntigravityState(this.store.getSnapshot());
    } catch {
      const nextAccounts = current.accounts.map((a) => a.id === id ? { ...a, label } : a);
      this.patch({ accounts: nextAccounts });
      saveCachedAntigravityState(this.store.getSnapshot());
    }
  }
  /** Read active or specified account quota/balance. */
  async readQuota(id) {
    const current = this.store.getSnapshot();
    const active = current.accounts.find((a) => a.active) ?? current.accounts[0];
    const targetId = id ?? active?.id ?? "default";
    const isDifferent = active !== void 0 && active.id !== targetId;
    try {
      if (isDifferent) {
        await this.callRaw("account/select", { id: targetId });
      }
      const raw = await this.callRaw("usage", { force: true });
      const decoded = decodeAntigravityQuota(raw);
      if (decoded) {
        const latest = this.store.getSnapshot();
        const updatedUsage = Object.freeze({ ...latest.usage, [targetId]: decoded });
        this.patch({ usage: updatedUsage });
        saveCachedAntigravityState(this.store.getSnapshot());
      }
    } catch {
    } finally {
      if (isDifferent && active) {
        await this.callRaw("account/select", { id: active.id }).catch(() => {
        });
      }
    }
  }
  /** Acknowledge the upstream risk notice and start the Google OAuth flow. */
  async login() {
    const generation = ++this.generation;
    this.patch({ busy: true, error: void 0, modelsRefreshing: false });
    try {
      if (this.store.getSnapshot().view?.riskAcknowledged !== true) await this.callRaw("acknowledge-risk", { acknowledge: true });
      await this.callRaw("login", {});
      if (this.disposed || generation !== this.generation) return;
      this.patch({ busy: false });
      await this.load();
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      this.patch({ busy: false, error: failureMessage(error) });
      throw error;
    }
  }
  /** Drop the stored Antigravity credential. */
  async logout() {
    const generation = ++this.generation;
    this.patch({ busy: true, error: void 0, modelsRefreshing: false });
    try {
      await this.callRaw("logout", {});
      if (this.disposed || generation !== this.generation) return;
      this.patch({ busy: false, models: void 0, loginPending: false, accounts: [], usage: {} });
      saveCachedAntigravityState(initialState2);
      await this.load();
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      this.patch({ busy: false, error: failureMessage(error) });
      throw error;
    }
  }
  invalidate() {
    if (this.store.getSnapshot().status === "idle") return;
    void this.load();
  }
  dispose() {
    this.disposed = true;
    ++this.generation;
  }
  async readStatus() {
    const envelope = await this.callRaw("status", {});
    const decoded = decodeStatus2(envelope);
    if (decoded === void 0) throw new Error("Status envelope failed validation");
    return decoded;
  }
  async readModels(force = false) {
    const envelope = await this.callRaw("models", force ? { force: true } : {});
    const decoded = decodeModels(envelope);
    if (decoded === void 0) throw new Error("Model catalog envelope failed validation");
    return decoded;
  }
  patch(slice) {
    const latest = this.store.getSnapshot();
    this.store.set(Object.freeze({ ...latest, ...slice }));
  }
  async callRaw(endpoint, payload) {
    const response = await this.rpc.call("/api", `antigravity-auth/${endpoint}`, payload);
    if (response?.ok !== true) {
      const message = response?.error?.message;
      throw new Error(typeof message === "string" && message.length > 0 ? message : "Antigravity service error");
    }
    return response.value;
  }
};
function isAbsent(error) {
  if (error instanceof Error) {
    return error.message.includes("404") || error.message.includes("not found") || error.message.includes("unregistered") || error.message.includes("unavailable") || error.message.includes("unknown endpoint");
  }
  return false;
}

// src/client/providers/opencode.ts
var DEFAULT_OPENCODE_BASE_URL = "https://opencode.ai/zen/go/v1";
var OPENCODE_API_KEY_STORAGE_KEY = "dsh-provider-extension:opencode-api-key";
var OPENCODE_BASE_URL_STORAGE_KEY = "dsh-provider-extension:opencode-base-url";
var DEFAULT_OPENCODE_MODELS = [
  { id: "deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash" },
  { id: "deepseek-v4.1-coder", name: "DeepSeek V4.1 Coder" },
  { id: "deepseek-r1", name: "DeepSeek R1" },
  { id: "claude-3-7-sonnet", name: "Claude 3.7 Sonnet" },
  { id: "claude-3-5-sonnet", name: "Claude 3.5 Sonnet" },
  { id: "gpt-4o", name: "GPT-4o" },
  { id: "gpt-4o-mini", name: "GPT-4o Mini" },
  { id: "o1", name: "o1" },
  { id: "o3-mini", name: "o3-mini" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" }
];
function isOpencodeProvider(provider) {
  return provider !== void 0 && (provider === "opencode-go" || provider === "opencode" || provider.startsWith("opencode"));
}
var OpencodeController = class {
  store = createLocalStore({
    apiKey: "",
    baseURL: DEFAULT_OPENCODE_BASE_URL,
    configured: false,
    usageStatus: "idle",
    models: DEFAULT_OPENCODE_MODELS,
    modelsStatus: "idle"
  });
  disposed = false;
  rpc;
  constructor() {
    this.initFromStorage();
  }
  setRpc(rpc) {
    this.rpc = rpc;
    void this.fetchConfigFromHost();
  }
  async fetchConfigFromHost() {
    if (!this.rpc) return;
    try {
      const res = await this.rpc.call("/api", "opencode/config/get", {});
      if (res?.ok && res?.value) {
        const hostKey = res.value.apiKey || "";
        const hostURL = res.value.baseURL || DEFAULT_OPENCODE_BASE_URL;
        const currentKey = this.store.getSnapshot().apiKey;
        const effectiveKey = hostKey || currentKey;
        const isConfigured = Boolean(res.value.configured || effectiveKey.trim().length > 0);
        if (effectiveKey && typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem(OPENCODE_API_KEY_STORAGE_KEY, effectiveKey);
          window.localStorage.setItem(OPENCODE_BASE_URL_STORAGE_KEY, hostURL);
        }
        this.store.set(Object.freeze({
          ...this.store.getSnapshot(),
          apiKey: effectiveKey,
          baseURL: hostURL,
          configured: isConfigured
        }));
        if (!hostKey && currentKey) {
          void this.syncToHost(currentKey, hostURL);
        }
        if (isConfigured) {
          void this.readUsage();
          void this.refreshModels();
        }
      }
    } catch {
    }
  }
  async syncToHost(apiKey, baseURL = DEFAULT_OPENCODE_BASE_URL) {
    if (!this.rpc) return;
    try {
      await this.rpc.call("/api", "opencode/config/save", { apiKey, baseURL });
    } catch {
    }
  }
  dispose() {
    this.disposed = true;
  }
  initFromStorage() {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const apiKey = window.localStorage.getItem(OPENCODE_API_KEY_STORAGE_KEY) || "";
        const baseURL = window.localStorage.getItem(OPENCODE_BASE_URL_STORAGE_KEY) || DEFAULT_OPENCODE_BASE_URL;
        this.store.set(Object.freeze({
          ...this.store.getSnapshot(),
          apiKey,
          baseURL,
          configured: apiKey.trim().length > 0
        }));
        if (apiKey.trim().length > 0) {
          void this.syncToHost(apiKey.trim(), baseURL);
        }
      }
    } catch {
    }
  }
  saveConfig(apiKey, baseURL = DEFAULT_OPENCODE_BASE_URL) {
    const trimmedKey = apiKey.trim();
    const trimmedURL = (baseURL.trim() || DEFAULT_OPENCODE_BASE_URL).replace(/\/+$/, "");
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(OPENCODE_API_KEY_STORAGE_KEY, trimmedKey);
        window.localStorage.setItem(OPENCODE_BASE_URL_STORAGE_KEY, trimmedURL);
      }
    } catch {
    }
    this.store.set(Object.freeze({
      ...this.store.getSnapshot(),
      apiKey: trimmedKey,
      baseURL: trimmedURL,
      configured: trimmedKey.length > 0
    }));
    void this.syncToHost(trimmedKey, trimmedURL);
    if (trimmedKey.length > 0) {
      void this.readUsage();
      void this.refreshModels();
    }
  }
  async readUsage() {
    const current = this.store.getSnapshot();
    if (!current.apiKey) return;
    this.store.set(Object.freeze({ ...current, usageStatus: "loading", usageError: void 0 }));
    try {
      const endpoint = `${current.baseURL}/usage`;
      const res = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${current.apiKey}`,
          Accept: "application/json"
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const usage = data && typeof data === "object" ? data.usage ?? data : void 0;
      if (!this.disposed) {
        this.store.set(Object.freeze({
          ...this.store.getSnapshot(),
          usage,
          usageStatus: "ready",
          usageError: void 0
        }));
      }
    } catch (err) {
      if (!this.disposed) {
        this.store.set(Object.freeze({
          ...this.store.getSnapshot(),
          usageStatus: "error",
          usageError: failureMessage(err)
        }));
      }
    }
  }
  async refreshModels() {
    const current = this.store.getSnapshot();
    this.store.set(Object.freeze({ ...current, modelsStatus: "loading" }));
    try {
      const endpoint = `${current.baseURL}/models`;
      const headers = { Accept: "application/json" };
      if (current.apiKey) headers["Authorization"] = `Bearer ${current.apiKey}`;
      const res = await fetch(endpoint, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        const fetched = json.data.map((item) => ({
          id: item.id || item.name,
          name: item.name || item.id,
          contextWindow: item.context_length ?? item.context_window,
          maxOutput: item.max_output ?? item.max_tokens
        }));
        if (!this.disposed) {
          this.store.set(Object.freeze({
            ...this.store.getSnapshot(),
            models: fetched,
            modelsStatus: "ready"
          }));
          return;
        }
      }
    } catch {
    }
    if (!this.disposed) {
      this.store.set(Object.freeze({
        ...this.store.getSnapshot(),
        modelsStatus: "ready"
      }));
    }
  }
};

// src/client/codex-visibility.ts
var CODEX_ENABLED_MODELS_KEY = "dsh-provider-extension:codex-enabled-models";
var LEGACY_MODELS = [
  "gpt-6-astra",
  "gpt-6-sol",
  "gpt-6-luna",
  "gpt-reserve",
  "gpt-5.6-sol",
  "gpt-5.6-terra",
  "gpt-5.6-luna",
  "gpt-5.5",
  "codex-auto-review"
];
function loadEnabledMap() {
  try {
    const value = JSON.parse(window.localStorage.getItem(CODEX_ENABLED_MODELS_KEY) ?? "{}");
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return Object.fromEntries(Object.entries(value).filter((entry) => Array.isArray(entry[1]) && entry[1].every((id) => typeof id === "string")));
    }
  } catch {
  }
  return {};
}
function codexEnabledModels(accountId, email) {
  const map = loadEnabledMap();
  const selected = (accountId ? map[accountId] : void 0) ?? (email ? map[email] : void 0);
  if (selected !== void 0) return new Set(selected);
  const legacy = loadAccountDisabledModels();
  const disabled = (accountId ? legacy[accountId] : void 0) ?? (email ? legacy[email] : void 0);
  if (!Array.isArray(disabled) || !disabled.some((id) => LEGACY_MODELS.includes(id))) return void 0;
  return new Set(LEGACY_MODELS.filter((id) => !disabled.includes(id)));
}
function saveCodexEnabledModels(accountId, email, models) {
  const map = loadEnabledMap();
  map[accountId] = [...models];
  if (email) map[email] = [...models];
  window.localStorage.setItem(CODEX_ENABLED_MODELS_KEY, JSON.stringify(map));
  window.dispatchEvent(new Event(MODELS_VISIBILITY_EVENT));
}

// src/client/providers/claude.ts
var CLAUDE_ENABLED_MODELS_KEY = "dsh-provider-extension:claude-cli-enabled-models";
function claudeEnabledModels() {
  try {
    const raw = window.localStorage.getItem(CLAUDE_ENABLED_MODELS_KEY);
    if (raw === null) return void 0;
    const value = JSON.parse(raw);
    if (Array.isArray(value) && value.every((id) => typeof id === "string")) return new Set(value);
  } catch {
  }
  return void 0;
}
function saveClaudeEnabledModels(models) {
  window.localStorage.setItem(CLAUDE_ENABLED_MODELS_KEY, JSON.stringify([...models]));
  window.dispatchEvent(new Event(MODELS_VISIBILITY_EVENT));
}
var ClaudeController = class {
  constructor(rpc) {
    this.rpc = rpc;
  }
  rpc;
  store = createLocalStore({ status: "idle", label: null, plan: null, authMethod: null, errorCode: null, loginStarted: false });
  lifetime = new AbortController();
  generation = 0;
  async call(endpoint) {
    const result = await this.rpc.call("/api", `claude-subscription/${endpoint}`, {}, this.lifetime.signal);
    if (!result.ok) throw new Error("Claude CLI operation failed");
    return result.value;
  }
  async load() {
    const generation = ++this.generation;
    this.store.set({ ...this.store.getSnapshot(), status: "checking", errorCode: null });
    try {
      const value = record(await this.call("status"));
      if (!value || !["ready", "signed-out", "missing", "failed"].includes(String(value.status))) throw new Error("Invalid Claude CLI status");
      if (this.lifetime.signal.aborted || generation !== this.generation) return;
      this.store.set({
        status: value.status,
        label: typeof value.label === "string" ? value.label.slice(0, 128) : null,
        plan: typeof value.plan === "string" ? value.plan.slice(0, 32) : null,
        authMethod: typeof value.authMethod === "string" ? value.authMethod.slice(0, 32) : null,
        errorCode: typeof value.errorCode === "string" ? value.errorCode.slice(0, 32) : null,
        loginStarted: false
      });
    } catch {
      if (!this.lifetime.signal.aborted && generation === this.generation) this.store.set({ ...this.store.getSnapshot(), status: "failed", errorCode: "cli-failed" });
    }
  }
  async login() {
    try {
      await this.call("login/start");
      if (!this.lifetime.signal.aborted) this.store.set({ ...this.store.getSnapshot(), loginStarted: true, errorCode: null });
    } catch {
      if (!this.lifetime.signal.aborted) this.store.set({ ...this.store.getSnapshot(), errorCode: "login-launch-failed" });
    }
  }
  async models() {
    const value = await this.call("models");
    if (!Array.isArray(value) || value.length > 100) throw new Error("Invalid Claude CLI models");
    return value.map((entry) => {
      const row = record(entry);
      if (typeof row?.id !== "string" || typeof row.name !== "string") throw new Error("Invalid Claude CLI model");
      return { id: row.id, name: row.name };
    });
  }
  dispose() {
    this.generation++;
    this.lifetime.abort();
  }
};

// dsh-provider-extension-css:src/client/ProviderPanel.module.css
var cssText = '.dpe_root_5deusq{--dpe-motion-fast:.14s;--dpe-ease:cubic-bezier(.22, 1, .36, 1);--dpe-spring:cubic-bezier(.34, 1.36, .64, 1);flex:0 auto;align-items:center;gap:4px;min-width:0;display:flex;position:relative}.dpe_quotaWrapper_5deusq{flex:none;align-items:center;display:inline-flex;position:relative}.dpe_quotaTrigger_5deusq{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);height:24px;color:var(--dsw-alias-label-secondary);letter-spacing:.02em;cursor:pointer;white-space:nowrap;border-radius:12px;outline:none;flex:none;justify-content:center;align-items:center;padding:0 7px;font-size:11px;font-weight:600;line-height:22px;transition:background-color .14s,color .14s,border-color .14s,transform .14s;display:inline-flex}.dpe_quotaTrigger_5deusq:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3)}.dpe_quotaTrigger_5deusq:active{transform:scale(.97)}.dpe_quotaTooltip_5deusq{background:var(--dsw-alias-bg-layer-3,#1f1f1f);border:1px solid var(--dsw-alias-border-l3,#ffffff26);white-space:nowrap;pointer-events:none;z-index:200;border-radius:8px;flex-direction:column;gap:5px;min-width:170px;padding:8px 10px;animation:.12s dpe_quotaFadeIn_5deusq;display:none;position:absolute;bottom:calc(100% + 6px);left:0;box-shadow:0 4px 14px #00000073}.dpe_quotaWrapper_5deusq:hover .dpe_quotaTooltip_5deusq{display:flex}@keyframes dpe_quotaFadeIn_5deusq{0%{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}.dpe_quotaTooltipRow_5deusq{justify-content:space-between;align-items:center;gap:12px;font-size:11px;line-height:16px;display:flex}.dpe_quotaTooltipName_5deusq{color:var(--dsw-alias-label-secondary);font-weight:500}.dpe_quotaTooltipValue_5deusq{color:var(--dsw-alias-label-primary);font-weight:600}.dpe_quotaTooltipReset_5deusq{color:var(--dsw-alias-label-secondary);font-size:10px}.dpe_quotaTooltipExtraGroup_5deusq{white-space:normal;grid-template-columns:minmax(0,1fr) minmax(0,auto);gap:8px;font-size:11px;line-height:16px;display:grid}.dpe_quotaTooltipExtraGroup_5deusq>div{text-align:right;flex-direction:column;align-items:flex-end;gap:2px;display:flex}.dpe_quotaTooltipExtraValue_5deusq{color:var(--dsw-alias-label-primary);font-weight:500}.dpe_trigger_5deusq{width:max-content;max-width:100%;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:14px;outline:none;flex:none;align-items:center;gap:6px;padding:0 5px 0 8px;font-size:13px;font-weight:500;line-height:20px;transition:background-color .14s,color .14s,transform .14s;display:flex}.dpe_trigger_5deusq:hover:not(:disabled),.dpe_trigger_5deusq[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dpe_trigger_5deusq:active:not(:disabled){transform:scale(.98)}.dpe_trigger_5deusq:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}.dpe_trigger_5deusq:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.dpe_dot_5deusq{corner-shape:round;width:7px;height:7px;color:var(--dpe-accent);box-shadow:0 0 0 3px color-mix(in srgb, currentColor 10%, transparent);background:currentColor;border-radius:50%;flex:none;transition:transform .16s cubic-bezier(.22,1,.36,1)}.dpe_trigger_5deusq:hover:not(:disabled) .dpe_dot_5deusq{transform:scale(1.15)}.dpe_providerTrigger_5deusq{max-width:150px}.dpe_modelTrigger_5deusq{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);max-width:240px;color:var(--dsw-alias-label-primary);padding-inline:10px 7px}.dpe_providerLabel_5deusq,.dpe_triggerLabel_5deusq{text-overflow:ellipsis;white-space:nowrap;flex:0 auto;min-width:0;overflow:hidden}.dpe_providerLabel_5deusq{color:var(--dsw-alias-label-primary)}.dpe_triggerEffort_5deusq{color:var(--dsw-alias-label-primary);white-space:nowrap;flex:none;font-weight:600}.dpe_chevron_5deusq{color:var(--dsw-alias-label-secondary);flex:none;transition:transform .16s cubic-bezier(.22,1,.36,1)}.dpe_trigger_5deusq[aria-expanded=true] .dpe_chevron_5deusq{transform:rotate(180deg)}@keyframes dpe_dpe-menu-in_5deusq{0%{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}.dpe_menu_5deusq{z-index:1000;box-sizing:border-box;overscroll-behavior:contain;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);width:min(368px,100vw - 32px);max-height:min(560px,100vh - 96px);box-shadow:0 16px 48px color-mix(in srgb, var(--dsw-alias-bg-base) 70%, transparent), inset 0 1px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);transform-origin:100% 100%;animation:dpe_dpe-menu-in_5deusq var(--dpe-motion-fast) var(--dpe-ease);scrollbar-width:thin;scrollbar-color:var(--dsw-alias-border-l2) transparent;border-radius:18px;flex-direction:column;padding:12px;display:flex;position:absolute;bottom:calc(100% + 8px);right:0;overflow:hidden auto}.dpe_menu_5deusq::-webkit-scrollbar{width:8px}.dpe_menu_5deusq::-webkit-scrollbar-track{background:0 0}.dpe_menu_5deusq::-webkit-scrollbar-thumb{background:var(--dsw-alias-border-l2);border-radius:999px}.dpe_menu_5deusq::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-dimmed)}.dpe_providerMenu_5deusq{width:min(288px,100vw - 32px)}.dpe_head_5deusq{justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;display:flex}.dpe_heading_5deusq{flex-direction:column;gap:3px;min-width:0;display:flex}.dpe_headTitle_5deusq{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;line-height:20px}.dpe_accountCaption_5deusq{color:var(--dsw-alias-label-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:16px;overflow:hidden}.dpe_reload_5deusq{color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:8px;outline:none;flex:none;padding:3px 8px;font-size:12px;line-height:18px;transition:background-color .14s,color .14s}.dpe_reload_5deusq:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dpe_reload_5deusq:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.dpe_providerList_5deusq{flex-direction:column;gap:2px;margin-top:4px;display:flex}.dpe_providerOption_5deusq{width:100%;min-height:34px;color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:10px;outline:none;justify-content:space-between;align-items:center;gap:12px;padding:6px 10px;font-size:13px;font-weight:600;line-height:20px;transition:background-color .14s,color .14s,border-color .14s;display:flex;position:relative}.dpe_providerOption_5deusq:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dpe_providerOption_5deusq:focus-visible{border-color:var(--dsw-alias-border-l3)}.dpe_providerCurrent_5deusq{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}.dpe_providerOption_5deusq.dpe_providerCurrent_5deusq{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600}.dpe_providerCount_5deusq{min-width:20px;color:var(--dsw-alias-label-secondary);text-align:right;font-variant-numeric:tabular-nums;flex:none;font-size:11px;font-weight:400}.dpe_providerFamily_5deusq{padding:6px 0 2px}.dpe_providerFamily_5deusq+.dpe_providerFamily_5deusq{border-top:1px solid var(--dsw-alias-border-l1);margin-top:4px;padding-top:6px}.dpe_providerFamilyHead_5deusq{min-height:28px;color:var(--dsw-alias-label-primary);justify-content:space-between;align-items:center;gap:12px;padding:4px 10px 2px;font-size:13px;font-weight:600;line-height:18px;display:flex}.dpe_accountRow_5deusq{align-items:center;gap:4px;display:flex}.dpe_accountRow_5deusq .dpe_accountOption_5deusq{flex:auto;width:auto;min-width:0}.dpe_accountOption_5deusq{width:100%;min-height:44px;color:var(--dsw-alias-label-secondary);text-align:left;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:10px;outline:none;justify-content:space-between;align-items:center;gap:12px;padding:6px 10px 6px 18px;transition:background-color .14s,color .14s,border-color .14s;display:flex}.dpe_accountOption_5deusq:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dpe_accountOption_5deusq:focus-visible{border-color:var(--dsw-alias-border-l3)}.dpe_accountOption_5deusq:disabled{cursor:default}.dpe_accountIdentity_5deusq{flex-direction:column;min-width:0;display:flex}.dpe_accountLabel_5deusq,.dpe_accountEmail_5deusq{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.dpe_accountLabel_5deusq{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:400;line-height:18px}.dpe_accountEmail_5deusq{color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:400;line-height:16px}.dpe_accountMeta_5deusq{flex-direction:column;flex:none;align-items:flex-end;gap:1px;display:flex}.dpe_accountState_5deusq{color:var(--dsw-alias-label-secondary);flex:none;font-size:11px;font-weight:400;line-height:16px}.dpe_accountState_5deusq[data-active=true]{color:var(--dsw-alias-state-success-primary);font-weight:500}.dpe_accountQuota_5deusq{color:var(--dsw-alias-state-business-primary);white-space:nowrap;font-variant-numeric:tabular-nums;font-size:11px;font-weight:500;line-height:16px}.dpe_accountRead_5deusq{color:var(--dsw-alias-label-secondary);white-space:nowrap;cursor:pointer;background:0 0;border:none;border-radius:8px;outline:none;flex:none;padding:4px 9px;font-size:11px;line-height:16px;transition:background-color .14s,color .14s}.dpe_accountRead_5deusq:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dpe_accountRead_5deusq:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.dpe_accountNote_5deusq,.dpe_accountError_5deusq{margin:2px 10px 6px;font-size:11px;line-height:16px}.dpe_accountNote_5deusq{color:var(--dsw-alias-label-secondary)}.dpe_accountError_5deusq{color:var(--dsw-alias-state-error-primary)}.dpe_rows_5deusq{flex-direction:column;gap:5px;margin-top:10px;display:flex}.dpe_row_5deusq{--dpe-accent-edge:color-mix(in srgb, var(--dpe-accent) 28%, var(--dsw-alias-border-l1));border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);cursor:pointer;transition:border-color var(--dpe-motion-fast) ease, background-color var(--dpe-motion-fast) ease;border-radius:11px;padding:9px 10px 3px;position:relative}.dpe_row_5deusq:hover:not(.dpe_rowCurrent_5deusq){border-color:var(--dpe-accent-edge);background:color-mix(in srgb, var(--dpe-accent) 3%, var(--dsw-alias-bg-layer-1))}.dpe_rowCurrent_5deusq{border-color:var(--dpe-accent-edge);background:linear-gradient(115deg, color-mix(in srgb, var(--dpe-accent) 7%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 75%);box-shadow:inset 2px 0 var(--dpe-accent), inset 0 1px color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent)}.dpe_rowHead_5deusq{color:var(--dsw-alias-label-primary);justify-content:space-between;align-items:center;gap:8px;font-size:12px;line-height:18px;display:flex}.dpe_rowName_5deusq:before{content:"";background:var(--dpe-accent);vertical-align:1px;border-radius:50%;width:6px;height:6px;margin-inline:1px 8px;display:inline-block}.dpe_rowName_5deusq{color:inherit;font:inherit;text-align:left;cursor:pointer;text-overflow:ellipsis;white-space:nowrap;background:0 0;border:0;border-radius:6px;padding:2px 0;font-weight:600;transition:color .14s;overflow:hidden}.dpe_rowName_5deusq:hover:not(:disabled){color:var(--dsw-alias-label-primary)}.dpe_rowName_5deusq:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}.dpe_track_5deusq{cursor:pointer;touch-action:none;user-select:none;align-items:flex-start;height:47px;display:flex;position:relative}.dpe_rail_5deusq{z-index:0;background:var(--dsw-alias-border-l1);border-radius:999px;height:4px;position:absolute;top:18px;left:10px;right:10px;transform:translateY(-50%)}.dpe_fill_5deusq{z-index:1;background:var(--dpe-accent);transform-origin:0;height:4px;transition:transform .1s var(--dpe-ease);border-radius:999px;position:absolute;top:16px;left:10px;right:10px}.dpe_thumbPosition_5deusq{z-index:4;pointer-events:none;height:0;transition:transform .2s var(--dpe-spring);position:absolute;top:18px;left:10px;right:10px}.dpe_row_5deusq[data-drag-target=true] .dpe_fill_5deusq,.dpe_row_5deusq[data-drag-target=true] .dpe_thumbPosition_5deusq{transition-duration:.12s}.dpe_stop_5deusq{z-index:3;pointer-events:none;width:0;height:0;position:absolute;top:18px}.dpe_stop_5deusq:before{content:"";background:var(--dsw-alias-border-l1);border-radius:50%;width:6px;height:6px;position:absolute;transform:translate(-50%,-50%)}.dpe_stop_5deusq[data-filled=true]:before{background:var(--dpe-accent)}.dpe_stopLabel_5deusq{color:var(--dsw-alias-label-secondary);white-space:nowrap;font-size:10px;font-weight:500;line-height:14px;transition:color .1s ease-out;position:absolute;top:12px;left:50%;transform:translate(-50%)}.dpe_stop_5deusq[data-active=true] .dpe_stopLabel_5deusq{color:var(--dpe-accent,var(--dsw-alias-label-primary));font-weight:700}.dpe_stop_5deusq[data-edge=start] .dpe_stopLabel_5deusq{left:0;transform:none}.dpe_stop_5deusq[data-edge=end] .dpe_stopLabel_5deusq{left:0;transform:translate(-100%)}.dpe_thumb_5deusq{box-sizing:border-box;border:2px solid var(--dsw-alias-bg-layer-1);corner-shape:round;background:var(--dpe-accent);width:14px;height:14px;box-shadow:0 0 0 1px color-mix(in srgb, var(--dpe-accent) 60%, transparent);transition:transform .2s var(--dpe-spring), box-shadow .14s var(--dpe-ease);border-radius:50%;display:block;position:absolute;top:0;left:0;transform:translate(-50%,-50%)}@media (hover:hover){.dpe_track_5deusq:hover:not(:has(.dpe_input_5deusq:disabled)) .dpe_thumb_5deusq{box-shadow:0 0 0 4px color-mix(in srgb, var(--dpe-accent) 18%, transparent);transform:translate(-50%,-50%)scale(1.18)}}.dpe_row_5deusq[data-drag-target=true] .dpe_thumb_5deusq{box-shadow:0 0 0 5px color-mix(in srgb, var(--dpe-accent) 20%, transparent);transform:translate(-50%,-50%)scale(1.3)}.dpe_track_5deusq:has(.dpe_input_5deusq:focus-visible) .dpe_thumb_5deusq{outline:2px solid var(--dpe-accent);outline-offset:3px}.dpe_input_5deusq{z-index:5;opacity:0;pointer-events:none;-webkit-appearance:none;appearance:none;background:0 0;width:100%;height:100%;margin:0;padding:0;position:absolute;inset:0}.dpe_input_5deusq:disabled{cursor:default}.dpe_note_5deusq{color:var(--dsw-alias-label-secondary);margin:8px 0 0;font-size:12px;line-height:18px}.dpe_error_5deusq{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border:1px solid #0000;border-radius:10px;margin:0 0 8px;padding:8px 10px;font-size:12px;line-height:18px}.dpe_foot_5deusq{border-top:1px solid var(--dsw-alias-border-l1);margin-top:10px;padding:9px 2px 0}.dpe_footLabel_5deusq{color:var(--dsw-alias-label-secondary);cursor:pointer;justify-content:space-between;align-items:center;font-size:11px;line-height:18px;list-style:none;display:flex}.dpe_footLabel_5deusq::-webkit-details-marker{display:none}.dpe_foot_5deusq[open] .dpe_footLabel_5deusq svg{transform:rotate(180deg)}.dpe_foot_5deusq .dpe_note_5deusq{margin-top:4px;font-size:11px}.dpe_codexSketchEntry_5deusq{flex:none;align-items:center;display:inline-flex;position:relative}.dpe_codexSketchTrigger_5deusq{width:32px;height:32px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:0;border-radius:50%;justify-content:center;align-items:center;padding:0;display:inline-flex}.dpe_codexSketchTrigger_5deusq:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}.dpe_codexSketchTrigger_5deusq:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}.dpe_codexSketchTrigger_5deusq:disabled{opacity:.4;cursor:default}.dpe_codexSketchEntryError_5deusq{z-index:20;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);width:max-content;max-width:min(280px,80vw);color:var(--dsw-alias-state-error-primary);border-radius:8px;padding:8px 10px;font-size:12px;position:absolute;bottom:calc(100% + 8px);left:0}.dpe_codexImageOutput_5deusq{flex-direction:column;gap:8px;max-width:584px;display:flex}.dpe_codexOriginalImageCard_5deusq{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);max-width:560px;color:var(--dsw-alias-label-primary);border-radius:12px;flex-direction:column;gap:10px;margin-top:8px;padding:12px;display:flex}.dpe_codexOriginalImageHeader_5deusq{justify-content:space-between;align-items:baseline;gap:12px;font-size:12px;display:flex}.dpe_codexOriginalImageHeader_5deusq>span{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}.dpe_codexOriginalImageActions_5deusq{flex-wrap:wrap;gap:8px;display:flex}.dpe_codexOriginalImageButton_5deusq{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);min-height:30px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;border-radius:8px;justify-content:center;align-items:center;padding:5px 10px;font-size:12px;text-decoration:none;display:inline-flex}.dpe_codexOriginalImageButton_5deusq:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.dpe_codexOriginalImageButton_5deusq:focus-visible{outline:2px solid var(--dsw-alias-border-l3);outline-offset:2px}.dpe_codexOriginalImageButton_5deusq:disabled{opacity:.6;cursor:default}.dpe_codexOriginalImagePreview_5deusq{object-fit:contain;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;max-width:100%;max-height:min(70vh,720px);display:block}.dpe_codexOriginalOutputPreview_5deusq{object-fit:contain;border-radius:8px;max-width:min(100%,420px);max-height:min(42vh,360px);display:block}.dpe_codexThumbnail_5deusq{cursor:zoom-in;background:0 0;border:0;border-radius:8px;align-self:flex-start;max-width:100%;padding:0;display:block}.dpe_codexThumbnail_5deusq:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}.dpe_codexAnnotationCanvas_5deusq{cursor:crosshair;background:0 0;border:0;border-radius:8px;width:fit-content;max-width:min(100%,420px);max-height:min(42vh,360px);padding:0;display:inline-block;position:relative;overflow:hidden}.dpe_codexAnnotationCanvas_5deusq:focus-visible{outline:2px solid var(--dsw-alias-border-l3);outline-offset:2px}.dpe_codexAnnotationCanvas_5deusq>img{border-radius:8px;width:auto;max-width:100%;height:auto;max-height:min(42vh,360px);display:block}.dpe_codexAnnotationMarker_5deusq{color:#fff;pointer-events:none;background:#e11d48;border:2px solid #fff;border-radius:999px;place-items:center;min-width:28px;height:28px;padding:0 5px;font-size:12px;font-weight:700;line-height:1;display:grid;position:absolute;transform:translate(-50%,-50%);box-shadow:0 0 0 1px #111827}.dpe_codexAnnotationHint_5deusq{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px}.dpe_codexAnnotationNotes_5deusq{flex-direction:column;gap:8px;margin:0;padding-left:22px;display:flex}.dpe_codexAnnotationNotes_5deusq label{flex-direction:column;gap:4px;font-size:12px;display:flex}.dpe_codexAnnotationNotes_5deusq textarea{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);width:100%;min-height:42px;color:var(--dsw-alias-label-primary);font:inherit;resize:vertical;border-radius:8px;padding:7px 9px}.dpe_codexAnnotationNotes_5deusq textarea:focus-visible{outline:2px solid var(--dsw-alias-border-l3);outline-offset:1px}.dpe_codexAnnotationSuccess_5deusq{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;margin:0;padding:8px 10px;font-size:12px}@media (prefers-reduced-motion:reduce){.dpe_menu_5deusq,.dpe_quotaTooltip_5deusq,.dpe_row_5deusq{animation:none}.dpe_quotaTrigger_5deusq,.dpe_thumbPosition_5deusq,.dpe_trigger_5deusq,.dpe_trigger_5deusq .dpe_dot_5deusq,.dpe_chevron_5deusq,.dpe_providerOption_5deusq,.dpe_accountOption_5deusq,.dpe_reload_5deusq,.dpe_accountRead_5deusq,.dpe_row_5deusq,.dpe_rail_5deusq,.dpe_fill_5deusq,.dpe_stop_5deusq,.dpe_stopLabel_5deusq,.dpe_thumb_5deusq{transition:none}.dpe_trigger_5deusq:active:not(:disabled){transform:none}.dpe_row_5deusq[data-drag-target=true] .dpe_fill_5deusq,.dpe_row_5deusq[data-drag-target=true] .dpe_thumbPosition_5deusq{transition:none}.dpe_track_5deusq:hover:not(:has(.dpe_input_5deusq:disabled)) .dpe_thumb_5deusq,.dpe_row_5deusq[data-drag-target=true] .dpe_thumb_5deusq{transform:translate(-50%,-50%)}}';
var ProviderPanel_default = { "accountCaption": "dpe_accountCaption_5deusq", "accountEmail": "dpe_accountEmail_5deusq", "accountError": "dpe_accountError_5deusq", "accountIdentity": "dpe_accountIdentity_5deusq", "accountLabel": "dpe_accountLabel_5deusq", "accountMeta": "dpe_accountMeta_5deusq", "accountNote": "dpe_accountNote_5deusq", "accountOption": "dpe_accountOption_5deusq", "accountQuota": "dpe_accountQuota_5deusq", "accountRead": "dpe_accountRead_5deusq", "accountRow": "dpe_accountRow_5deusq", "accountState": "dpe_accountState_5deusq", "chevron": "dpe_chevron_5deusq", "codexAnnotationCanvas": "dpe_codexAnnotationCanvas_5deusq", "codexAnnotationHint": "dpe_codexAnnotationHint_5deusq", "codexAnnotationMarker": "dpe_codexAnnotationMarker_5deusq", "codexAnnotationNotes": "dpe_codexAnnotationNotes_5deusq", "codexAnnotationSuccess": "dpe_codexAnnotationSuccess_5deusq", "codexImageOutput": "dpe_codexImageOutput_5deusq", "codexOriginalImageActions": "dpe_codexOriginalImageActions_5deusq", "codexOriginalImageButton": "dpe_codexOriginalImageButton_5deusq", "codexOriginalImageCard": "dpe_codexOriginalImageCard_5deusq", "codexOriginalImageHeader": "dpe_codexOriginalImageHeader_5deusq", "codexOriginalImagePreview": "dpe_codexOriginalImagePreview_5deusq", "codexOriginalOutputPreview": "dpe_codexOriginalOutputPreview_5deusq", "codexSketchEntry": "dpe_codexSketchEntry_5deusq", "codexSketchEntryError": "dpe_codexSketchEntryError_5deusq", "codexSketchTrigger": "dpe_codexSketchTrigger_5deusq", "codexThumbnail": "dpe_codexThumbnail_5deusq", "dot": "dpe_dot_5deusq", "dpe-menu-in": "dpe_dpe-menu-in_5deusq", "error": "dpe_error_5deusq", "fill": "dpe_fill_5deusq", "foot": "dpe_foot_5deusq", "footLabel": "dpe_footLabel_5deusq", "head": "dpe_head_5deusq", "headTitle": "dpe_headTitle_5deusq", "heading": "dpe_heading_5deusq", "input": "dpe_input_5deusq", "menu": "dpe_menu_5deusq", "modelTrigger": "dpe_modelTrigger_5deusq", "note": "dpe_note_5deusq", "providerCount": "dpe_providerCount_5deusq", "providerCurrent": "dpe_providerCurrent_5deusq", "providerFamily": "dpe_providerFamily_5deusq", "providerFamilyHead": "dpe_providerFamilyHead_5deusq", "providerLabel": "dpe_providerLabel_5deusq", "providerList": "dpe_providerList_5deusq", "providerMenu": "dpe_providerMenu_5deusq", "providerOption": "dpe_providerOption_5deusq", "providerTrigger": "dpe_providerTrigger_5deusq", "quotaFadeIn": "dpe_quotaFadeIn_5deusq", "quotaTooltip": "dpe_quotaTooltip_5deusq", "quotaTooltipExtraGroup": "dpe_quotaTooltipExtraGroup_5deusq", "quotaTooltipExtraValue": "dpe_quotaTooltipExtraValue_5deusq", "quotaTooltipName": "dpe_quotaTooltipName_5deusq", "quotaTooltipReset": "dpe_quotaTooltipReset_5deusq", "quotaTooltipRow": "dpe_quotaTooltipRow_5deusq", "quotaTooltipValue": "dpe_quotaTooltipValue_5deusq", "quotaTrigger": "dpe_quotaTrigger_5deusq", "quotaWrapper": "dpe_quotaWrapper_5deusq", "rail": "dpe_rail_5deusq", "reload": "dpe_reload_5deusq", "root": "dpe_root_5deusq", "row": "dpe_row_5deusq", "rowCurrent": "dpe_rowCurrent_5deusq", "rowHead": "dpe_rowHead_5deusq", "rowName": "dpe_rowName_5deusq", "rows": "dpe_rows_5deusq", "stop": "dpe_stop_5deusq", "stopLabel": "dpe_stopLabel_5deusq", "thumb": "dpe_thumb_5deusq", "thumbPosition": "dpe_thumbPosition_5deusq", "track": "dpe_track_5deusq", "trigger": "dpe_trigger_5deusq", "triggerEffort": "dpe_triggerEffort_5deusq", "triggerLabel": "dpe_triggerLabel_5deusq" };

// src/client/ProviderPanel.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function ChevronDown({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { className, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3.5 5.25 3.5 3.5 3.5-3.5", stroke: "currentColor", strokeWidth: "1.25", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
var EFFORT_STORAGE_KEY = "dsh-provider-extension:model-efforts";
function loadEffortMemory() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(EFFORT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    }
  } catch {
  }
  return {};
}
function saveEffortMemory(memory) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(EFFORT_STORAGE_KEY, JSON.stringify(memory));
    }
  } catch {
  }
}
function sliderIndexFromPoint(clientX, rect, count, previous) {
  if (count <= 0) return -1;
  if (count === 1) return 0;
  const usable = Math.max(1, rect.width - 20);
  const ratio = Math.min(1, Math.max(0, (clientX - (rect.left + 10)) / usable));
  const position = ratio * (count - 1);
  const margin = Math.min(0.12, 5 * (count - 1) / usable);
  if (previous !== void 0 && previous >= 0 && previous < count && Math.abs(position - previous) <= 0.5 + margin) return previous;
  return Math.round(position);
}
function formatRemaining(isoTime, pct) {
  if (!isoTime) {
    if (pct === 100) return "满额可用";
    return "计算中…";
  }
  try {
    const diffMs = new Date(isoTime).getTime() - Date.now();
    if (diffMs <= 0) return "即将重置";
    const totalMinutes = Math.floor(diffMs / 6e4);
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor(totalMinutes % (24 * 60) / 60);
    const mins = totalMinutes % 60;
    if (days > 0) return `${days}天${hours > 0 ? ` ${hours}小时` : ""}后重置`;
    if (hours > 0) return `${hours}小时${mins > 0 ? ` ${mins}分` : ""}后重置`;
    return `${Math.max(1, mins)}分钟后重置`;
  } catch {
    return "";
  }
}
function ProviderPanel({
  locked,
  available,
  useDirectory,
  useAccounts,
  useAntigravity,
  loadDirectory,
  loadAccounts,
  selectAccount,
  readQuota,
  select,
  loadAntigravity,
  selectAntigravityAccount,
  readAntigravityQuota,
  useClaude,
  useOpencode,
  readOpencodeUsage,
  t
}) {
  const directory = useDirectory((snapshot) => snapshot);
  const accounts = useAccounts((snapshot) => snapshot);
  const fallbackAgState = { status: "idle", accounts: [], usage: {} };
  const antigravity = useAntigravity ? useAntigravity((snapshot) => snapshot) : fallbackAgState;
  const opencode = useOpencode ? useOpencode((snapshot) => snapshot) : void 0;
  const claudeStatus = useClaude ? useClaude((snapshot) => snapshot.status) : "idle";
  const [open, setOpen] = (0, import_react.useState)(null);
  const [providerDraft, setProviderDraft] = (0, import_react.useState)();
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [optimistic, setOptimistic] = (0, import_react.useState)(null);
  const queuedSelection = (0, import_react.useRef)(null);
  const confirmedSelection = (0, import_react.useRef)(directory.current);
  const current = optimistic ?? directory.current;
  const [loading, setLoading] = (0, import_react.useState)(false);
  const [accountError, setAccountError] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(null);
  const [dragging, setDragging] = (0, import_react.useState)(null);
  const [effortMemory, setEffortMemory] = (0, import_react.useState)(() => loadEffortMemory());
  const [disabledModels, setDisabledModels] = (0, import_react.useState)(() => loadDisabledModels());
  (0, import_react.useEffect)(() => {
    const handleVisibilityChange = () => {
      setDisabledModels(loadDisabledModels());
    };
    window.addEventListener(MODELS_VISIBILITY_EVENT, handleVisibilityChange);
    return () => {
      window.removeEventListener(MODELS_VISIBILITY_EVENT, handleVisibilityChange);
    };
  }, []);
  const dragRef = (0, import_react.useRef)(null);
  const root = (0, import_react.useRef)(null);
  const providerTrigger = (0, import_react.useRef)(null);
  const modelTrigger = (0, import_react.useRef)(null);
  const generation = (0, import_react.useRef)(0);
  const mounted = (0, import_react.useRef)(false);
  const selecting = (0, import_react.useRef)(false);
  const lastDirectoryLoad = (0, import_react.useRef)(0);
  const setDrag = (next) => {
    dragRef.current = next;
    setDragging(next);
  };
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    generation.current++;
    selecting.current = false;
    queuedSelection.current = null;
    confirmedSelection.current = directory.current;
    setOptimistic(null);
    lastDirectoryLoad.current = 0;
    setOpen(null);
    setProviderDraft(void 0);
    setBusy(false);
    setLoading(false);
    setAccountError(null);
    setError(null);
    setDrag(null);
    return () => {
      mounted.current = false;
      generation.current++;
    };
  }, [useDirectory, useAccounts, loadDirectory, loadAccounts, selectAccount, readQuota, select]);
  (0, import_react.useEffect)(() => {
    if (directory.current?.provider !== void 0) setProviderDraft(directory.current.provider);
  }, [directory.current?.provider]);
  (0, import_react.useEffect)(() => {
    const cur = directory.current;
    const effort = cur?.reasoningEffort;
    if (cur?.provider && cur.model && effort !== void 0) {
      const key = `${cur.provider}/${cur.model}`;
      setEffortMemory((prev) => {
        if (prev[key] === effort) return prev;
        const next = { ...prev, [key]: effort };
        saveEffortMemory(next);
        return next;
      });
    }
  }, [directory.current?.provider, directory.current?.model, directory.current?.reasoningEffort]);
  (0, import_react.useEffect)(() => {
    if (!busy && optimistic !== null && sameSelection(optimistic, directory.current)) setOptimistic(null);
    if (!busy && optimistic === null) confirmedSelection.current = directory.current;
  }, [busy, optimistic, directory.current]);
  const authoritativeGroup = activeGroup({ ...directory, current });
  const signedInGroups = directory.groups.filter((candidate) => candidate.id !== "anthropic-claude-cli" || claudeStatus === "ready");
  const providerGroups = signedInGroups.some((candidate) => isOpencodeProvider(candidate.id)) ? signedInGroups : [
    ...signedInGroups,
    { id: "opencode-go", name: t("providerOpenCode"), models: [] }
  ];
  const group = providerGroups.find((candidate) => candidate.id === providerDraft) ?? authoritativeGroup;
  const activeAgAccount = antigravity.accounts.find((account) => account.active) ?? antigravity.accounts[0];
  const activeCodexAccount = accounts.accounts.find((account) => account.active);
  const disabledForCurrent = (0, import_react.useMemo)(
    () => group?.id === "deepseek-official" || group?.id === "deepseek-account" ? /* @__PURE__ */ new Set() : isAntigravityProvider(group?.id) ? getDisabledModelsForAccount(activeAgAccount?.id, activeAgAccount?.email) : isCodexProvider(group?.id) ? getDisabledModelsForAccount(activeCodexAccount?.id, activeCodexAccount?.email) : disabledModels,
    [group?.id, activeAgAccount?.id, activeAgAccount?.email, activeCodexAccount?.id, activeCodexAccount?.email, disabledModels]
  );
  const allModels = group?.models ?? [];
  const codexEnabled = (0, import_react.useMemo)(
    () => isCodexProvider(group?.id) ? codexEnabledModels(activeCodexAccount?.id, activeCodexAccount?.email) : void 0,
    [group?.id, activeCodexAccount?.id, activeCodexAccount?.email, disabledModels]
  );
  (0, import_react.useEffect)(() => {
    lastDirectoryLoad.current = 0;
  }, [activeAgAccount?.id, activeCodexAccount?.id]);
  const claudeEnabled = (0, import_react.useMemo)(() => group?.id === "anthropic-claude-cli" ? claudeEnabledModels() : void 0, [group?.id, disabledModels]);
  const models = allModels.filter((model) => claudeEnabled !== void 0 ? claudeEnabled.has(model.id) : codexEnabled !== void 0 ? codexEnabled.has(model.id) : !disabledForCurrent.has(model.id));
  const currentModel = group === void 0 || group.id !== current?.provider ? void 0 : models.find((model) => isCurrentModel(current, group.id, model));
  const efforts = currentModel?.reasoning?.efforts ?? [];
  const currentEffort = currentModel === void 0 ? void 0 : current?.reasoningEffort;
  const currentEffortName = efforts.find((effort) => effort.id === currentEffort)?.name;
  const previewModel = dragging !== null && group !== void 0 && dragging.provider === group.id ? dragging.model : currentModel;
  const pending = locked || busy || accounts.switchingId !== void 0 || directory.status === "selecting";
  const modelLocked = locked || accounts.switchingId !== void 0 || !available;
  const fetching = loading || directory.status === "loading" && models.length === 0;
  (0, import_react.useEffect)(() => {
    if (open === null) return;
    const close = (event) => {
      if (!root.current?.contains(event.target)) setOpen(null);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      const focus = open === "provider" ? providerTrigger.current : modelTrigger.current;
      setOpen(null);
      focus?.focus();
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const reload = (force = true) => {
    if (selecting.current || pending || fetching) return;
    const request = generation.current;
    setLoading(force || models.length === 0);
    setError(null);
    void loadDirectory(force).then(() => {
      if (mounted.current && request === generation.current) lastDirectoryLoad.current = Date.now();
    }).catch((cause) => {
      if (mounted.current && request === generation.current && !selecting.current) {
        setError({ kind: "loadFailed", message: cause instanceof Error ? cause.message : String(cause) });
      }
    }).finally(() => {
      if (mounted.current && request === generation.current) setLoading(false);
    });
  };
  const toggle = (pane) => {
    if (modelLocked || pane === "provider" && pending) return;
    const next = open === pane ? null : pane;
    setOpen(next);
    if (next !== null && (lastDirectoryLoad.current === 0 || Date.now() - lastDirectoryLoad.current >= 3e4)) reload(false);
    if (next !== null) {
      if ((next === "provider" || isCodexProvider(group?.id)) && directory.groups.some((candidate) => isCodexProvider(candidate.id))) {
        void loadAccounts();
      }
      if ((next === "provider" || isAntigravityProvider(group?.id)) && directory.groups.some((candidate) => isAntigravityProvider(candidate.id))) {
        void loadAntigravity?.();
      }
    }
  };
  const submit = (model, effortId) => {
    if (group === void 0 || model === void 0 || modelLocked) return;
    const next = selectionForRow(model, group.id, effortId);
    if (sameSelection(next, current)) return;
    queuedSelection.current = next;
    setOptimistic(next);
    setDrag(null);
    setError(null);
    if (selecting.current) return;
    selecting.current = true;
    setBusy(true);
    const request = generation.current;
    void (async () => {
      try {
        while (queuedSelection.current !== null && mounted.current && request === generation.current) {
          const selection = queuedSelection.current;
          queuedSelection.current = null;
          try {
            await select(selection);
            if (!mounted.current || request !== generation.current) return;
            confirmedSelection.current = selection;
            if (selection.reasoningEffort !== void 0) {
              const key = selection.provider + "/" + selection.model;
              setEffortMemory((prev) => {
                const nextMemory = { ...prev, [key]: selection.reasoningEffort };
                saveEffortMemory(nextMemory);
                return nextMemory;
              });
            }
          } catch (cause) {
            if (!mounted.current || request !== generation.current) return;
            if (queuedSelection.current === null) {
              setOptimistic(confirmedSelection.current ?? null);
              setError({ kind: "selectFailed", message: cause instanceof Error ? cause.message : String(cause) });
            }
          }
        }
      } finally {
        if (mounted.current && request === generation.current) {
          selecting.current = false;
          setBusy(false);
        }
      }
    })();
  };
  const commitDrag = (drag) => {
    if (drag === null || group === void 0 || drag.provider !== group.id || modelLocked) return false;
    const ladder = drag.model.reasoning?.efforts ?? [];
    const effortId = drag.index < 0 ? void 0 : ladder[drag.index]?.id;
    if (current?.provider === drag.provider && current.model === drag.model.id && current.reasoningEffort === effortId) return false;
    submit(drag.model, effortId);
    return true;
  };
  const dragAtPointer = (event, fallback, previous) => {
    const locate = document.elementFromPoint;
    const element = typeof locate === "function" ? locate.call(document, event.clientX, event.clientY) : null;
    const originTrack = event.currentTarget;
    const row = element?.closest("[data-provider-panel-model]");
    const candidateTrack = row?.querySelector("[data-provider-panel-track]") ?? null;
    const band = candidateTrack?.getBoundingClientRect() ?? row?.getBoundingClientRect();
    const insideBand = band !== void 0 && event.clientY >= band.top - 16 && event.clientY <= band.bottom + 16;
    const candidate = row !== null && row !== void 0 && insideBand ? models.find((entry) => entry.id === row.dataset.providerPanelModel) : void 0;
    const target = candidate ?? fallback;
    let track = candidate === void 0 ? null : candidateTrack;
    if (track === null) {
      const fallbackRow = Array.from(root.current?.querySelectorAll("[data-provider-panel-model]") ?? []).find((entry) => entry.dataset.providerPanelModel === target.id);
      track = fallbackRow?.querySelector("[data-provider-panel-track]") ?? originTrack;
    }
    const count = target.reasoning?.efforts.length ?? 0;
    const previousIndex = previous?.model.id === target.id && previous.provider === group.id ? previous.index : void 0;
    return {
      model: target,
      provider: group.id,
      index: sliderIndexFromPoint(event.clientX, track === candidateTrack && band !== void 0 ? band : track.getBoundingClientRect(), count, previousIndex),
      source: "pointer",
      pointerId: event.pointerId
    };
  };
  const startPointerDrag = (event, model) => {
    if (modelLocked || event.button !== void 0 && event.button !== 0) return;
    event.preventDefault();
    if (typeof event.currentTarget.setPointerCapture === "function") {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.querySelector("input")?.focus();
    setDrag(dragAtPointer(event, model));
  };
  const movePointerDrag = (event) => {
    const drag = dragRef.current;
    if (modelLocked || drag?.source !== "pointer" || drag.pointerId !== void 0 && event.pointerId !== void 0 && drag.pointerId !== event.pointerId) return;
    const next = dragAtPointer(event, drag.model, drag);
    if (next.model.id !== drag.model.id || next.index !== drag.index) setDrag(next);
  };
  const finishPointerDrag = (event, shouldCommit) => {
    const drag = dragRef.current;
    if (drag?.source !== "pointer" || drag.pointerId !== void 0 && event.pointerId !== void 0 && drag.pointerId !== event.pointerId) return;
    if (typeof event.currentTarget.hasPointerCapture === "function" && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!shouldCommit || !commitDrag(drag)) setDrag(null);
  };
  const finishKeyboardDrag = () => {
    const drag = dragRef.current;
    if (modelLocked || drag?.source !== "keyboard") return;
    if (!commitDrag(drag)) setDrag(null);
  };
  const renderRow = (model, index) => {
    const ladder = model.reasoning?.efforts ?? [];
    const count = ladder.length;
    const provider = group.id;
    const isCurrent = isCurrentModel(current, provider, model);
    const isDragTarget = dragging !== null && dragging.model.id === model.id && dragging.provider === provider;
    const isRowActive = dragging !== null ? isDragTarget : isCurrent;
    const key = `${provider}/${model.id}`;
    const remembered = effortMemory[key] ?? effortMemory[model.id];
    const effectiveEffortId = isCurrent ? currentEffort ?? resolveModelEffort(model, remembered) : resolveModelEffort(model, remembered);
    const resting = effortIndex(model, effectiveEffortId);
    const position = isDragTarget ? dragging.index : resting;
    const ratio = count > 1 && position >= 0 ? position / (count - 1) : 0;
    const effortName = ladder[position]?.name ?? (effectiveEffortId === void 0 ? t("defaultEffort") : t("unknownEffort", { effort: effectiveEffortId }));
    const accent = accentFor(model.id, index);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "div",
      {
        className: isRowActive ? `${ProviderPanel_default.row} ${ProviderPanel_default.rowCurrent}` : ProviderPanel_default.row,
        "data-model-accent": model.id,
        "data-current": isRowActive,
        "data-drag-target": isDragTarget,
        "data-provider-panel-model": model.id,
        style: {
          "--dpe-accent": accent
        },
        onClick: (event) => {
          if (event.target.closest("[data-provider-panel-track]")) return;
          submit(model, effectiveEffortId);
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: ProviderPanel_default.rowHead, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: ProviderPanel_default.rowName,
              "aria-label": t("selectModel", { model: model.name }),
              "aria-pressed": isRowActive,
              disabled: modelLocked,
              onClick: (event) => {
                event.stopPropagation();
                submit(model, effectiveEffortId);
              },
              children: model.name
            }
          ) }),
          count === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              className: ProviderPanel_default.track,
              "data-provider-panel-track": true,
              onPointerDown: (event) => {
                startPointerDrag(event, model);
              },
              onPointerMove: movePointerDrag,
              onPointerUp: (event) => {
                finishPointerDrag(event, true);
              },
              onPointerCancel: (event) => {
                finishPointerDrag(event, false);
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.rail, "aria-hidden": "true" }),
                ladder.map((effort, stop) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "span",
                  {
                    className: ProviderPanel_default.stop,
                    "aria-hidden": "true",
                    "data-active": isRowActive && stop === position,
                    "data-filled": isRowActive && stop <= position,
                    "data-edge": stop === 0 ? "start" : stop === count - 1 ? "end" : "middle",
                    style: { left: `calc(10px + (100% - 20px) * ${count > 1 ? stop / (count - 1) : 0})` },
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.stopLabel, children: effort.name })
                  },
                  effort.id
                )),
                !isRowActive || position < 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.fill, "aria-hidden": "true", style: { transform: `scaleX(${ratio})` } }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.thumbPosition, "aria-hidden": "true", style: { transform: `translateX(${ratio * 100}%)` }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.thumb }) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: ProviderPanel_default.input,
                    type: "range",
                    min: resting < 0 ? -1 : 0,
                    max: count - 1,
                    step: 1,
                    value: position,
                    disabled: modelLocked,
                    "aria-label": t("adjustEffort", { model: model.name }),
                    "aria-valuetext": effortName,
                    onChange: (event) => {
                      if (modelLocked || dragRef.current?.source === "pointer") return;
                      setDrag({ model, provider, index: Number(event.target.value), source: "keyboard" });
                    },
                    onKeyUp: (event) => {
                      if (["ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "End", "Home", "PageDown", "PageUp"].includes(event.key)) {
                        finishKeyboardDrag();
                      }
                    },
                    onBlur: finishKeyboardDrag
                  }
                )
              ]
            }
          )
        ]
      },
      `${provider}/${model.id}`
    );
  };
  const chooseAccount = (provider, id, active) => {
    if (pending) return;
    setProviderDraft(provider);
    setAccountError(null);
    if (active) {
      setOpen(null);
      queueMicrotask(() => {
        providerTrigger.current?.focus();
      });
      return;
    }
    void selectAccount(id).then(() => {
      if (!mounted.current) return;
      setOpen(null);
      queueMicrotask(() => {
        providerTrigger.current?.focus();
      });
    }).catch((cause) => {
      if (!mounted.current) return;
      setAccountError(cause instanceof Error ? cause.message : String(cause));
    });
  };
  const requestQuota = (id) => {
    if (pending) return;
    setAccountError(null);
    void readQuota(id).catch((cause) => {
      if (!mounted.current) return;
      setAccountError(cause instanceof Error ? cause.message : String(cause));
    });
  };
  if (!available) return null;
  const activeAccount = accounts.accounts.find((account) => account.active);
  const cleanGroupName = (id, name) => {
    if (id === "deepseek-official") return t("providerDeepseekApi");
    if (id === "deepseek-account") return t("providerDeepseekAccount");
    if (isCodexProvider(id)) return t("providerCodex");
    if (isAntigravityProvider(id)) return t("providerAntigravity");
    if (isOpencodeProvider(id)) return t("providerOpenCode");
    return name ?? t("providerTrigger");
  };
  const baseProviderLabel = cleanGroupName(group?.id, group?.name ?? directory.current?.provider);
  const providerLabel = isCodexProvider(group?.id) && activeAccount !== void 0 ? `${baseProviderLabel} · ${activeAccount.label}` : isAntigravityProvider(group?.id) && activeAgAccount !== void 0 ? `${baseProviderLabel} · ${activeAgAccount.label}` : baseProviderLabel;
  const modelLabel = currentModel?.name ?? (group?.id === current?.provider ? current?.model ?? t("trigger") : t("trigger"));
  const isAg = isAntigravityProvider(group?.id);
  const isCodex = isCodexProvider(group?.id);
  const agUsage = antigravity?.usage ?? {};
  const quotaData = activeAgAccount ? agUsage[activeAgAccount.id] ?? agUsage["default"] : void 0;
  const primaryGroup = quotaData?.groups?.find((g) => g.group === "gemini") ?? quotaData?.groups?.[0];
  const fiveHourWin = primaryGroup?.windows?.find((w) => w.window === "5h");
  const weeklyWin = primaryGroup?.windows?.find((w) => w.window === "weekly");
  (0, import_react.useEffect)(() => {
    if (isAntigravityProvider(group?.id)) {
      void loadAntigravity?.().catch(() => {
      });
      if (activeAgAccount) {
        void readAntigravityQuota?.(activeAgAccount.id).catch(() => {
        });
      }
    }
  }, [group?.id, activeAgAccount?.id, loadAntigravity, readAntigravityQuota]);
  (0, import_react.useEffect)(() => {
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (isAntigravityProvider(group?.id) && activeAgAccount) {
        void readAntigravityQuota?.(activeAgAccount.id).catch(() => {
        });
      } else if (isCodexProvider(group?.id) && activeAccount) {
        void readQuota?.(activeAccount.id).catch(() => {
        });
      } else if (isOpencodeProvider(group?.id)) {
        void readOpencodeUsage?.().catch(() => {
        });
      }
    }, 6e4);
    return () => clearInterval(timer);
  }, [group?.id, activeAgAccount?.id, activeAccount?.id, readAntigravityQuota, readQuota, readOpencodeUsage]);
  const fiveHourPct = fiveHourWin !== void 0 ? Math.round(fiveHourWin.remainingFraction * 100) : void 0;
  const weeklyPct = weeklyWin !== void 0 ? Math.round(weeklyWin.remainingFraction * 100) : void 0;
  const fiveHourReset = formatRemaining(fiveHourWin?.resetTime, fiveHourPct);
  const weeklyReset = formatRemaining(weeklyWin?.resetTime, weeklyPct);
  const codexUsage = activeAccount ? accounts.usage[activeAccount.id] : void 0;
  const codexUsageVal = codexUsage?.status === "ready" ? codexUsage.value : void 0;
  const codex5h = codexUsageVal?.shortPercent;
  const codexWeekly = codexUsageVal?.weeklyPercent;
  const codex5hReset = codexUsageVal?.shortResetsAt ? formatRemaining(new Date(codexUsageVal.shortResetsAt * 1e3).toISOString(), codex5h) : void 0;
  const codexWeeklyReset = codexUsageVal?.weeklyResetsAt ? formatRemaining(new Date(codexUsageVal.weeklyResetsAt * 1e3).toISOString(), codexWeekly) : void 0;
  const codexExtras = codexUsageVal?.additionalRateLimits ?? [];
  const codexCredits = codexUsageVal?.credits;
  const codexHasCredits = codexCredits !== void 0 && (codexCredits.unlimited || codexCredits.balance !== void 0);
  const codexHasQuotaDisplay = codex5h !== void 0 || codexWeekly !== void 0 || codexExtras.length > 0 || codexHasCredits || codexUsageVal?.individualLimit !== void 0 || codexUsageVal?.spendControlReached === true || codexUsageVal?.resetCredits !== void 0;
  const codexWindowName = (seconds) => seconds === 18e3 ? t("codexQuotaWindow5h") : seconds === 604800 ? t("codexQuotaWindowWeek") : seconds >= 3600 && seconds % 3600 === 0 ? t("codexQuotaWindowHours", { hours: seconds / 3600 }) : t("codexQuotaWindowSeconds", { seconds });
  const codexPlanType = (activeAccount?.planType ?? "").toUpperCase();
  const isCodexPro = codexPlanType === "PRO" || codexPlanType.includes("PRO");
  const codexPillText = isCodexPro && codexWeekly !== void 0 ? t("weeklyQuota", { value: codexWeekly }) : !isCodexPro && codex5h !== void 0 ? t("fiveHourQuota", { value: codex5h }) : codexWeekly !== void 0 ? t("weeklyQuota", { value: codexWeekly }) : codex5h !== void 0 ? t("fiveHourQuota", { value: codex5h }) : codexHasCredits ? codexCredits?.unlimited ? t("codexCreditsUnlimited") : t("codexCreditsBadge", { balance: codexCredits?.balance }) : codexUsageVal?.individualLimit ? t("codexLimitBadge", { remaining: Math.round(codexUsageVal.individualLimit.remainingPercent) }) : codexExtras[0]?.name ?? t("codexQuotaBadge");
  const isOpencode = isOpencodeProvider(group?.id);
  const quotaBadge = isAg ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaWrapper, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        className: ProviderPanel_default.quotaTrigger,
        onClick: () => {
          if (activeAgAccount) void readAntigravityQuota?.(activeAgAccount.id).catch(() => {
          });
        },
        children: fiveHourPct !== void 0 ? t("fiveHourQuota", { value: fiveHourPct }) : "5h 100%"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltip, role: "tooltip", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: "5小时额度:" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipValue, children: fiveHourPct !== void 0 ? `${fiveHourPct}%` : "100%" }),
          fiveHourReset ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipReset, children: [
            "(",
            fiveHourReset,
            ")"
          ] }) : null
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: "周额度:" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipValue, children: weeklyPct !== void 0 ? `${weeklyPct}%` : "100%" }),
          weeklyReset ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipReset, children: [
            "(",
            weeklyReset,
            ")"
          ] }) : null
        ] })
      ] })
    ] })
  ] }) : isCodex && codexHasQuotaDisplay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaWrapper, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: ProviderPanel_default.quotaTrigger, onClick: () => {
      if (activeAccount) void readQuota?.(activeAccount.id).catch(() => {
      });
    }, children: codexPillText }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltip, role: "tooltip", children: [
      !isCodexPro && codex5h !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: t("codexQuotaWindow5h") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipValue, children: [
            codex5h,
            "%"
          ] }),
          codex5hReset && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipReset, children: [
            "(",
            codex5hReset,
            ")"
          ] })
        ] })
      ] }),
      codexWeekly !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: t("codexQuotaWindowWeek") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipValue, children: [
            codexWeekly,
            "%"
          ] }),
          codexWeeklyReset && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipReset, children: [
            "(",
            codexWeeklyReset,
            ")"
          ] })
        ] })
      ] }),
      codexExtras.map((limit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipExtraGroup, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: limit.name ?? limit.id }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: limit.windows.map((window2, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipExtraValue, children: [
          codexWindowName(window2.windowSeconds),
          " ",
          Math.round(window2.remainingPercent),
          "%",
          window2.resetsAt ? ` · ${formatRemaining(new Date(window2.resetsAt * 1e3).toISOString(), window2.remainingPercent)}` : ""
        ] }, `${window2.windowSeconds}/${index}`)) })
      ] }, limit.id)),
      codexHasCredits && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipName, children: [
          t("codexCreditsLabel"),
          " · ",
          t("codexCreditsNotMoney")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: ProviderPanel_default.quotaTooltipValue, children: codexCredits?.unlimited ? t("codexCreditsUnlimited") : codexCredits?.balance })
      ] }),
      codexUsageVal?.individualLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: t("codexIndividualLimit") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: ProviderPanel_default.quotaTooltipValue, children: t("codexIndividualLimitValue", { used: codexUsageVal.individualLimit.used, limit: codexUsageVal.individualLimit.limit, remaining: Math.round(codexUsageVal.individualLimit.remainingPercent) }) })
      ] }),
      codexUsageVal?.spendControlReached === true && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: ProviderPanel_default.quotaTooltipRow, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t("codexSpendLimitReached") }) }),
      codexUsageVal?.resetCredits !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: t("codexResetCreditsCount") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: ProviderPanel_default.quotaTooltipValue, children: codexUsageVal.resetCredits })
      ] })
    ] })
  ] }) : isOpencode && (opencode?.usage?.weekly || opencode?.usage?.rolling) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaWrapper, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        className: ProviderPanel_default.quotaTrigger,
        onClick: () => {
          void readOpencodeUsage?.().catch(() => {
          });
        },
        children: opencode.usage.weekly ? t("weeklyQuota", { value: opencode.usage.weekly.percent }) : `${opencode.usage.rolling?.percent ?? 100}%`
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltip, role: "tooltip", children: [
      opencode.usage.rolling && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: "5小时额度:" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipValue, children: [
            opencode.usage.rolling.percent,
            "%"
          ] }),
          opencode.usage.rolling.resetsAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipReset, children: [
            "(",
            formatRemaining(opencode.usage.rolling.resetsAt, opencode.usage.rolling.percent),
            ")"
          ] }) : null
        ] })
      ] }),
      opencode.usage.weekly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.quotaTooltipRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.quotaTooltipName, children: "周额度:" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipValue, children: [
            opencode.usage.weekly.percent,
            "%"
          ] }),
          opencode.usage.weekly.resetsAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.quotaTooltipReset, children: [
            "(",
            formatRemaining(opencode.usage.weekly.resetsAt, opencode.usage.weekly.percent),
            ")"
          ] }) : null
        ] })
      ] })
    ] })
  ] }) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "div",
    {
      className: ProviderPanel_default.root,
      "data-testid": "dsh-provider-extension",
      onKeyDown: (event) => {
        if (event.key !== "Escape" || open === null) return;
        event.preventDefault();
        const focus = open === "provider" ? providerTrigger.current : modelTrigger.current;
        setOpen(null);
        focus?.focus();
      },
      ref: root,
      children: [
        quotaBadge,
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            ref: providerTrigger,
            type: "button",
            className: `${ProviderPanel_default.trigger} ${ProviderPanel_default.providerTrigger}`,
            "aria-label": t("providerTitle"),
            "aria-haspopup": "dialog",
            "aria-expanded": open === "provider",
            disabled: pending,
            title: providerLabel,
            onClick: () => {
              toggle("provider");
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.providerLabel, children: providerLabel }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: ProviderPanel_default.chevron }) })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            ref: modelTrigger,
            type: "button",
            className: `${ProviderPanel_default.trigger} ${ProviderPanel_default.modelTrigger}`,
            "aria-label": t("title"),
            "aria-haspopup": "dialog",
            "aria-expanded": open === "model",
            disabled: modelLocked,
            title: currentEffortName === void 0 ? modelLabel : `${modelLabel} · ${currentEffortName}`,
            style: { "--dpe-accent": accentFor(currentModel?.id ?? modelLabel, 0) },
            onClick: () => {
              toggle("model");
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.dot, "aria-hidden": "true" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.triggerLabel, children: modelLabel }),
              currentEffortName === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.triggerEffort, children: currentEffortName }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: ProviderPanel_default.chevron }) })
            ]
          }
        ),
        open === "provider" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `${ProviderPanel_default.menu} ${ProviderPanel_default.providerMenu}`, role: "dialog", "aria-label": t("providerTitle"), "aria-busy": fetching, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.head, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.headTitle, children: t("providerTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: ProviderPanel_default.reload, disabled: pending || fetching, onClick: () => {
              reload();
              void loadAccounts();
            }, children: t("reload") })
          ] }),
          error?.kind === "loadFailed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.error, role: "alert", children: t("loadFailed", { message: error.message }) }) : null,
          fetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, role: "status", children: t("loading") }) : null,
          directory.groups.length === 0 && !fetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("providerEmpty") }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: ProviderPanel_default.providerList, role: "listbox", "aria-label": t("providerTitle"), children: (() => {
            return providerGroups.map((candidate) => {
              const selected = candidate.id === group?.id;
              const displayName = cleanGroupName(candidate.id, candidate.name);
              if (isAntigravityProvider(candidate.id) && antigravity.accounts.length > 0) {
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.providerFamily, role: "group", "aria-label": displayName, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.providerFamilyHead, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayName }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.providerCount, children: t("accountCount", { count: antigravity.accounts.length }) })
                  ] }),
                  antigravity.accounts.map((account) => {
                    const email = maskedEmail(account.email);
                    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: ProviderPanel_default.accountRow, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "button",
                      {
                        type: "button",
                        role: "option",
                        "aria-selected": selected && account.active,
                        className: selected && account.active ? `${ProviderPanel_default.accountOption} ${ProviderPanel_default.providerCurrent}` : ProviderPanel_default.accountOption,
                        disabled: pending,
                        onClick: () => {
                          setProviderDraft(candidate.id);
                          if (!account.active && selectAntigravityAccount) {
                            void selectAntigravityAccount(account.id);
                          }
                          setOpen(null);
                          queueMicrotask(() => {
                            providerTrigger.current?.focus();
                          });
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.accountIdentity, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountLabel, children: account.label }),
                            email === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountEmail, children: email })
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountMeta, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountState, "data-active": account.active, children: antigravity.switchingId === account.id ? t("accountSwitching") : account.active ? t("accountActive") : t("accountUse") }) })
                        ]
                      }
                    ) }, account.id);
                  })
                ] }, candidate.id);
              }
              if (!isCodexProvider(candidate.id) || accounts.status === "error" || accounts.accounts.length === 0) {
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "button",
                    {
                      type: "button",
                      role: "option",
                      "aria-selected": selected,
                      className: selected ? `${ProviderPanel_default.providerOption} ${ProviderPanel_default.providerCurrent}` : ProviderPanel_default.providerOption,
                      disabled: pending,
                      onClick: () => {
                        setProviderDraft(candidate.id);
                        setOpen(isOpencodeProvider(candidate.id) ? "model" : null);
                        if (!isOpencodeProvider(candidate.id)) queueMicrotask(() => {
                          providerTrigger.current?.focus();
                        });
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayName }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.providerCount, children: candidate.models.length })
                      ]
                    }
                  ),
                  isCodexProvider(candidate.id) && accounts.status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.accountNote, children: t("accountLoadFailed", { message: accounts.error ?? t("accountUnavailable") }) }) : isCodexProvider(candidate.id) && (accounts.status === "idle" || accounts.status === "loading") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.accountNote, children: t("accountsLoading") }) : null
                ] }, candidate.id);
              }
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.providerFamily, role: "group", "aria-label": displayName, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.providerFamilyHead, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayName }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.providerCount, children: t("accountCount", { count: accounts.accounts.length }) })
                ] }),
                accountError === null ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.accountError, role: "alert", children: t("accountSwitchFailed", { message: accountError }) }),
                accounts.restoreFailed === true ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.accountError, role: "alert", children: t("quotaRestoreFailed") }) : null,
                accounts.accounts.map((account) => {
                  const email = maskedEmail(account.email);
                  const usage = accounts.usage[account.id];
                  const weekly = usage?.status === "ready" ? usage.value.weeklyPercent : void 0;
                  const quotaText = usage?.status === "loading" ? t("quotaReading") : usage?.status === "error" ? t("quotaFailedShort") : usage?.status === "ready" ? weekly === void 0 ? t("quotaNoWeekly") : t("weeklyQuota", { value: weekly }) : void 0;
                  const canRead = !account.active && (usage === void 0 || usage.status === "error");
                  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.accountRow, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "button",
                      {
                        type: "button",
                        role: "option",
                        "aria-selected": selected && account.active,
                        className: selected && account.active ? `${ProviderPanel_default.accountOption} ${ProviderPanel_default.providerCurrent}` : ProviderPanel_default.accountOption,
                        disabled: pending,
                        onClick: () => {
                          chooseAccount(candidate.id, account.id, account.active);
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.accountIdentity, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountLabel, children: account.label }),
                            email === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountEmail, children: email })
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.accountMeta, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountState, "data-active": account.active, children: accounts.switchingId === account.id ? t("accountSwitching") : account.active ? t("accountActive") : t("accountUse") }),
                            quotaText === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.accountQuota, children: quotaText })
                          ] })
                        ]
                      }
                    ),
                    canRead ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "button",
                      {
                        type: "button",
                        className: ProviderPanel_default.accountRead,
                        disabled: pending,
                        onClick: () => {
                          requestQuota(account.id);
                        },
                        children: t("readQuota")
                      }
                    ) : null
                  ] }, account.id);
                })
              ] }, candidate.id);
            });
          })() })
        ] }),
        open === "model" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            className: ProviderPanel_default.menu,
            role: "dialog",
            "aria-label": t("title"),
            "aria-busy": pending || fetching,
            style: { "--dpe-accent": accentFor(previewModel?.id ?? "", 0) },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.head, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: ProviderPanel_default.heading, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ProviderPanel_default.headTitle, children: group === void 0 ? t("title") : cleanGroupName(group.id, group.name) }),
                  isCodexProvider(group?.id) && activeCodexAccount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: ProviderPanel_default.accountCaption, children: [
                    t("accountCurrent"),
                    ": ",
                    activeCodexAccount.label
                  ] }) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: ProviderPanel_default.reload, disabled: pending || fetching, onClick: () => {
                  reload();
                }, children: fetching ? t("loading") : t("reload") })
              ] }),
              !fetching && codexEnabled !== void 0 && [...codexEnabled].some((id) => !allModels.some((model) => model.id === id)) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("codexModelsMissing", {
                models: [...codexEnabled].filter((id) => !allModels.some((model) => model.id === id)).join(", ")
              }) }) : null,
              error !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.error, role: "alert", children: t(error.kind, { message: error.message }) }) : directory.error === null ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.error, role: "alert", children: directory.error }),
              directory.failures.map((failure) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.error, role: "alert", children: t("providerFailed", { provider: cleanGroupName(failure.id, failure.name), message: failure.message }) }, failure.id)),
              fetching && models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, role: "status", children: t("loading") }) : null,
              directory.current !== null && group?.id === directory.current.provider && currentModel === void 0 && !fetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("missing", { provider: directory.current.provider, model: directory.current.model }) }) : null,
              group?.id === "deepseek-official" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("deepseekApiHint") }) : group?.id === "deepseek-account" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("deepseekAccountHint") }) : isOpencodeProvider(group?.id) && !directory.groups.some((candidate) => candidate.id === group?.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("opencodeCatalogUnavailable") }) : models.length === 0 && !fetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("empty") }) : null,
              models.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: ProviderPanel_default.rows, children: models.map(renderRow) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { className: ProviderPanel_default.foot, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { className: ProviderPanel_default.footLabel, children: [
                  t("contextWindow"),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {})
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: ProviderPanel_default.note, children: t("contextUnsupported") })
              ] })
            ]
          }
        )
      ]
    }
  );
}

// src/client/ProviderSettings.tsx
var import_react9 = require("react");

// dsh-provider-extension-css:src/client/ProviderSettings.module.css
var cssText2 = '.dpe_page_j5ekMa{flex-direction:column;gap:16px;padding:4px 2px 24px;display:flex}.dpe_head_j5ekMa{flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:16px;display:flex}.dpe_title_j5ekMa{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:600;line-height:24px}.dpe_intro_j5ekMa{color:var(--dsw-alias-label-tertiary);margin:4px 0 0;font-size:12px;line-height:18px}.dpe_headActions_j5ekMa,.dpe_actions_j5ekMa{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.dpe_navBack_j5ekMa{align-items:center;gap:12px;margin-bottom:2px;display:flex}.dpe_backButton_j5ekMa{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;border-radius:14px;outline:none;align-items:center;gap:6px;padding:0 10px 0 8px;font-size:12px;font-weight:500;line-height:20px;transition:background-color .14s,color .14s,border-color .14s;display:inline-flex}.dpe_backButton_j5ekMa:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3)}.dpe_breadcrumb_j5ekMa{color:var(--dsw-alias-label-caption);align-items:center;gap:6px;font-size:12px;display:flex}.dpe_breadcrumbCurrent_j5ekMa{color:var(--dsw-alias-label-primary);font-weight:600}.dpe_action_j5ekMa{border:1px solid var(--dsw-alias-border-l2);height:28px;color:var(--dsw-alias-label-secondary);white-space:nowrap;cursor:pointer;background:0 0;border-radius:14px;outline:none;align-items:center;padding:0 12px;font-size:12px;line-height:20px;text-decoration:none;transition:background-color .14s,color .14s,border-color .14s;display:inline-flex}.dpe_action_j5ekMa:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dpe_action_j5ekMa:focus-visible,.dpe_backButton_j5ekMa:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}.dpe_action_j5ekMa:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.dpe_primary_j5ekMa{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);border-color:#0000;font-weight:600}.dpe_primary_j5ekMa:hover:not(:disabled){background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);filter:brightness(1.06)}.dpe_providerList_j5ekMa{flex-direction:column;gap:10px;display:flex}.dpe_providerCard_j5ekMa{--provider-brand:var(--dsw-alias-label-secondary);border:1px solid color-mix(in srgb, var(--provider-brand) 35%, var(--dsw-alias-border-l2));background:color-mix(in srgb, var(--provider-brand) 8%, var(--dsw-alias-bg-layer-1));border-radius:16px;flex-direction:column;transition:border-color .16s,box-shadow .16s;display:flex;overflow:hidden}.dpe_providerCard_j5ekMa:before{content:"";background:var(--provider-stripe,var(--provider-brand));flex:none;height:3px}.dpe_providerCard_j5ekMa:hover{border-color:color-mix(in srgb, var(--provider-brand) 55%, var(--dsw-alias-border-l2))}.dpe_providerCardHead_j5ekMa{cursor:pointer;user-select:none;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;transition:background-color .14s;display:flex}.dpe_providerCardHead_j5ekMa:hover{background:color-mix(in srgb, var(--provider-brand) 10%, transparent)}.dpe_providerMain_j5ekMa{cursor:pointer;flex:auto;align-items:center;gap:12px;min-width:0;display:flex}.dpe_providerIcon_j5ekMa{background:color-mix(in srgb, var(--provider-brand) 10%, transparent);width:36px;height:36px;color:color-mix(in srgb, var(--provider-brand) 85%, var(--dsw-alias-label-primary));border:1px solid color-mix(in srgb, var(--provider-brand) 35%, transparent);border-radius:10px;flex:none;justify-content:center;align-items:center;display:flex}.dpe_providerCard_j5ekMa[data-provider=codex],.dpe_providerIcon_j5ekMa[data-provider=codex]{--provider-brand:#10a37f}.dpe_providerCard_j5ekMa[data-provider=antigravity],.dpe_providerIcon_j5ekMa[data-provider=antigravity]{--provider-brand:#3186ff;--provider-stripe:linear-gradient(90deg, #00b95c, #ffee48, #fc413d, #3186ff)}.dpe_providerCard_j5ekMa[data-provider=claude],.dpe_providerIcon_j5ekMa[data-provider=claude]{--provider-brand:#d97757}.dpe_providerCard_j5ekMa[data-provider=opencode],.dpe_providerIcon_j5ekMa[data-provider=opencode]{--provider-brand:var(--dsw-alias-label-primary)}.dpe_providerIcon_j5ekMa svg{width:26px;height:26px;display:block}.dpe_providerIcon_j5ekMa img{width:32px;height:32px;display:block}.dpe_providerTitles_j5ekMa{flex-direction:column;gap:2px;min-width:0;display:flex}.dpe_providerTitle_j5ekMa{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;line-height:20px}.dpe_providerSubtitle_j5ekMa{color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:16px;overflow:hidden}.dpe_providerRight_j5ekMa{flex:none;align-items:center;gap:8px;display:flex}.dpe_providerBadge_j5ekMa{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);border-radius:999px;padding:2px 8px;font-size:11px;font-weight:500;line-height:16px}.dpe_providerBadge_j5ekMa[data-status=ready]{color:var(--dsw-alias-state-success-primary);background:#10a37f1f}.dpe_providerBadge_j5ekMa[data-status=idle]{color:var(--dsw-alias-label-tertiary)}.dpe_providerBadge_j5ekMa[data-status=roadmap]{color:var(--dsw-alias-label-caption);border:1px dashed var(--dsw-alias-border-l2);background:0 0}.dpe_quickView_j5ekMa{border-top:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);flex-direction:column;gap:10px;padding:10px 14px 14px;animation:.14s cubic-bezier(.22,1,.36,1) dpe_pset-in_j5ekMa;display:flex}.dpe_quickViewHead_j5ekMa{justify-content:space-between;align-items:center;gap:8px;display:flex}.dpe_quickViewTitle_j5ekMa{color:var(--dsw-alias-label-caption);text-transform:uppercase;letter-spacing:.03em;font-size:11px;font-weight:600;line-height:16px}.dpe_quickAccounts_j5ekMa{flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;display:flex}.dpe_quickAccountItem_j5ekMa{background:var(--dsw-alias-bg-layer-1);border-radius:8px;justify-content:space-between;align-items:center;gap:10px;padding:4px 10px;display:flex}.dpe_quickAccountIdentity_j5ekMa{align-items:center;gap:8px;min-width:0;display:flex}.dpe_quickAccountLabel_j5ekMa{color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600;line-height:18px}.dpe_quickAccountEmail_j5ekMa{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}.dpe_quickAccountMeta_j5ekMa{flex:none;align-items:center;gap:8px;display:flex}.dpe_quickAccountQuota_j5ekMa{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;font-size:11px;font-weight:600}.dpe_card_j5ekMa{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:16px;flex-direction:column;gap:12px;padding:16px;animation:.16s cubic-bezier(.22,1,.36,1) dpe_pset-in_j5ekMa;display:flex}.dpe_cardHead_j5ekMa{justify-content:space-between;align-items:center;gap:12px;display:flex}.dpe_cardTitleRow_j5ekMa{align-items:center;gap:12px;display:flex}.dpe_cardTitles_j5ekMa{flex-direction:column;gap:4px;display:flex}.dpe_cardTitle_j5ekMa{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600;line-height:20px}.dpe_cardSubtitle_j5ekMa{color:var(--dsw-alias-label-tertiary);font-size:12px;font-weight:400;line-height:16px}.dpe_badge_j5ekMa{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-tertiary);border-radius:999px;flex:none;padding:2px 9px;font-size:11px;line-height:16px}.dpe_badge_j5ekMa[data-state=ready]{color:var(--dsw-alias-state-success-primary)}.dpe_badge_j5ekMa[data-state=error],.dpe_badge_j5ekMa[data-state=absent]{color:var(--dsw-alias-state-warn-primary)}.dpe_note_j5ekMa{color:var(--dsw-alias-label-tertiary);margin:0;font-size:11px;line-height:16px}.dpe_command_j5ekMa{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font-family:var(--ds-font-family-code,ui-monospace, SFMono-Regular, Menlo, monospace);white-space:pre;border-radius:10px;padding:8px 10px;font-size:11px;line-height:18px;display:block;overflow-x:auto}.dpe_facts_j5ekMa{flex-wrap:wrap;gap:8px 24px;margin:0;display:flex}.dpe_facts_j5ekMa>div{flex-direction:column;gap:1px;min-width:120px;display:flex}.dpe_facts_j5ekMa dt{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}.dpe_facts_j5ekMa dd{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:18px}.dpe_error_j5ekMa{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-radius:10px;margin:0;padding:8px 10px;font-size:12px;line-height:18px}.dpe_block_j5ekMa{flex-direction:column;gap:6px;display:flex}.dpe_blockTitle_j5ekMa{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}.dpe_blockHeadRow_j5ekMa{justify-content:space-between;align-items:center;gap:8px;display:flex}.dpe_quotaCards_j5ekMa{grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;display:grid}.dpe_quotaCard_j5ekMa{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);border-radius:12px;flex-direction:column;gap:8px;padding:10px 12px;display:flex}.dpe_quotaGroupTitle_j5ekMa{color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600;line-height:18px}.dpe_quotaWindows_j5ekMa{flex-direction:column;gap:6px;display:flex}.dpe_quotaWindowItem_j5ekMa{flex-direction:column;gap:4px;display:flex}.dpe_quotaWindowHead_j5ekMa{justify-content:space-between;align-items:center;gap:6px;font-size:11px;display:flex}.dpe_quotaWindowLabel_j5ekMa{color:var(--dsw-alias-label-secondary);font-weight:500}.dpe_quotaResetTime_j5ekMa{color:var(--dsw-alias-label-caption);font-size:10px}.dpe_quotaBar_j5ekMa{background:var(--dsw-alias-interactive-bg-hover);border:none;border-radius:3px;width:100%;height:6px;overflow:hidden}.dpe_quotaBar_j5ekMa::-webkit-progress-bar{background:var(--dsw-alias-interactive-bg-hover);border-radius:3px}.dpe_quotaBar_j5ekMa::-webkit-progress-value{background:var(--dsw-alias-brand-primary);border-radius:3px}.dpe_modelToggleRow_j5ekMa{align-items:center;gap:10px;display:flex}.dpe_switch_j5ekMa{box-sizing:border-box;cursor:pointer;user-select:none;flex:none;width:36px;height:20px;display:inline-block;position:relative}.dpe_switch_j5ekMa input{opacity:0;width:0;height:0;position:absolute}.dpe_switchSlider_j5ekMa{box-sizing:border-box;cursor:pointer;corner-shape:round;background-color:var(--dsw-alias-border-l3,#7d7d7d4d);border:0;border-radius:999px;transition:background-color .14s;position:absolute;inset:0}.dpe_switchSlider_j5ekMa:before{box-sizing:border-box;content:"";background-color:var(--dsw-alias-label-primary-foreground,#fff);corner-shape:round;border-radius:50%;width:16px;height:16px;transition:transform .14s cubic-bezier(.22,1,.36,1);position:absolute;top:2px;left:2px;box-shadow:0 1px 2px #00000040}.dpe_switch_j5ekMa:focus-visible .dpe_switchSlider_j5ekMa{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}.dpe_switch_j5ekMa input:checked+.dpe_switchSlider_j5ekMa{background-color:var(--dsw-alias-brand-primary,#0f0f11)}.dpe_switch_j5ekMa input:checked+.dpe_switchSlider_j5ekMa:before{background-color:var(--dsw-alias-label-primary-foreground,#fff);transform:translate(16px)}.dpe_accountCardButton_j5ekMa{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);box-sizing:border-box;text-align:left;cursor:pointer;border-radius:14px;outline:none;flex-direction:column;gap:8px;width:100%;padding:10px 12px;transition:background-color .16s,border-color .16s;display:flex}.dpe_accountCardButton_j5ekMa:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3)}.dpe_accountCardButton_j5ekMa:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}.dpe_accountCardTop_j5ekMa{justify-content:space-between;align-items:center;gap:12px;width:100%;display:flex}.dpe_accountIdentityCol_j5ekMa{flex-direction:column;flex:auto;gap:2px;min-width:0;display:flex}.dpe_accountTitleRow_j5ekMa{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.dpe_accountName_j5ekMa{color:var(--dsw-alias-label-primary);cursor:pointer;border:1px solid #0000;border-radius:6px;align-items:center;gap:4px;margin:-3px -8px;padding:2px 7px;font-size:13px;font-weight:600;line-height:20px;transition:background-color .14s,border-color .14s,color .14s;display:inline-flex}.dpe_accountName_j5ekMa:hover{background:var(--dsw-alias-bg-base);border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary)}.dpe_accountName_j5ekMa:hover:after{content:"✎";color:var(--dsw-alias-label-caption);opacity:.8;font-size:11px}.dpe_accountSubRow_j5ekMa{color:var(--dsw-alias-label-tertiary);align-items:center;gap:8px;font-size:11px;display:flex}.dpe_accountTierBadge_j5ekMa{letter-spacing:.02em;border-radius:5px;align-items:center;padding:1px 7px;font-size:10px;font-weight:600;line-height:15px;display:inline-flex}.dpe_accountTierBadge_j5ekMa[data-tier=Ultra]{color:#a78bfa;background:#8b5cf626;border:1px solid #8b5cf64d}.dpe_accountTierBadge_j5ekMa[data-tier=Pro]{color:#60a5fa;background:#3b82f626;border:1px solid #3b82f64d}.dpe_accountTierBadge_j5ekMa[data-tier=Free]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);border:1px solid var(--dsw-alias-border-l2)}.dpe_renameInput_j5ekMa{border:1px solid var(--dsw-alias-brand-primary,#3b82f6);background:var(--dsw-alias-bg-base);height:24px;color:var(--dsw-alias-label-primary);border-radius:6px;outline:none;margin:-3px -8px;padding:0 7px;font-size:13px;font-weight:600;line-height:22px;box-shadow:0 0 0 2px #3b82f633}.dpe_deleteConfirmRow_j5ekMa{align-items:center;gap:6px;display:flex}.dpe_deleteConfirmPrompt_j5ekMa{color:var(--dsw-alias-state-warn-primary,#ef4444);font-size:11px;font-weight:500}.dpe_danger_j5ekMa{color:#fff!important;background:#ef4444!important;border-color:#ef4444!important}.dpe_danger_j5ekMa:hover{background:#dc2626!important;border-color:#dc2626!important}.dpe_accountChevron_j5ekMa{color:var(--dsw-alias-label-caption);justify-content:center;align-items:center;font-size:12px;transition:transform .18s cubic-bezier(.22,1,.36,1);display:inline-flex}.dpe_accountChevron_j5ekMa[data-open=true]{transform:rotate(180deg)}.dpe_accountExpandQuota_j5ekMa{background:var(--dsw-alias-bg-layer-1);border-top:1px solid var(--dsw-alias-border-l2);cursor:default;border-radius:10px;flex-direction:column;gap:8px;margin-top:4px;padding:10px 12px;display:flex}.dpe_accountModelsBlock_j5ekMa{border-top:1px solid var(--dsw-alias-border-l2);flex-direction:column;gap:8px;margin-top:8px;padding-top:8px;display:flex}.dpe_models_j5ekMa,.dpe_accounts_j5ekMa{flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;display:flex}.dpe_models_j5ekMa>li,.dpe_account_j5ekMa{background:var(--dsw-alias-bg-layer-2);border-radius:10px;justify-content:space-between;align-items:center;gap:12px;min-height:30px;padding:6px 10px;display:flex}.dpe_account_j5ekMa{min-height:42px}.dpe_accountIdentity_j5ekMa,.dpe_accountMeta_j5ekMa{flex-direction:column;gap:1px;min-width:0;display:flex}.dpe_accountMeta_j5ekMa{flex:none;align-items:flex-end}.dpe_modelName_j5ekMa{color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;overflow:hidden}.dpe_modelState_j5ekMa{color:var(--dsw-alias-label-caption);flex:none;font-size:11px;line-height:16px}.dpe_modelState_j5ekMa[data-state=live-available]{color:var(--dsw-alias-state-success-primary)}.dpe_modelState_j5ekMa[data-state=unavailable]{color:var(--dsw-alias-state-warn-primary)}.dpe_catalog_j5ekMa{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);border-radius:14px;flex-direction:column;gap:10px;padding:12px 14px;animation:.16s cubic-bezier(.22,1,.36,1) dpe_pset-in_j5ekMa;display:flex}.dpe_catalogRow_j5ekMa{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;display:flex}.dpe_catalogCopy_j5ekMa{flex-direction:column;gap:2px;min-width:0;display:flex}@keyframes dpe_pset-in_j5ekMa{0%{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.dpe_catalog_j5ekMa,.dpe_quickView_j5ekMa,.dpe_card_j5ekMa{animation:none}.dpe_action_j5ekMa,.dpe_backButton_j5ekMa,.dpe_providerCard_j5ekMa{transition:none}}.dshDesktopNativeActions[data-placement=settings]{align-items:center;gap:6px;display:flex}.dshDesktopSettingsHeaderButton{border:1px solid var(--dsw-alias-border-l2);height:28px;color:var(--dsw-alias-label-primary);cursor:pointer;font:inherit;box-sizing:border-box;background:0 0;border-radius:14px;justify-content:center;align-items:center;padding:0 10px;font-size:12px;line-height:18px;transition:background-color .14s,color .14s,border-color .14s;display:inline-flex}.dshDesktopSettingsHeaderButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l3)}.dshDesktopSettingsHeaderButton svg{width:14px;height:14px;margin-left:5px}.dpe_cockpitCurrentBadge_j5ekMa{color:var(--dsw-alias-state-success-primary);background:#10b98126;border:1px solid #10b98159;border-radius:999px;align-items:center;padding:1px 7px;font-size:11px;font-weight:600;line-height:16px;display:inline-flex}.dpe_cockpitPanel_j5ekMa{border-top:1px solid var(--dsw-alias-border-l1);flex-direction:column;gap:12px;margin-top:12px;padding-top:12px;display:flex}.dpe_cockpitSubRow_j5ekMa{justify-content:space-between;align-items:center;gap:8px;font-size:12px;display:flex}.dpe_cockpitTeam_j5ekMa{align-items:center;gap:6px;display:flex}.dpe_cockpitMuted_j5ekMa{color:var(--dsw-alias-label-tertiary)}.dpe_cockpitText_j5ekMa{color:var(--dsw-alias-label-primary);font-weight:500}.dpe_cockpitResetBtn_j5ekMa{color:var(--dsw-alias-state-business-primary);cursor:pointer;background:0 0;border:1px solid #0000;border-radius:999px;align-items:center;gap:4px;padding:3px 10px;font-size:11px;font-weight:600;transition:all .14s;display:inline-flex}.dpe_cockpitResetBtn_j5ekMa:hover{background:#3b82f61f;border-color:#3b82f659}.dpe_cockpitResetBtn_j5ekMa:disabled{opacity:.5;cursor:not-allowed}.dpe_cockpitUserRow_j5ekMa{color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;align-items:center;gap:8px;font-size:11px;display:flex;overflow:hidden}.dpe_cockpitDivider_j5ekMa{color:var(--dsw-alias-border-l2)}.dpe_cockpitQuotaSection_j5ekMa{flex-direction:column;gap:4px;display:flex}.dpe_cockpitQuotaHeader_j5ekMa{justify-content:space-between;align-items:center;display:flex}.dpe_cockpitQuotaTitle_j5ekMa{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:700}.dpe_cockpitQuotaVal5h_j5ekMa{color:var(--dwh-alias-label-primary,var(--dsw-alias-label-primary));font-size:13px;font-weight:700}.dpe_cockpitQuotaValWeekly_j5ekMa{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:700}.dpe_cockpitTrack_j5ekMa{background:var(--dsw-alias-interactive-bg-hover);border-radius:999px;height:6px;overflow:hidden}.dpe_cockpitFill5h_j5ekMa,.dpe_cockpitFillWeekly_j5ekMa{background:var(--dsw-alias-label-primary);border-radius:999px;height:100%;transition:width .24s}.dpe_cockpitTimeSub_j5ekMa{color:var(--dsw-alias-label-tertiary);margin-top:1px;font-size:11px}.dpe_cockpitSubBanner_j5ekMa{background:var(--dsw-alias-interactive-bg-hover);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;font-size:12px;display:flex}.dpe_cockpitSubLeft_j5ekMa{color:var(--dsw-alias-label-primary);align-items:center;gap:6px;font-weight:600;display:flex}.dpe_cockpitSubRight_j5ekMa{color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace}.dpe_opencodeConfigSection_j5ekMa{border-bottom:1px solid var(--dsw-alias-border-l1);flex-direction:column;gap:12px;padding:12px 0;display:flex}.dpe_codexHeadMain_j5ekMa{flex-wrap:wrap;align-items:center;gap:16px;min-width:0;display:flex}.dpe_codexTabs_j5ekMa{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.dpe_codexPanels_j5ekMa{min-width:0}.dpe_codexPane_j5ekMa[hidden],.dpe_codexAccountActions_j5ekMa[hidden]{display:none}.dpe_codexSettings_j5ekMa{overflow-wrap:anywhere;flex-direction:column;gap:12px;min-width:0;display:flex}.dpe_codexSettings_j5ekMa>.dpe_verbositySetting_j5ekMa{margin:0}.dpe_codexAccounts_j5ekMa{overflow-wrap:anywhere;min-width:0}.dpe_codexAccounts_j5ekMa .dpe_accountCardTop_j5ekMa{flex-wrap:wrap}.dpe_codexAccounts_j5ekMa .dpe_accountIdentityCol_j5ekMa{flex-basis:140px}.dpe_codexTabs_j5ekMa .dpe_action_j5ekMa:focus-visible{outline:2px solid var(--dsw-alias-border-l3);outline-offset:2px}.dpe_verbositySetting_j5ekMa{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:10px;margin:14px 0;padding:12px}.dpe_verbositySetting_j5ekMa .dpe_fieldLabel_j5ekMa{justify-content:space-between;align-items:center;gap:16px;display:flex}.dpe_settingDropdown_j5ekMa{flex:none;display:inline-flex}.dpe_settingTrigger_j5ekMa{background:var(--dsw-alias-bg-layer-1);min-width:100px;height:32px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;border:none;border-radius:10px;outline:none;justify-content:space-between;align-items:center;gap:12px;padding:0 12px;font-weight:500;display:inline-flex}.dpe_settingTrigger_j5ekMa:hover:not(:disabled),.dpe_settingTrigger_j5ekMa[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover)}.dpe_settingTrigger_j5ekMa:disabled{opacity:.6;cursor:default}.dpe_settingTrigger_j5ekMa:focus-visible,.dpe_settingOption_j5ekMa:focus-visible{outline:2px solid var(--dsw-alias-border-l3);outline-offset:2px}.dpe_settingMenu_j5ekMa{z-index:1000;box-sizing:border-box;overscroll-behavior:contain;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:0 8px 24px color-mix(in srgb, var(--dsw-alias-bg-base) 35%, transparent);border-radius:12px;margin:0;padding:6px;position:fixed;inset:auto;overflow-y:auto}.dpe_settingOption_j5ekMa{width:100%;min-height:36px;color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:none;border-radius:8px;justify-content:space-between;align-items:center;gap:12px;padding:6px 10px;display:flex}.dpe_settingOption_j5ekMa:hover,.dpe_settingOption_j5ekMa:focus,.dpe_settingOption_j5ekMa[aria-selected=true]{background:var(--dsw-alias-interactive-bg-hover);outline:none}.dpe_verbositySetting_j5ekMa .dpe_note_j5ekMa{margin:0}.dpe_contextSetting_j5ekMa .dpe_fieldLabel_j5ekMa{flex-wrap:wrap}.dpe_contextInputGroup_j5ekMa{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.dpe_contextInput_j5ekMa{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);height:32px;color:var(--dsw-alias-label-primary);border-radius:10px;align-items:center;gap:2px;padding:0 10px;display:inline-flex}.dpe_contextInput_j5ekMa:focus-within{outline:2px solid var(--dsw-alias-border-l3);outline-offset:1px}.dpe_contextInput_j5ekMa input{width:68px;min-width:0;color:inherit;font:inherit;text-align:right;background:0 0;border:none;outline:none}.dpe_codexQuotaExtras_j5ekMa{border-top:1px solid var(--dsw-alias-border-l1);flex-direction:column;gap:8px;padding-top:8px;display:flex}.dpe_codexQuotaExtraTitle_j5ekMa{color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600}.dpe_codexQuotaExtraGroup_j5ekMa{flex-direction:column;gap:4px;display:flex}.dpe_codexQuotaExtraGroup_j5ekMa>strong{color:var(--dsw-alias-label-primary);font-size:12px}.dpe_codexQuotaExtraRow_j5ekMa{color:var(--dsw-alias-label-secondary);justify-content:space-between;align-items:baseline;gap:12px;font-size:12px;display:flex}.dpe_codexQuotaExtraRow_j5ekMa>strong{color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}.dpe_codexQuotaExtraRow_j5ekMa small{font-size:10px}.dpe_contextCapacityList_j5ekMa{flex-direction:column;gap:4px;max-height:240px;display:flex;overflow-y:auto}.dpe_contextCapacityTitle_j5ekMa{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500}.dpe_contextCapacityRow_j5ekMa{justify-content:space-between;align-items:baseline;gap:12px;min-width:0;font-size:12px;line-height:18px;display:flex}.dpe_contextCapacityRow_j5ekMa span{overflow-wrap:anywhere;min-width:0;color:var(--dsw-alias-label-secondary)}.dpe_contextCapacityRow_j5ekMa strong{color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;flex:none;font-weight:600}.dpe_imageFeatureSetting_j5ekMa h3{color:var(--dsw-alias-label-primary);margin:0;font-size:12px;font-weight:600}.dpe_imageFeatureRow_j5ekMa{justify-content:space-between;align-items:center;gap:16px;display:flex}.dpe_imageFeatureRow_j5ekMa>div{flex-direction:column;gap:2px;display:flex}.dpe_imageFeatureLabel_j5ekMa{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500}.dpe_imageFeatureRow_j5ekMa .dpe_switch_j5ekMa{flex:none}.dpe_fieldGroup_j5ekMa{flex-direction:column;gap:6px;display:flex}.dpe_fieldLabel_j5ekMa{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500}.dpe_inputWithAction_j5ekMa{align-items:center;gap:8px;display:flex}.dpe_inputWithAction_j5ekMa .dpe_input_j5ekMa{flex:1}.dpe_saveActionRow_j5ekMa{align-items:center;gap:12px;margin-top:4px;display:flex}.dpe_saveSuccessMsg_j5ekMa{color:var(--dsw-alias-state-success-primary);font-size:12px}';
var ProviderSettings_default = { "account": "dpe_account_j5ekMa", "accountCardButton": "dpe_accountCardButton_j5ekMa", "accountCardTop": "dpe_accountCardTop_j5ekMa", "accountChevron": "dpe_accountChevron_j5ekMa", "accountExpandQuota": "dpe_accountExpandQuota_j5ekMa", "accountIdentity": "dpe_accountIdentity_j5ekMa", "accountIdentityCol": "dpe_accountIdentityCol_j5ekMa", "accountMeta": "dpe_accountMeta_j5ekMa", "accountModelsBlock": "dpe_accountModelsBlock_j5ekMa", "accountName": "dpe_accountName_j5ekMa", "accountSubRow": "dpe_accountSubRow_j5ekMa", "accountTierBadge": "dpe_accountTierBadge_j5ekMa", "accountTitleRow": "dpe_accountTitleRow_j5ekMa", "accounts": "dpe_accounts_j5ekMa", "action": "dpe_action_j5ekMa", "actions": "dpe_actions_j5ekMa", "backButton": "dpe_backButton_j5ekMa", "badge": "dpe_badge_j5ekMa", "block": "dpe_block_j5ekMa", "blockHeadRow": "dpe_blockHeadRow_j5ekMa", "blockTitle": "dpe_blockTitle_j5ekMa", "breadcrumb": "dpe_breadcrumb_j5ekMa", "breadcrumbCurrent": "dpe_breadcrumbCurrent_j5ekMa", "card": "dpe_card_j5ekMa", "cardHead": "dpe_cardHead_j5ekMa", "cardSubtitle": "dpe_cardSubtitle_j5ekMa", "cardTitle": "dpe_cardTitle_j5ekMa", "cardTitleRow": "dpe_cardTitleRow_j5ekMa", "cardTitles": "dpe_cardTitles_j5ekMa", "catalog": "dpe_catalog_j5ekMa", "catalogCopy": "dpe_catalogCopy_j5ekMa", "catalogRow": "dpe_catalogRow_j5ekMa", "cockpitCurrentBadge": "dpe_cockpitCurrentBadge_j5ekMa", "cockpitDivider": "dpe_cockpitDivider_j5ekMa", "cockpitFill5h": "dpe_cockpitFill5h_j5ekMa", "cockpitFillWeekly": "dpe_cockpitFillWeekly_j5ekMa", "cockpitMuted": "dpe_cockpitMuted_j5ekMa", "cockpitPanel": "dpe_cockpitPanel_j5ekMa", "cockpitQuotaHeader": "dpe_cockpitQuotaHeader_j5ekMa", "cockpitQuotaSection": "dpe_cockpitQuotaSection_j5ekMa", "cockpitQuotaTitle": "dpe_cockpitQuotaTitle_j5ekMa", "cockpitQuotaVal5h": "dpe_cockpitQuotaVal5h_j5ekMa", "cockpitQuotaValWeekly": "dpe_cockpitQuotaValWeekly_j5ekMa", "cockpitResetBtn": "dpe_cockpitResetBtn_j5ekMa", "cockpitSubBanner": "dpe_cockpitSubBanner_j5ekMa", "cockpitSubLeft": "dpe_cockpitSubLeft_j5ekMa", "cockpitSubRight": "dpe_cockpitSubRight_j5ekMa", "cockpitSubRow": "dpe_cockpitSubRow_j5ekMa", "cockpitTeam": "dpe_cockpitTeam_j5ekMa", "cockpitText": "dpe_cockpitText_j5ekMa", "cockpitTimeSub": "dpe_cockpitTimeSub_j5ekMa", "cockpitTrack": "dpe_cockpitTrack_j5ekMa", "cockpitUserRow": "dpe_cockpitUserRow_j5ekMa", "codexAccountActions": "dpe_codexAccountActions_j5ekMa", "codexAccounts": "dpe_codexAccounts_j5ekMa", "codexHeadMain": "dpe_codexHeadMain_j5ekMa", "codexPane": "dpe_codexPane_j5ekMa", "codexPanels": "dpe_codexPanels_j5ekMa", "codexQuotaExtraGroup": "dpe_codexQuotaExtraGroup_j5ekMa", "codexQuotaExtraRow": "dpe_codexQuotaExtraRow_j5ekMa", "codexQuotaExtraTitle": "dpe_codexQuotaExtraTitle_j5ekMa", "codexQuotaExtras": "dpe_codexQuotaExtras_j5ekMa", "codexSettings": "dpe_codexSettings_j5ekMa", "codexTabs": "dpe_codexTabs_j5ekMa", "command": "dpe_command_j5ekMa", "contextCapacityList": "dpe_contextCapacityList_j5ekMa", "contextCapacityRow": "dpe_contextCapacityRow_j5ekMa", "contextCapacityTitle": "dpe_contextCapacityTitle_j5ekMa", "contextInput": "dpe_contextInput_j5ekMa", "contextInputGroup": "dpe_contextInputGroup_j5ekMa", "contextSetting": "dpe_contextSetting_j5ekMa", "danger": "dpe_danger_j5ekMa", "deleteConfirmPrompt": "dpe_deleteConfirmPrompt_j5ekMa", "deleteConfirmRow": "dpe_deleteConfirmRow_j5ekMa", "error": "dpe_error_j5ekMa", "facts": "dpe_facts_j5ekMa", "fieldGroup": "dpe_fieldGroup_j5ekMa", "fieldLabel": "dpe_fieldLabel_j5ekMa", "head": "dpe_head_j5ekMa", "headActions": "dpe_headActions_j5ekMa", "imageFeatureLabel": "dpe_imageFeatureLabel_j5ekMa", "imageFeatureRow": "dpe_imageFeatureRow_j5ekMa", "imageFeatureSetting": "dpe_imageFeatureSetting_j5ekMa", "input": "dpe_input_j5ekMa", "inputWithAction": "dpe_inputWithAction_j5ekMa", "intro": "dpe_intro_j5ekMa", "modelName": "dpe_modelName_j5ekMa", "modelState": "dpe_modelState_j5ekMa", "modelToggleRow": "dpe_modelToggleRow_j5ekMa", "models": "dpe_models_j5ekMa", "navBack": "dpe_navBack_j5ekMa", "note": "dpe_note_j5ekMa", "opencodeConfigSection": "dpe_opencodeConfigSection_j5ekMa", "page": "dpe_page_j5ekMa", "primary": "dpe_primary_j5ekMa", "providerBadge": "dpe_providerBadge_j5ekMa", "providerCard": "dpe_providerCard_j5ekMa", "providerCardHead": "dpe_providerCardHead_j5ekMa", "providerIcon": "dpe_providerIcon_j5ekMa", "providerList": "dpe_providerList_j5ekMa", "providerMain": "dpe_providerMain_j5ekMa", "providerRight": "dpe_providerRight_j5ekMa", "providerSubtitle": "dpe_providerSubtitle_j5ekMa", "providerTitle": "dpe_providerTitle_j5ekMa", "providerTitles": "dpe_providerTitles_j5ekMa", "pset-in": "dpe_pset-in_j5ekMa", "quickAccountEmail": "dpe_quickAccountEmail_j5ekMa", "quickAccountIdentity": "dpe_quickAccountIdentity_j5ekMa", "quickAccountItem": "dpe_quickAccountItem_j5ekMa", "quickAccountLabel": "dpe_quickAccountLabel_j5ekMa", "quickAccountMeta": "dpe_quickAccountMeta_j5ekMa", "quickAccountQuota": "dpe_quickAccountQuota_j5ekMa", "quickAccounts": "dpe_quickAccounts_j5ekMa", "quickView": "dpe_quickView_j5ekMa", "quickViewHead": "dpe_quickViewHead_j5ekMa", "quickViewTitle": "dpe_quickViewTitle_j5ekMa", "quotaBar": "dpe_quotaBar_j5ekMa", "quotaCard": "dpe_quotaCard_j5ekMa", "quotaCards": "dpe_quotaCards_j5ekMa", "quotaGroupTitle": "dpe_quotaGroupTitle_j5ekMa", "quotaResetTime": "dpe_quotaResetTime_j5ekMa", "quotaWindowHead": "dpe_quotaWindowHead_j5ekMa", "quotaWindowItem": "dpe_quotaWindowItem_j5ekMa", "quotaWindowLabel": "dpe_quotaWindowLabel_j5ekMa", "quotaWindows": "dpe_quotaWindows_j5ekMa", "renameInput": "dpe_renameInput_j5ekMa", "saveActionRow": "dpe_saveActionRow_j5ekMa", "saveSuccessMsg": "dpe_saveSuccessMsg_j5ekMa", "settingDropdown": "dpe_settingDropdown_j5ekMa", "settingMenu": "dpe_settingMenu_j5ekMa", "settingOption": "dpe_settingOption_j5ekMa", "settingTrigger": "dpe_settingTrigger_j5ekMa", "switch": "dpe_switch_j5ekMa", "switchSlider": "dpe_switchSlider_j5ekMa", "title": "dpe_title_j5ekMa", "verbositySetting": "dpe_verbositySetting_j5ekMa" };

// src/client/ProviderIcon.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var antigravityIcon = `data:image/svg+xml,${encodeURIComponent(`<svg width="180" height="180" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M144.248 149.062C151.748 154.688 162.998 150.938 152.685 140.625C121.748 110.625 128.31 28.125 89.8727 28.125C51.4352 28.125 57.9977 110.625 27.0602 140.625C15.8102 151.875 27.9977 154.688 35.4977 149.062C64.5602 129.375 62.6852 94.6875 89.8727 94.6875C117.06 94.6875 115.185 129.375 144.248 149.062Z" fill="#3186FF"/>
<mask id="mask0_6001_409" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="22" y="28" width="136" height="125"><path d="M144.248 149.062C151.748 154.688 162.998 150.938 152.685 140.625C121.748 110.625 128.31 28.125 89.8727 28.125C51.4352 28.125 57.9977 110.625 27.0602 140.625C15.8102 151.875 27.9977 154.688 35.4977 149.062C64.5602 129.375 62.6852 94.6875 89.8727 94.6875C117.06 94.6875 115.185 129.375 144.248 149.062Z" fill="white"/></mask>
<g mask="url(#mask0_6001_409)">
<g filter="url(#filter0_f_6001_409)"><ellipse cx="36.6225" cy="43.0872" rx="36.6225" ry="43.0872" transform="matrix(-0.112784 0.99362 -0.99362 -0.112781 106.557 -26.4847)" fill="#FFE432"/></g>
<g filter="url(#filter1_f_6001_409)"><ellipse cx="155.163" cy="54.9292" rx="47.4118" ry="48.4541" transform="rotate(76.9243 155.163 54.9292)" fill="#FC413D"/></g>
<g filter="url(#filter2_f_6001_409)"><ellipse cx="14.6006" cy="65.4425" rx="49.5515" ry="64.192" transform="rotate(74.1257 14.6006 65.4425)" fill="#00B95C"/></g>
<g filter="url(#filter3_f_6001_409)"><ellipse cx="14.6006" cy="65.4425" rx="49.5515" ry="64.192" transform="rotate(74.1257 14.6006 65.4425)" fill="#00B95C"/></g>
<g filter="url(#filter4_f_6001_409)"><ellipse cx="18.1226" cy="67.414" rx="48.5679" ry="53.4688" transform="rotate(45.6065 18.1226 67.414)" fill="#00B95C"/></g>
<g filter="url(#filter5_f_6001_409)"><ellipse cx="121.837" cy="166.945" rx="46.6356" ry="44.9084" transform="rotate(76.9243 121.837 166.945)" fill="#3186FF"/></g>
<g filter="url(#filter6_f_6001_409)"><ellipse cx="53.9456" cy="56.8997" rx="53.9456" ry="56.8997" transform="matrix(-0.409539 0.912293 -0.912294 -0.409537 162.811 -25.895)" fill="#FBBC04"/></g>
<g filter="url(#filter7_f_6001_409)"><path d="M4.21557 239.063C-25.3231 227.467 25.1577 132.061 37.7105 100.085C50.2634 68.1097 84.3853 51.5888 113.924 63.1848C143.463 74.7809 178.474 138.65 165.921 170.626C153.368 202.601 33.7543 250.659 4.21557 239.063Z" fill="#3186FF"/></g>
<g filter="url(#filter8_f_6001_409)"><path d="M183.197 120.315C175.289 129.545 154.652 124.839 137.102 109.803C119.553 94.7668 111.738 75.0955 119.646 65.8656C127.554 56.6357 148.191 61.3423 165.74 76.3782C183.289 91.414 191.105 111.085 183.197 120.315Z" fill="#749BFF"/></g>
<g filter="url(#filter9_f_6001_409)"><ellipse cx="148.928" cy="36.7252" rx="71.1018" ry="44.199" transform="rotate(34.0763 148.928 36.7252)" fill="#FC413D"/></g>
<g filter="url(#filter10_f_6001_409)"><ellipse cx="37.848" cy="46.0346" rx="38.1008" ry="22.1575" transform="rotate(112.516 37.848 46.0346)" fill="#FFEE48"/></g>
</g><defs>
<filter id="filter0_f_6001_409" x="4.09591" y="-44.1761" width="111.037" height="98.4416" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="6.25234"/></filter>
<filter id="filter1_f_6001_409" x="46.2974" y="-53.0009" width="217.731" height="215.86" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="30.2268"/></filter>
<filter id="filter2_f_6001_409" x="-100.018" y="-36.7558" width="229.238" height="204.397" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="25.6957"/></filter>
<filter id="filter3_f_6001_409" x="-100.018" y="-36.7558" width="229.238" height="204.397" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="25.6957"/></filter>
<filter id="filter4_f_6001_409" x="-84.3985" y="-35.003" width="205.042" height="204.834" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="25.6957"/></filter>
<filter id="filter5_f_6001_409" x="27.9915" y="71.5493" width="187.691" height="190.791" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="24.4184"/></filter>
<filter id="filter6_f_6001_409" x="-11.8808" y="-98.7085" width="201.38" height="197.45" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="22.1301"/></filter>
<filter id="filter7_f_6001_409" x="-44.4432" y="19.9522" width="252.513" height="260.404" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="19.7631"/></filter>
<filter id="filter8_f_6001_409" x="81.1915" y="25.7722" width="140.46" height="134.637" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="17.6843"/></filter>
<filter id="filter9_f_6001_409" x="55.1499" y="-47.2531" width="187.555" height="167.957" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="14.9365"/></filter>
<filter id="filter10_f_6001_409" x="-24.2633" y="-27.1515" width="124.223" height="146.372" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="18.4865"/></filter>
</defs></svg>`)}`;
function ProviderIcon({ provider }) {
  if (provider === "antigravity") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { src: antigravityIcon, alt: "", "aria-hidden": "true" });
  if (provider === "opencode") return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 16 20", fill: "none", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 16H4V8H12V16Z", fill: "currentColor", opacity: ".35" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 4H4V16H12V4ZM16 20H0V0H16V20Z", fill: "currentColor" })
  ] });
  if (provider === "claude") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { viewBox: "0 0 248 248", fill: "currentColor", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M52.4285 162.873L98.7844 136.879L99.5485 134.602L98.7844 133.334H96.4921L88.7237 132.862L62.2346 132.153L39.3113 131.207L17.0249 130.026L11.4214 128.844L6.2 121.873L6.7094 118.447L11.4214 115.257L18.171 115.847L33.0711 116.911L55.485 118.447L71.6586 119.392L95.728 121.873H99.5485L100.058 120.337L98.7844 119.392L97.7656 118.447L74.5877 102.732L49.4995 86.1905L36.3823 76.62L29.3779 71.7757L25.8121 67.2858L24.2839 57.3608L30.6515 50.2716L39.3113 50.8623L41.4763 51.4531L50.2636 58.1879L68.9842 72.7209L93.4357 90.6804L97.0015 93.6343L98.4374 92.6652L98.6571 91.9801L97.0015 89.2625L83.757 65.2772L69.621 40.8192L63.2534 30.6579L61.5978 24.632C60.9565 22.1032 60.579 20.0111 60.579 17.4246L67.8381 7.49965L71.9133 6.19995L81.7193 7.49965L85.7946 11.0443L91.9074 24.9865L101.714 46.8451L116.996 76.62L121.453 85.4816L123.873 93.6343L124.764 96.1155H126.292V94.6976L127.566 77.9197L129.858 57.3608L132.15 30.8942L132.915 23.4505L136.608 14.4708L143.994 9.62643L149.725 12.344L154.437 19.0788L153.8 23.4505L150.998 41.6463L145.522 70.1215L141.957 89.2625H143.994L146.414 86.7813L156.093 74.0206L172.266 53.698L179.398 45.6635L187.803 36.802L193.152 32.5484H203.34L210.726 43.6549L207.415 55.1159L196.972 68.3492L188.312 79.5739L175.896 96.2095L168.191 109.585L168.882 110.689L170.738 110.53L198.755 104.504L213.91 101.787L231.994 98.7149L240.144 102.496L241.036 106.395L237.852 114.311L218.495 119.037L195.826 123.645L162.07 131.592L161.696 131.893L162.137 132.547L177.36 133.925L183.855 134.279H199.774L229.447 136.524L237.215 141.605L241.8 147.867L241.036 152.711L229.065 158.737L213.019 154.956L175.45 145.977L162.587 142.787H160.805V143.85L171.502 154.366L191.242 172.089L215.82 195.011L217.094 200.682L213.91 205.172L210.599 204.699L188.949 188.394L180.544 181.069L161.696 165.118H160.422V166.772L164.752 173.152L187.803 207.771L188.949 218.405L187.294 221.832L181.308 223.959L174.813 222.777L161.187 203.754L147.305 182.486L136.098 163.345L134.745 164.2L128.075 235.42L125.019 239.082L117.887 241.8L111.902 237.31L108.718 229.984L111.902 215.452L115.722 196.547L118.779 181.541L121.58 162.873L123.291 156.636L123.14 156.219L121.773 156.449L107.699 175.752L86.304 204.699L69.3663 222.777L65.291 224.431L58.2867 220.768L58.9235 214.27L62.8713 208.48L86.304 178.705L100.44 160.155L109.551 149.507L109.462 147.967L108.959 147.924L46.6977 188.512L35.6182 189.93L30.7788 185.44L31.4156 178.115L33.7079 175.752L52.4285 162.873Z" }) });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { viewBox: "0 0 180 180", fill: "currentColor", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M101.228 164.247C96.2776 164.247 91.5751 163.307 87.1201 161.426C82.6651 159.545 78.7051 156.921 75.2401 153.555C71.4781 154.842 67.5676 155.486 63.5086 155.486C56.8756 155.486 50.7376 153.852 45.0946 150.585C39.4516 147.318 34.8976 142.863 31.4326 137.22C28.0666 131.577 26.3836 125.291 26.3836 118.361C26.3836 115.49 26.7796 112.371 27.5716 109.005C23.6116 105.342 20.5426 101.135 18.3646 96.3828C16.1866 91.5318 15.0976 86.4828 15.0976 81.2358C15.0976 75.8898 16.2361 70.7418 18.5131 65.7918C20.7901 60.8418 23.9581 56.5848 28.0171 53.0208C32.1751 49.3578 36.9766 46.8333 42.4216 45.4473C43.5106 39.8043 45.7876 34.7553 49.2526 30.3003C52.8166 25.7463 57.1726 22.1823 62.3206 19.6083C67.4686 17.0343 72.9631 15.7473 78.8041 15.7473C83.7541 15.7473 88.4566 16.6878 92.9116 18.5688C97.3666 20.4498 101.327 23.0733 104.792 26.4393C108.554 25.1523 112.464 24.5088 116.523 24.5088C123.156 24.5088 129.294 26.1423 134.937 29.4093C140.58 32.6763 145.085 37.1313 148.451 42.7743C151.916 48.4173 153.648 54.7038 153.648 61.6338C153.648 64.5048 153.252 67.6233 152.46 70.9893C156.42 74.6523 159.489 78.9093 161.667 83.7603C163.845 88.5123 164.934 93.5118 164.934 98.7588C164.934 104.105 163.796 109.253 161.519 114.203C159.242 119.153 156.024 123.459 151.866 127.122C147.807 130.686 143.055 133.161 137.61 134.547C136.521 140.19 134.195 145.239 130.631 149.694C127.166 154.248 122.859 157.812 117.711 160.386C112.563 162.96 107.069 164.247 101.228 164.247ZM64.5481 145.685C69.4981 145.685 73.8046 144.645 77.4676 142.566L105.386 126.528C106.376 125.835 106.871 124.895 106.871 123.707V110.936L70.9336 131.577C68.7556 132.864 66.5776 132.864 64.3996 131.577L36.3331 115.391C36.3331 115.688 36.2836 116.034 36.1846 116.43C36.1846 116.826 36.1846 117.42 36.1846 118.212C36.1846 123.261 37.3726 127.914 39.7486 132.171C42.2236 136.329 45.6391 139.596 49.9951 141.972C54.3511 144.447 59.2021 145.685 64.5481 145.685ZM66.0331 121.479C66.6271 121.776 67.1716 121.925 67.6666 121.925C68.1616 121.925 68.6566 121.776 69.1516 121.479L80.2891 115.094L44.5006 94.3038C42.3226 93.0168 41.2336 91.0863 41.2336 88.5123V56.2878C36.2836 58.4658 32.3236 61.8318 29.3536 66.3858C26.3836 70.8408 24.8986 75.7908 24.8986 81.2358C24.8986 86.0868 26.1361 90.7398 28.6111 95.1948C31.0861 99.6498 34.3036 103.016 38.2636 105.293L66.0331 121.479ZM101.228 154.446C106.475 154.446 111.227 153.258 115.484 150.882C119.741 148.506 123.107 145.239 125.582 141.081C128.057 136.923 129.294 132.27 129.294 127.122V95.0463C129.294 93.8583 128.799 92.9673 127.809 92.3733L116.523 85.8393V127.271C116.523 129.845 115.434 131.775 113.256 133.062L85.1896 149.249C90.0406 152.714 95.3866 154.446 101.228 154.446ZM106.871 100.095V79.8993L90.09 70.3953L73.1611 79.8993V100.095L90.09 109.599L106.871 100.095ZM63.5086 52.7238C63.5086 50.1498 64.5976 48.2193 66.7756 46.9323L94.8421 30.7458C89.9911 27.2808 84.6451 25.5483 78.8041 25.5483C73.5571 25.5483 68.8051 26.7363 64.5481 29.1123C60.2911 31.4883 56.9251 34.7553 54.4501 38.9133C52.0741 43.0713 50.8861 47.7243 50.8861 52.8723V84.7998C50.8861 85.9878 51.3811 86.9283 52.3711 87.6213L63.5086 94.1553V52.7238ZM138.947 123.707C143.897 121.529 147.807 118.163 150.678 113.609C153.648 109.055 155.133 104.105 155.133 98.7588C155.133 93.9078 153.896 89.2548 151.421 84.7998C148.946 80.3448 145.728 76.9788 141.768 74.7018L113.999 58.6638C113.405 58.2678 112.86 58.1193 112.365 58.2183C111.87 58.2183 111.375 58.3668 110.88 58.6638L99.7426 64.9008L135.68 85.8393C136.769 86.4333 137.561 87.2253 138.056 88.2153C138.65 89.1063 138.947 90.1953 138.947 91.4823V123.707ZM109.098 48.2688C111.276 46.8828 113.454 46.8828 115.632 48.2688L143.847 64.7523C143.847 64.0593 143.847 63.1683 143.847 62.0793C143.847 57.3273 142.659 52.8228 140.283 48.5658C138.006 44.2098 134.69 40.7448 130.334 38.1708C126.077 35.5968 121.127 34.3098 115.484 34.3098C110.534 34.3098 106.227 35.3493 102.564 37.4283L74.6461 53.4663C73.6561 54.1593 73.1611 55.0998 73.1611 56.2878V69.0588L109.098 48.2688Z" }) });
}

// src/client/ClaudeSettings.tsx
var import_react2 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
function ClaudeSettings({ state, load: load5, login, loadModels, t }) {
  const [models, setModels] = (0, import_react2.useState)([]);
  const [enabled, setEnabled] = (0, import_react2.useState)(() => claudeEnabledModels());
  const [modelError, setModelError] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    if (state?.status === "idle") void load5?.();
    let cancelled = false;
    void loadModels?.().then((value) => {
      if (!cancelled) setModels(value);
    }).catch(() => {
      if (!cancelled) setModelError(true);
    });
    return () => {
      cancelled = true;
    };
  }, [load5, loadModels]);
  const checking = state?.status === "checking";
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliHint") }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: ProviderSettings_default.actions, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`, disabled: !login || checking, onClick: () => {
        void login?.();
      }, children: t("claudeCliLogin") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: ProviderSettings_default.action, disabled: !load5 || checking, onClick: () => {
        void load5?.();
      }, children: t(checking ? "providerChecking" : "claudeCliRefresh") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { children: "claude auth login" }),
    state?.loginStarted && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, role: "status", children: t("claudeCliLoginStarted") }),
    state?.errorCode && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: t(state.errorCode === "login-launch-failed" ? "claudeCliLoginFallback" : "claudeCliFailed") }),
    state?.status === "missing" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliMissing") }) : state?.status === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { children: [
        state.label ?? t("claudeCliCurrent"),
        state.plan && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: ProviderSettings_default.providerBadge, "data-status": "ready", children: state.plan })
      ] }),
      state.authMethod !== null && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: t("claudeCliAuthMethod", { method: state.authMethod }) }),
      state.authMethod !== null && !["claude.ai", "oauth_token"].includes(state.authMethod) && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliApiBilling") })
    ] }) : !checking && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliSignedOut") }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliQuotaUnavailable") }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: ProviderSettings_default.blockHeadRow, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("claudeCliModels") }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliModelsHint") }),
      modelError && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: t("claudeCliFailed") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: ProviderSettings_default.models, children: models.map((model) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: ProviderSettings_default.modelName, children: model.name }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: ProviderSettings_default.switch, title: t("modelToggle"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { type: "checkbox", "aria-label": model.name, checked: enabled?.has(model.id) ?? true, onChange: () => {
            const next = new Set(enabled ?? models.map((row) => row.id));
            if (next.has(model.id)) next.delete(model.id);
            else next.add(model.id);
            saveClaudeEnabledModels(next);
            setEnabled(next);
          } }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: ProviderSettings_default.switchSlider })
        ] })
      ] }, model.id)) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: ProviderSettings_default.note, children: t("claudeCliLimits") })
  ] });
}

// src/client/usage/CodexResetCredits.tsx
var import_react3 = require("react");

// dsh-provider-extension-css:src/client/usage/UsagePage.module.css
var cssText3 = '.dpe_page_ThdFMa{box-sizing:border-box;height:100%;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);padding:32px clamp(18px,4vw,64px) 48px;font-size:14px;overflow:auto}.dpe_page_ThdFMa h1{margin:0 0 8px;font-size:28px;font-weight:650}.dpe_page_ThdFMa h2{margin:0 0 12px;font-size:17px;font-weight:600}.dpe_page_ThdFMa h3{margin:0;font-size:14px}.dpe_page_ThdFMa p{color:var(--dsw-alias-label-secondary);margin:8px 0;font-size:13px;line-height:1.6}.dpe_page_ThdFMa small{color:var(--dsw-alias-label-secondary);line-height:1.5}.dpe_header_ThdFMa{justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px;display:flex}.dpe_page_ThdFMa button,.dpe_page_ThdFMa select,.dpe_page_ThdFMa input{font:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--usage-border,var(--dsw-alias-border-l1));border-radius:8px}.dpe_page_ThdFMa button{cursor:pointer;padding:7px 12px}.dpe_page_ThdFMa select{width:100%;min-height:34px;padding:5px 10px}.dpe_page_ThdFMa input{box-sizing:border-box;width:100px;padding:5px 8px}.dpe_page_ThdFMa button:disabled,.dpe_page_ThdFMa select:disabled,.dpe_page_ThdFMa input:disabled{opacity:.5;cursor:not-allowed}.dpe_page_ThdFMa button:where(:not(.dpe_heatCell_ThdFMa)):hover:not(:disabled){border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}.dpe_page_ThdFMa button:focus-visible,.dpe_page_ThdFMa select:focus-visible,.dpe_page_ThdFMa input:focus-visible,.dpe_page_ThdFMa summary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}.dpe_filters_ThdFMa{grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-bottom:24px;display:grid}.dpe_filters_ThdFMa label{color:var(--dsw-alias-label-secondary);gap:6px;font-size:12px;display:grid}@supports (appearance:base-select){.dpe_filters_ThdFMa select,.dpe_filters_ThdFMa select::picker(select){appearance:base-select}.dpe_filters_ThdFMa select{cursor:pointer;align-items:center;gap:8px;min-width:0}.dpe_filters_ThdFMa select::picker-icon{color:var(--dsw-alias-label-secondary)}.dpe_filters_ThdFMa select::picker(select){font:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--usage-border,var(--dsw-alias-border-l2));max-height:280px;box-shadow:none;border-radius:12px;margin-top:6px;padding:6px;overflow-y:auto}.dpe_filters_ThdFMa select option{color:var(--dsw-alias-label-primary);cursor:pointer;background:0 0;border-radius:6px;gap:10px;padding:8px 10px;font-size:14px}.dpe_filters_ThdFMa select option:hover,.dpe_filters_ThdFMa select option:focus-visible{background:var(--dsw-alias-bg-layer-2)}.dpe_filters_ThdFMa select option:focus-visible{outline:1px solid var(--dsw-alias-brand-primary);outline-offset:-1px}.dpe_filters_ThdFMa select option:checked{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1))}.dpe_filters_ThdFMa select option::checkmark{color:var(--dsw-alias-brand-primary)}}.dpe_cards_ThdFMa{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:20px;display:grid}.dpe_card_ThdFMa{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--usage-border,var(--dsw-alias-border-l1));border-radius:16px;flex-direction:column;gap:10px;padding:20px;display:flex}.dpe_card_ThdFMa>span{color:var(--dsw-alias-label-secondary)}.dpe_card_ThdFMa strong{font-variant-numeric:tabular-nums;font-size:28px;font-weight:600}.dpe_card_ThdFMa small{font-size:11px}.dpe_panel_ThdFMa{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--usage-border,var(--dsw-alias-border-l1));border-radius:16px;margin-bottom:20px;padding:22px}.dpe_sectionHeading_ThdFMa{justify-content:space-between;align-items:center;gap:12px;display:flex}.dpe_accountBalances_ThdFMa{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px;margin-top:16px;display:grid}.dpe_cardLayout_ThdFMa{margin-top:12px;font-size:12px}.dpe_cardLayout_ThdFMa summary{cursor:pointer;width:fit-content;padding:6px 0;font-weight:600}.dpe_cardLayout_ThdFMa summary>span{color:var(--dsw-alias-label-secondary);margin-left:8px;font-weight:400}.dpe_cardLayoutBody_ThdFMa{border:1px solid var(--usage-border,var(--dsw-alias-border-l1));background:var(--dsw-alias-bg-layer-2);border-radius:10px;margin-top:8px;padding:12px 14px}.dpe_cardLayoutBody_ThdFMa>p{margin-top:0}.dpe_cardChoices_ThdFMa{grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:8px 20px;margin-bottom:12px;display:grid}.dpe_cardChoice_ThdFMa{justify-content:space-between;align-items:center;gap:8px;min-width:0;display:flex}.dpe_cardChoice_ThdFMa label{overflow-wrap:anywhere;cursor:pointer;align-items:center;gap:8px;line-height:1.5;display:flex}.dpe_page_ThdFMa .dpe_cardChoice_ThdFMa input{width:14px;height:14px;accent-color:var(--dsw-alias-brand-primary);flex:none;margin:0}.dpe_cardChoiceMoves_ThdFMa{flex:none;gap:4px;display:flex}.dpe_page_ThdFMa .dpe_cardChoiceMoves_ThdFMa button{width:28px;height:28px;padding:0}.dpe_cardSlot_ThdFMa{border-radius:12px;min-width:0;position:relative}.dpe_cardSlot_ThdFMa>section{box-sizing:border-box;height:100%}.dpe_cardSlot_ThdFMa .dpe_accountHeading_ThdFMa{padding-right:48px}.dpe_cardSlot_ThdFMa[data-dragging=true]{opacity:.55}.dpe_cardSlot_ThdFMa[data-drop-target=true]{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}.dpe_cardTools_ThdFMa{z-index:1;gap:2px;display:flex;position:absolute;top:13px;right:7px}.dpe_page_ThdFMa .dpe_cardTools_ThdFMa button{width:25px;height:26px;color:var(--dsw-alias-label-secondary);background:0 0;border:0;border-radius:5px;justify-content:center;align-items:center;padding:0;display:inline-flex}.dpe_page_ThdFMa .dpe_cardTools_ThdFMa button:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}.dpe_page_ThdFMa .dpe_cardTools_ThdFMa .dpe_cardGrip_ThdFMa{cursor:grab}.dpe_page_ThdFMa .dpe_cardTools_ThdFMa .dpe_cardGrip_ThdFMa:active{cursor:grabbing}.dpe_layoutAnnouncement_ThdFMa{clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;padding:0;position:absolute;overflow:hidden}.dpe_noCards_ThdFMa{padding:16px 0}.dpe_accountBalanceCard_ThdFMa{--account-brand:var(--dsw-alias-label-secondary);background:color-mix(in srgb, var(--account-brand) 8%, var(--dsw-alias-bg-layer-2));border:1px solid color-mix(in srgb, var(--account-brand) 35%, var(--usage-border,var(--dsw-alias-border-l1)));border-radius:12px;min-width:0;padding:18px;position:relative;overflow:hidden}.dpe_accountBalanceCard_ThdFMa[data-provider=deepseek]{--account-brand:#4d6bfe}.dpe_accountBalanceCard_ThdFMa[data-provider=openai-codex]{--account-brand:#10a37f}.dpe_accountBalanceCard_ThdFMa[data-provider=google-antigravity]{--account-brand:#3186ff;--account-stripe:linear-gradient(90deg, #00b95c, #ffee48, #fc413d, #3186ff)}.dpe_accountBalanceCard_ThdFMa[data-provider=opencode-go]{--account-brand:var(--dsw-alias-label-primary)}.dpe_accountBalanceCard_ThdFMa[data-provider=anthropic-claude-cli]{--account-brand:#d97757}.dpe_accountBalanceCard_ThdFMa:before{content:"";background:var(--account-stripe,var(--account-brand));height:3px;position:absolute;top:0;left:0;right:0}.dpe_accountBalanceCard_ThdFMa h3{color:color-mix(in srgb, var(--account-brand) 45%, var(--dsw-alias-label-primary));align-items:center;gap:8px;font-size:15px;font-weight:650;display:inline-flex}.dpe_accountBalanceCard_ThdFMa h3:before{content:"";background:var(--account-stripe,var(--account-brand));border-radius:50%;flex:none;width:9px;height:9px}.dpe_accountHeading_ThdFMa{flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:4px;display:flex}.dpe_accountBadge_ThdFMa{border:1px solid var(--usage-border,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-secondary);border-radius:6px;padding:3px 7px;font-size:11px}.dpe_accountBalanceCard_ThdFMa>p{margin:2px 0;font-size:12px}.dpe_accountBalanceCard_ThdFMa>p.dpe_accountLabel_ThdFMa{color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;font-size:13px}.dpe_accountBalanceCard_ThdFMa>p.dpe_subscriptionLine_ThdFMa{color:color-mix(in srgb, var(--account-brand) 35%, var(--dsw-alias-label-primary));font-variant-numeric:tabular-nums}.dpe_accountBalanceCard_ThdFMa>small{margin-top:3px;font-size:11px;display:block}.dpe_accountBalanceCard_ThdFMa p strong{color:var(--dsw-alias-label-primary)}.dpe_quotaWindow_ThdFMa{margin:15px 0 4px}.dpe_quotaHeading_ThdFMa{justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:7px;display:flex}.dpe_quotaHeading_ThdFMa span{color:var(--dsw-alias-label-secondary);font-size:12px}.dpe_quotaHeading_ThdFMa strong{font-variant-numeric:tabular-nums}.dpe_page_ThdFMa .dpe_quotaWindow_ThdFMa progress{appearance:none;background:color-mix(in srgb, var(--account-brand) 12%, var(--dsw-alias-bg-layer-2));width:100%;height:6px;accent-color:var(--account-brand);border:0;border-radius:99px;margin-bottom:6px;display:block;overflow:hidden}.dpe_quotaWindow_ThdFMa progress::-webkit-progress-bar{background:0 0}.dpe_quotaWindow_ThdFMa progress::-webkit-progress-value{background:var(--account-brand);border-radius:99px}.dpe_quotaWindow_ThdFMa progress::-moz-progress-bar{background:var(--account-brand);border-radius:99px}.dpe_quotaWindow_ThdFMa small{font-size:11px}.dpe_quotaNote_ThdFMa{margin-top:6px;display:block}.dpe_resetCredits_ThdFMa{box-sizing:border-box;width:100%;min-width:0;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:10px;margin-top:16px;font-size:12px;overflow:hidden}.dpe_resetCredits_ThdFMa button{font:inherit;cursor:pointer;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:7px;padding:7px 11px;line-height:1.4}.dpe_resetCredits_ThdFMa button:hover:not(:disabled){border-color:var(--dsw-alias-border-l2)}.dpe_resetCredits_ThdFMa button:disabled{opacity:.5;cursor:not-allowed}.dpe_resetCredits_ThdFMa button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}.dpe_resetCredits_ThdFMa .dpe_resetToggle_ThdFMa{text-align:left;background:0 0;border:0;border-radius:0;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:12px 14px;display:flex}.dpe_resetCredits_ThdFMa .dpe_resetToggle_ThdFMa:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}.dpe_resetCredits_ThdFMa .dpe_resetToggle_ThdFMa:focus-visible{outline-offset:-3px}.dpe_resetHeading_ThdFMa{align-items:center;gap:8px;font-size:13px;font-weight:600;display:inline-flex}.dpe_resetCount_ThdFMa{box-sizing:border-box;font-variant-numeric:tabular-nums;background:var(--dsw-alias-bg-layer-2);min-width:22px;height:20px;color:var(--dsw-alias-label-secondary);border-radius:5px;place-items:center;padding:0 5px;font-size:11px;display:inline-grid}.dpe_resetToggleHint_ThdFMa{color:var(--dsw-alias-label-secondary);flex:none;align-items:center;gap:8px;font-size:11px;display:inline-flex}.dpe_resetDetails_ThdFMa{border-top:1px solid var(--dsw-alias-border-l1);padding:12px 14px 14px}.dpe_resetDetails_ThdFMa p{color:var(--dsw-alias-label-secondary);margin:0 0 12px;font-size:12px;line-height:1.65}.dpe_resetProgress_ThdFMa{color:var(--dsw-alias-label-secondary);margin-bottom:10px;display:block}.dpe_resetList_ThdFMa{gap:8px;display:grid}.dpe_resetCredit_ThdFMa{background:var(--dsw-alias-bg-layer-2);border-radius:8px;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:10px;padding:11px 12px;display:grid}.dpe_resetNumber_ThdFMa{border:1px solid var(--dsw-alias-border-l1);width:24px;height:24px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;border-radius:6px;place-items:center;font-size:11px;display:grid}.dpe_resetCreditBody_ThdFMa{overflow-wrap:anywhere;min-width:0}.dpe_resetCreditTitle_ThdFMa{flex-wrap:wrap;align-items:baseline;gap:7px;display:flex}.dpe_resetCreditTitle_ThdFMa strong{font-size:12px;font-weight:600;line-height:1.5}.dpe_resetEarliest_ThdFMa{color:var(--dsw-alias-brand-primary);font-size:10px}.dpe_resetCredit_ThdFMa small,.dpe_resetSelected_ThdFMa small{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;margin-top:4px;font-size:11px;line-height:1.5;display:block}.dpe_resetCredit_ThdFMa button{white-space:nowrap}.dpe_resetConfirmation_ThdFMa h4{outline:none;margin:0 0 12px;font-size:13px;font-weight:600}.dpe_resetSelected_ThdFMa{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);overflow-wrap:anywhere;border-radius:8px;gap:4px;margin-bottom:12px;padding:12px;display:grid}.dpe_resetSelected_ThdFMa>span{color:var(--dsw-alias-label-secondary);font-size:11px}.dpe_resetSelected_ThdFMa>strong{font-size:12px;font-weight:600}.dpe_resetSelected_ThdFMa small{margin-top:0}.dpe_resetConfirmation_ThdFMa label{cursor:pointer;align-items:flex-start;gap:8px;line-height:1.6;display:flex}.dpe_resetCredits_ThdFMa .dpe_resetConfirmation_ThdFMa input{width:14px;height:14px;accent-color:var(--dsw-alias-brand-primary);flex:none;margin:3px 0 0;padding:0}.dpe_resetActions_ThdFMa{flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:14px;display:flex}.dpe_resetCredits_ThdFMa .dpe_resetPrimary_ThdFMa{border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1));background:color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-2))}.dpe_resetCredits_ThdFMa .dpe_resetPrimary_ThdFMa:hover:not(:disabled){background:color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, var(--dsw-alias-bg-layer-2))}.dpe_resetNotice_ThdFMa{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;margin-bottom:12px;padding:10px 12px}.dpe_resetNotice_ThdFMa p{margin:0}.dpe_resetNotice_ThdFMa button{margin-top:8px}.dpe_resetDetails_ThdFMa .dpe_resetResult_ThdFMa{background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);border-radius:8px;padding:10px 12px}@media (width<=480px){.dpe_resetCredit_ThdFMa{grid-template-columns:minmax(0,1fr) auto;padding:10px}.dpe_resetNumber_ThdFMa{display:none}.dpe_resetDetails_ThdFMa{padding:10px}}.dpe_balance_ThdFMa{flex-wrap:wrap;gap:16px 36px;margin:14px 0 12px;display:flex}.dpe_balance_ThdFMa>div,.dpe_metricGrid_ThdFMa>div{flex-direction:column;gap:8px;display:flex}.dpe_balance_ThdFMa span,.dpe_metricGrid_ThdFMa span{color:var(--dsw-alias-label-secondary);font-size:12px}.dpe_balance_ThdFMa strong{font-variant-numeric:tabular-nums;font-size:24px;font-weight:650}.dpe_heatScroll_ThdFMa{width:100%;padding:8px 0}.dpe_heatCalendar_ThdFMa{width:100%;position:relative}.dpe_heatmap_ThdFMa{grid-template-rows:repeat(7,20px);grid-auto-flow:column;justify-content:space-between;gap:4px;width:100%;display:grid}.dpe_page_ThdFMa .dpe_heatCell_ThdFMa{box-sizing:border-box;aspect-ratio:1;background:var(--dsw-alias-bg-layer-2);border:0;border-radius:3px;width:20px;min-width:0;height:20px;min-height:0;padding:0}.dpe_heatDates_ThdFMa{color:var(--dsw-alias-label-secondary);justify-content:space-between;gap:12px;margin-top:10px;font-size:11px;display:flex}.dpe_page_ThdFMa .dpe_heatCell_ThdFMa[data-level="1"]{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-bg-layer-2))}.dpe_page_ThdFMa .dpe_heatCell_ThdFMa[data-level="2"]{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-bg-layer-2))}.dpe_page_ThdFMa .dpe_heatCell_ThdFMa[data-level="3"]{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 70%, var(--dsw-alias-bg-layer-2))}.dpe_page_ThdFMa .dpe_heatCell_ThdFMa[data-level="4"]{background:var(--dsw-alias-brand-primary)}.dpe_page_ThdFMa .dpe_heatCell_ThdFMa[data-active=true]{outline:2px solid var(--dsw-alias-label-primary);outline-offset:1px}.dpe_inlineMetrics_ThdFMa{color:var(--dsw-alias-label-secondary);flex-wrap:wrap;gap:10px 24px;font-size:12px;line-height:1.8;display:flex}.dpe_heatCalendar_ThdFMa .dpe_heatTooltip_ThdFMa{z-index:2;pointer-events:auto;background:var(--dsw-alias-bg-overlay);box-shadow:0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent)}.dpe_heatTooltip_ThdFMa[data-above=true]{transform:translateY(-100%)}.dpe_heatTooltip_ThdFMa dd{text-align:right;overflow-wrap:anywhere;max-width:65%}.dpe_trendWrap_ThdFMa{position:relative}.dpe_trend_ThdFMa{width:100%;height:auto;color:var(--dsw-alias-brand-primary);display:block}.dpe_trend_ThdFMa:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;border-radius:8px}.dpe_trendGuide_ThdFMa{pointer-events:none}.dpe_crosshair_ThdFMa{stroke:var(--dsw-alias-label-secondary);stroke-width:1px;stroke-dasharray:4 4}.dpe_trend_ThdFMa .dpe_activePoint_ThdFMa{fill:var(--dsw-alias-bg-layer-1);stroke:var(--dsw-alias-brand-primary);stroke-width:2px}.dpe_axisDate_ThdFMa{fill:var(--dsw-alias-bg-layer-2);stroke:var(--usage-border,var(--dsw-alias-border-l1))}.dpe_trendTooltip_ThdFMa{z-index:1;box-sizing:border-box;border:1px solid var(--usage-border,var(--dsw-alias-border-l2));background:var(--dsw-alias-bg-layer-1);width:220px;max-width:calc(100% - 16px);color:var(--dsw-alias-label-primary);pointer-events:none;border-radius:10px;padding:12px;font-size:12px;position:absolute;top:12px}.dpe_trendTooltip_ThdFMa strong{margin-bottom:10px;display:block}.dpe_trendTooltip_ThdFMa dl{margin:0}.dpe_trendTooltip_ThdFMa dl>div{justify-content:space-between;gap:12px;margin:5px 0;display:flex}.dpe_trendTooltip_ThdFMa dt{color:var(--dsw-alias-label-secondary)}.dpe_trendTooltip_ThdFMa dd{font-variant-numeric:tabular-nums;margin:0}.dpe_trendTooltip_ThdFMa small{margin-top:8px;display:block}.dpe_trend_ThdFMa text{fill:var(--dsw-alias-label-secondary);font-size:11px}.dpe_trend_ThdFMa circle{fill:var(--dsw-alias-brand-primary)}.dpe_gridLine_ThdFMa{stroke:var(--usage-border,var(--dsw-alias-border-l1));stroke-dasharray:4 4}.dpe_line_ThdFMa{stroke:var(--dsw-alias-brand-primary);stroke-width:2px;stroke-linejoin:round}.dpe_metricGrid_ThdFMa{grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:22px;display:grid}.dpe_metricGrid_ThdFMa strong{font-variant-numeric:tabular-nums;font-size:19px;font-weight:600}.dpe_cost_ThdFMa{font-variant-numeric:tabular-nums;font-size:24px}.dpe_tabs_ThdFMa{flex-wrap:wrap;gap:6px;margin-bottom:14px;display:flex}.dpe_tabs_ThdFMa button[aria-pressed=true]{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}.dpe_tableScroll_ThdFMa{overflow-x:auto}.dpe_page_ThdFMa table{border-collapse:collapse;text-align:left;width:100%;font-size:13px}.dpe_page_ThdFMa th,.dpe_page_ThdFMa td{border-bottom:1px solid var(--usage-border,var(--dsw-alias-border-l1));padding:12px 10px}.dpe_page_ThdFMa thead th{color:var(--dsw-alias-label-secondary);white-space:nowrap;font-weight:500}.dpe_page_ThdFMa tbody th{overflow-wrap:anywhere;max-width:420px;font-weight:400}.dpe_page_ThdFMa td{font-variant-numeric:tabular-nums}.dpe_rowDetail_ThdFMa{overflow-wrap:anywhere;margin-top:4px;font-size:11px;display:block}.dpe_pagination_ThdFMa{justify-content:flex-end;align-items:center;gap:12px;margin-top:16px;font-size:12px;display:flex}.dpe_error_ThdFMa{color:var(--dsw-alias-state-error-primary);padding:12px 0}.dpe_page_ThdFMa .dpe_warning_ThdFMa,.dpe_page_ThdFMa .dpe_warning_ThdFMa p{color:var(--dsw-alias-state-warn-primary)}.dpe_page_ThdFMa summary{cursor:pointer;font-weight:600}.dpe_page_ThdFMa progress{width:min(100%,400px);accent-color:var(--dsw-alias-brand-primary)}.dpe_srOnly_ThdFMa{clip:rect(0, 0, 0, 0);white-space:nowrap;width:1px;height:1px;padding:0;position:absolute;overflow:hidden}body:not([data-ds-dark-theme]) .dpe_page_ThdFMa{--usage-border:color-mix(in srgb, var(--dsw-alias-label-primary) 16%, var(--dsw-alias-bg-base))}body:not([data-ds-dark-theme]) .dpe_card_ThdFMa,body:not([data-ds-dark-theme]) .dpe_panel_ThdFMa{background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 98%, var(--dsw-alias-label-primary))}body:not([data-ds-dark-theme]) .dpe_heatCell_ThdFMa[data-level="0"]{background:color-mix(in srgb, var(--dsw-alias-label-primary) 9%, var(--dsw-alias-bg-base))}@media (width<=900px){.dpe_filters_ThdFMa{grid-template-columns:repeat(3,minmax(0,1fr))}.dpe_cards_ThdFMa{grid-template-columns:repeat(2,minmax(0,1fr))}.dpe_sectionHeading_ThdFMa{flex-direction:column;align-items:flex-start}}@media (width<=540px){.dpe_page_ThdFMa{padding:20px 14px 32px}.dpe_filters_ThdFMa{grid-template-columns:repeat(2,minmax(0,1fr))}.dpe_panel_ThdFMa{padding:16px}.dpe_card_ThdFMa{padding:14px}.dpe_card_ThdFMa strong{font-size:24px}}';
var UsagePage_default = { "accountBadge": "dpe_accountBadge_ThdFMa", "accountBalanceCard": "dpe_accountBalanceCard_ThdFMa", "accountBalances": "dpe_accountBalances_ThdFMa", "accountHeading": "dpe_accountHeading_ThdFMa", "accountLabel": "dpe_accountLabel_ThdFMa", "activePoint": "dpe_activePoint_ThdFMa", "axisDate": "dpe_axisDate_ThdFMa", "balance": "dpe_balance_ThdFMa", "card": "dpe_card_ThdFMa", "cardChoice": "dpe_cardChoice_ThdFMa", "cardChoiceMoves": "dpe_cardChoiceMoves_ThdFMa", "cardChoices": "dpe_cardChoices_ThdFMa", "cardGrip": "dpe_cardGrip_ThdFMa", "cardLayout": "dpe_cardLayout_ThdFMa", "cardLayoutBody": "dpe_cardLayoutBody_ThdFMa", "cardSlot": "dpe_cardSlot_ThdFMa", "cardTools": "dpe_cardTools_ThdFMa", "cards": "dpe_cards_ThdFMa", "cost": "dpe_cost_ThdFMa", "crosshair": "dpe_crosshair_ThdFMa", "error": "dpe_error_ThdFMa", "filters": "dpe_filters_ThdFMa", "gridLine": "dpe_gridLine_ThdFMa", "header": "dpe_header_ThdFMa", "heatCalendar": "dpe_heatCalendar_ThdFMa", "heatCell": "dpe_heatCell_ThdFMa", "heatDates": "dpe_heatDates_ThdFMa", "heatScroll": "dpe_heatScroll_ThdFMa", "heatTooltip": "dpe_heatTooltip_ThdFMa", "heatmap": "dpe_heatmap_ThdFMa", "inlineMetrics": "dpe_inlineMetrics_ThdFMa", "layoutAnnouncement": "dpe_layoutAnnouncement_ThdFMa", "line": "dpe_line_ThdFMa", "metricGrid": "dpe_metricGrid_ThdFMa", "noCards": "dpe_noCards_ThdFMa", "page": "dpe_page_ThdFMa", "pagination": "dpe_pagination_ThdFMa", "panel": "dpe_panel_ThdFMa", "quotaHeading": "dpe_quotaHeading_ThdFMa", "quotaNote": "dpe_quotaNote_ThdFMa", "quotaWindow": "dpe_quotaWindow_ThdFMa", "resetActions": "dpe_resetActions_ThdFMa", "resetConfirmation": "dpe_resetConfirmation_ThdFMa", "resetCount": "dpe_resetCount_ThdFMa", "resetCredit": "dpe_resetCredit_ThdFMa", "resetCreditBody": "dpe_resetCreditBody_ThdFMa", "resetCreditTitle": "dpe_resetCreditTitle_ThdFMa", "resetCredits": "dpe_resetCredits_ThdFMa", "resetDetails": "dpe_resetDetails_ThdFMa", "resetEarliest": "dpe_resetEarliest_ThdFMa", "resetHeading": "dpe_resetHeading_ThdFMa", "resetList": "dpe_resetList_ThdFMa", "resetNotice": "dpe_resetNotice_ThdFMa", "resetNumber": "dpe_resetNumber_ThdFMa", "resetPrimary": "dpe_resetPrimary_ThdFMa", "resetProgress": "dpe_resetProgress_ThdFMa", "resetResult": "dpe_resetResult_ThdFMa", "resetSelected": "dpe_resetSelected_ThdFMa", "resetToggle": "dpe_resetToggle_ThdFMa", "resetToggleHint": "dpe_resetToggleHint_ThdFMa", "rowDetail": "dpe_rowDetail_ThdFMa", "sectionHeading": "dpe_sectionHeading_ThdFMa", "srOnly": "dpe_srOnly_ThdFMa", "subscriptionLine": "dpe_subscriptionLine_ThdFMa", "tableScroll": "dpe_tableScroll_ThdFMa", "tabs": "dpe_tabs_ThdFMa", "trend": "dpe_trend_ThdFMa", "trendGuide": "dpe_trendGuide_ThdFMa", "trendTooltip": "dpe_trendTooltip_ThdFMa", "trendWrap": "dpe_trendWrap_ThdFMa", "warning": "dpe_warning_ThdFMa" };

// src/client/usage/CodexResetCredits.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var validTime = (value) => typeof value === "number" && value > 0 && Number.isFinite(new Date(value).getTime());
var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function detailsOf(value) {
  if (!object(value) || !Number.isSafeInteger(value.availableCount) || value.availableCount < 0 || !Array.isArray(value.credits) || value.credits.length > 64) throw Error("Invalid reset details");
  const credits = value.credits.map((credit) => {
    if (!object(credit) || typeof credit.ref !== "string" || !credit.ref || credit.ref.length > 512 || credit.name !== void 0 && (typeof credit.name !== "string" || credit.name.length > 240) || credit.expiresAt !== void 0 && !validTime(credit.expiresAt)) throw Error("Invalid reset credit");
    return { ref: credit.ref, ...typeof credit.name === "string" ? { name: credit.name } : {}, ...validTime(credit.expiresAt) ? { expiresAt: credit.expiresAt } : {} };
  });
  return { availableCount: value.availableCount, credits };
}
function CodexResetCredits({ rpc, accountId, label, availableCount, t, locale, onReset }) {
  const [open, setOpen] = (0, import_react3.useState)(false);
  const [details, setDetails] = (0, import_react3.useState)(null);
  const [challenge, setChallenge] = (0, import_react3.useState)(null);
  const [selected, setSelected] = (0, import_react3.useState)(null);
  const [acknowledged, setAcknowledged] = (0, import_react3.useState)(false);
  const [pending, setPending] = (0, import_react3.useState)(false);
  const [error, setError] = (0, import_react3.useState)(false);
  const [result, setResult] = (0, import_react3.useState)(null);
  const [now, setNow] = (0, import_react3.useState)(Date.now);
  const detailsId = (0, import_react3.useId)();
  const confirmationTitle = (0, import_react3.useRef)(null);
  const toggle = (0, import_react3.useRef)(null);
  const request = (0, import_react3.useRef)(null);
  const busy = (0, import_react3.useRef)(false);
  const mounted = (0, import_react3.useRef)(true);
  (0, import_react3.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, [rpc, accountId]);
  (0, import_react3.useEffect)(() => {
    if (!challenge) return;
    setNow(Date.now());
    confirmationTitle.current?.focus();
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= challenge.expiresAt) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [challenge]);
  const call3 = async (endpoint, payload, signal) => {
    const response = await rpc.call("/api", `codex-subscription/reset-credit/${endpoint}`, { id: accountId, ...payload }, signal);
    if (!response.ok) throw Error(response.error.message);
    return response.value;
  };
  const operate = async (action) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError(false);
    const controller = new AbortController();
    request.current = controller;
    try {
      await action(controller.signal);
    } catch {
      if (mounted.current && !controller.signal.aborted) setError(true);
    } finally {
      busy.current = false;
      if (mounted.current && !controller.signal.aborted) setPending(false);
    }
  };
  const inspect = () => operate(async (signal) => {
    const value = detailsOf(await call3("inspect", {}, signal));
    if (!signal.aborted && mounted.current) setDetails(value);
  });
  const prepare = (credit) => operate(async (signal) => {
    const value = await call3("prepare", { creditRef: credit.ref }, signal);
    if (!object(value) || typeof value.challengeId !== "string" || !value.challengeId || value.challengeId.length > 512 || !validTime(value.readyAt) || !validTime(value.expiresAt) || value.expiresAt <= value.readyAt) throw Error("Invalid reset challenge");
    if (!signal.aborted && mounted.current) {
      setChallenge({ challengeId: value.challengeId, readyAt: value.readyAt, expiresAt: value.expiresAt, ...validTime(value.creditExpiresAt) ? { creditExpiresAt: value.creditExpiresAt } : {} });
      setSelected(credit);
      setAcknowledged(false);
      setResult(null);
      setNow(Date.now());
    }
  });
  const consume = () => {
    if (!challenge || !acknowledged || Date.now() < challenge.readyAt || Date.now() >= challenge.expiresAt) return;
    const confirmed = challenge;
    void operate(async (signal) => {
      const value = await call3("consume", { challengeId: confirmed.challengeId, acknowledged: true }, signal);
      if (!object(value) || !["reset", "nothing_to_reset", "no_credit", "already_redeemed"].includes(String(value.code))) throw Error("Uncertain reset response");
      if (signal.aborted || !mounted.current) return;
      setChallenge(null);
      setSelected(null);
      setAcknowledged(false);
      setDetails(null);
      setResult({ reset: "resetSuccess", nothing_to_reset: "resetNothing", no_credit: "resetNoCredit", already_redeemed: "resetAlreadyUsed" }[value.code]);
      try {
        await onReset?.();
      } catch {
      }
      try {
        const next = detailsOf(await call3("inspect", {}, signal));
        if (!signal.aborted && mounted.current) setDetails(next);
      } catch {
        if (!signal.aborted && mounted.current) setError(true);
      }
    });
  };
  const format = (time) => validTime(time) ? t("resetExpires", { time: new Date(time).toLocaleString(locale) }) : t("resetExpiryUnknown");
  const creditTitle = (credit, index = 0) => credit.name && /^Full reset \(Weekly\s*\+\s*5\s*hr\)$/i.test(credit.name) ? t("resetFullQuota") : credit.name ?? t("resetCreditName", { index: index + 1 });
  const earliestRef = [...details?.credits ?? []].filter((credit) => credit.expiresAt !== void 0 && credit.expiresAt > Date.now()).sort((a, b) => a.expiresAt - b.expiresAt)[0]?.ref;
  const expired = !!challenge && now >= challenge.expiresAt;
  const seconds = challenge ? Math.max(0, Math.ceil((challenge.readyAt - now) / 1e3)) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetCredits, "data-open": open, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { ref: toggle, type: "button", className: UsagePage_default.resetToggle, disabled: pending, "aria-expanded": open, "aria-controls": detailsId, "aria-label": t("resetShow", { count: details?.availableCount ?? availableCount }), onClick: () => {
      if (open) setOpen(false);
      else {
        setOpen(true);
        if (!challenge) void inspect();
      }
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: UsagePage_default.resetHeading, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("resetSectionTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: UsagePage_default.resetCount, children: details?.availableCount ?? availableCount })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: UsagePage_default.resetToggleHint, children: [
        t(open ? "resetCollapse" : "resetExpand"),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.5", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: open ? "m4 10 4-4 4 4" : "m4 6 4 4 4-4" }) })
      ] })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { id: detailsId, className: UsagePage_default.resetDetails, role: "group", "aria-label": t("resetForAccount", { name: label }), "aria-busy": pending, children: [
      pending && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { className: UsagePage_default.resetProgress, role: "status", children: t("resetPending") }),
      error && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetNotice, role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t(challenge ? "resetUncertain" : "resetFailed") }),
        !challenge && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", disabled: pending, onClick: () => {
          void inspect();
        }, children: t("retry") })
      ] }),
      result && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: UsagePage_default.resetResult, role: "status", children: t(result) }),
      !challenge && details && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        details.credits.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("resetNoCredit") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: UsagePage_default.resetList, children: details.credits.map((credit, index) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetCredit, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: UsagePage_default.resetNumber, "aria-hidden": "true", children: index + 1 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetCreditBody, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetCreditTitle, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { title: credit.name, children: creditTitle(credit, index) }),
              details.credits.length > 1 && earliestRef === credit.ref && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: UsagePage_default.resetEarliest, children: t("resetEarliest") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: format(credit.expiresAt) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", disabled: pending || credit.expiresAt !== void 0 && credit.expiresAt <= Date.now(), onClick: () => {
            void prepare(credit);
          }, children: credit.expiresAt !== void 0 && credit.expiresAt <= Date.now() ? t("resetExpiredCredit") : t("resetUse") })
        ] }, credit.ref)) })
      ] }),
      challenge && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetConfirmation, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h4", { ref: confirmationTitle, tabIndex: -1, children: t("resetConfirmTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetSelected, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("resetSelection", { name: label }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { title: selected?.name, children: selected ? creditTitle(selected, details?.credits.findIndex((credit) => credit.ref === selected.ref) ?? 0) : t("resetCreditName", { index: 1 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: format(challenge.creditExpiresAt ?? selected?.expiresAt) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("resetWarning") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: acknowledged, disabled: pending || expired, onChange: (event) => setAcknowledged(event.target.checked) }),
          t("resetAcknowledge")
        ] }),
        expired && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: UsagePage_default.resetNotice, role: "status", children: t("resetConfirmationExpired") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: UsagePage_default.resetActions, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", disabled: pending, onClick: () => {
            setChallenge(null);
            setSelected(null);
            setAcknowledged(false);
            setError(false);
            toggle.current?.focus();
            void inspect();
          }, children: t("resetCancel") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: UsagePage_default.resetPrimary, disabled: pending || !acknowledged || seconds > 0 || expired, onClick: consume, children: seconds > 0 ? t("resetWait", { seconds }) : t("resetConfirm") })
        ] })
      ] })
    ] })
  ] });
}

// src/client/CodexSelectSetting.tsx
var import_react5 = require("react");

// src/client/SettingsDropdown.tsx
var import_react4 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
function SettingsDropdown({ label, value, choices: choices5, labels: labels3, disabled, allowReselect, onChange }) {
  const id = (0, import_react4.useId)(), root = (0, import_react4.useRef)(null), trigger = (0, import_react4.useRef)(null), menu = (0, import_react4.useRef)(null);
  const [open, setOpen] = (0, import_react4.useState)(false);
  const close = (focus = false) => {
    setOpen(false);
    if (focus) trigger.current?.focus();
  };
  (0, import_react4.useEffect)(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  (0, import_react4.useLayoutEffect)(() => {
    if (!open || !menu.current || !trigger.current) return;
    const list = menu.current, rect = trigger.current.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 150), window.innerWidth - 16);
    const height = Math.min(choices5.length * 36 + 12, window.innerHeight - 16);
    const below = window.innerHeight - rect.bottom - 8;
    Object.assign(list.style, { width: `${width}px`, left: `${Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))}px`, top: `${Math.max(8, below >= height ? rect.bottom + 4 : rect.top - height - 4)}px`, maxHeight: `${height}px` });
    list.setAttribute("popover", "manual");
    list.showPopover?.();
    list.querySelector('[aria-selected="true"]')?.focus();
    return () => {
      list.hidePopover?.();
    };
  }, [open, choices5.length]);
  (0, import_react4.useEffect)(() => {
    if (!open) return;
    const outside = (event) => {
      if (!root.current?.contains(event.target)) close();
    };
    const scroll = (event) => {
      const target = event.target;
      if (!(target instanceof Node) || !menu.current?.contains(target)) close();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", scroll);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", scroll);
    };
  }, [open]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: ProviderSettings_default.settingDropdown, ref: root, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "button",
      {
        ref: trigger,
        type: "button",
        role: "combobox",
        "aria-label": label,
        "aria-haspopup": "listbox",
        "aria-controls": id,
        "aria-expanded": open,
        value,
        "aria-valuetext": labels3[choices5.indexOf(value)] ?? value,
        disabled,
        className: ProviderSettings_default.settingTrigger,
        onClick: () => setOpen((previous) => !previous),
        onKeyDown: (event) => {
          if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
          }
        },
        children: [
          labels3[choices5.indexOf(value)] ?? value,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "m4 6 4 4 4-4", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) })
        ]
      }
    ),
    open && !disabled && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      "div",
      {
        ref: menu,
        id,
        role: "listbox",
        "aria-label": label,
        className: ProviderSettings_default.settingMenu,
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close(true);
            return;
          }
          if (event.key === "Tab") {
            close(true);
            return;
          }
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const items = [...event.currentTarget.querySelectorAll('[role="option"]')];
          const index = items.indexOf(document.activeElement);
          const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
          items[next]?.focus();
        },
        children: choices5.map((choice, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "button",
          {
            type: "button",
            role: "option",
            "aria-selected": choice === value,
            className: ProviderSettings_default.settingOption,
            onClick: () => {
              close(true);
              if (allowReselect || choice !== value) onChange(choice);
            },
            children: [
              labels3[index],
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { "aria-hidden": "true", children: choice === value ? "✓" : "" })
            ]
          },
          choice
        ))
      }
    )
  ] });
}

// src/client/CodexSelectSetting.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function CodexSelectSetting({ rpc, subscribe, t, choices: choices5, initialChoices = choices5, labels: labels3, title, hint, savedLabel, load: load5 }) {
  const [view, setView] = (0, import_react5.useState)(null);
  const [revision, setRevision] = (0, import_react5.useState)(0);
  const [reading, setReading] = (0, import_react5.useState)(true);
  const [pending, setPending] = (0, import_react5.useState)(false);
  const [saved, setSaved] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)(null);
  const saving = (0, import_react5.useRef)(false), mounted = (0, import_react5.useRef)(true);
  (0, import_react5.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  (0, import_react5.useEffect)(() => subscribe?.(() => setRevision((value) => value + 1)), [subscribe]);
  (0, import_react5.useEffect)(() => {
    if (saving.current) return;
    const abort = new AbortController();
    setReading(true);
    void load5(rpc, void 0, abort.signal).then((value) => {
      if (!abort.signal.aborted) {
        setView(value);
        setError(null);
        setSaved(false);
      }
    }).catch((reason) => {
      if (!abort.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
    }).finally(() => {
      if (!abort.signal.aborted) setReading(false);
    });
    return () => {
      abort.abort();
    };
  }, [rpc, revision, load5]);
  const visibleChoices = view?.choices ?? initialChoices;
  const save = async (value) => {
    if (reading || saving.current || !view?.writable || value === (view.savedValue ?? view.value)) return;
    saving.current = true;
    setPending(true);
    setSaved(false);
    setError(null);
    try {
      const result = await load5(rpc, value);
      if (mounted.current) {
        setView(result);
        setSaved(true);
      }
    } catch (reason) {
      if (mounted.current) setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      saving.current = false;
      if (mounted.current) setPending(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `${ProviderSettings_default.fieldGroup} ${ProviderSettings_default.verbositySetting}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: ProviderSettings_default.fieldLabel, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: t(title) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        SettingsDropdown,
        {
          label: t(title),
          value: view?.value ?? choices5[0],
          choices: visibleChoices,
          labels: visibleChoices.map((choice) => t(labels3[choices5.indexOf(choice)])),
          allowReselect: view?.savedValue !== void 0 && view.savedValue !== view.value,
          disabled: reading || pending || !view?.writable,
          onChange: (value) => {
            void save(value);
          }
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: ProviderSettings_default.note, children: t(hint) }),
    view?.note && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: ProviderSettings_default.note, children: t(view.note) }),
    view && !view.writable && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: ProviderSettings_default.note, children: t("codexVerbosityReadOnly") }),
    error && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: error }),
    (reading || pending || saved) && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: ProviderSettings_default.actions, children: reading || pending ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: ProviderSettings_default.note, role: "status", children: t(pending ? "providerWorking" : "providerChecking") }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: ProviderSettings_default.saveSuccessMsg, role: "status", children: t(savedLabel) }) })
  ] });
}

// src/client/CodexVerbositySettings.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var choices = ["default", "low", "medium", "high"];
var labels = ["codexVerbosityDefault", "codexVerbosityLow", "codexVerbosityMedium", "codexVerbosityHigh"];
async function requestCodexVerbosity(rpc, value, signal) {
  if (value !== void 0 && !choices.includes(value)) throw Error("Invalid output verbosity preference");
  const response = await rpc.call("/api", value === void 0 ? "codex-subscription/preferences/status" : "codex-subscription/preferences/update", value === void 0 ? {} : { outputVerbosity: value }, signal);
  if (!response.ok) throw Error(response.error.message);
  const result = response.value;
  const writable = result?.outputVerbosityWritable ?? result?.writable;
  if (!choices.includes(result?.outputVerbosity) || typeof writable !== "boolean") throw Error("Invalid Codex response detail response");
  if (value !== void 0 && result?.outputVerbosity !== value) throw Error("DSH did not accept the Codex response detail update");
  return { outputVerbosity: result.outputVerbosity, writable };
}
var load = async (rpc, value, signal) => {
  const result = await requestCodexVerbosity(rpc, value, signal);
  return { value: result.outputVerbosity, writable: result.writable };
};
function CodexVerbositySettings(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(CodexSelectSetting, { ...props, choices, labels, title: "codexVerbosity", hint: "codexVerbosityHint", savedLabel: "codexVerbositySaved", load });
}

// src/client/CodexContextSettings.tsx
var import_react6 = require("react");
var import_jsx_runtime8 = require("react/jsx-runtime");
var modes = ["standard", "extended", "custom"];
var modeLabels = ["codexContextStandard", "codexContextExtended", "codexContextCustom"];
var validK = (value) => Number.isSafeInteger(value) && value >= 128 && value <= 16e3;
var formatK = (tokens) => `${Number((tokens / 1e3).toFixed(1)).toLocaleString()}k`;
async function requestCodexContext(rpc, patch, signal) {
  if (patch?.contextMode !== void 0 && !modes.includes(patch.contextMode) || patch?.contextLengthK !== void 0 && !validK(patch.contextLengthK)) throw Error("Invalid Codex context settings");
  const response = await rpc.call("/api", patch ? "codex-subscription/preferences/update" : "codex-subscription/preferences/status", patch ?? {}, signal);
  if (!response.ok) throw Error(response.error.message);
  const raw = response.value;
  if (!raw || !modes.includes(raw.contextMode) || typeof raw.contextWritable !== "boolean" || !validK(raw.contextLengthK) || !validK(raw.contextMaximumK) || raw.contextLengthK > raw.contextMaximumK || !Array.isArray(raw.contextModels) || raw.contextModels.length > 64) throw Error("Invalid Codex context settings response");
  const keys = /* @__PURE__ */ new Set();
  const contextModels = raw.contextModels.map((model) => {
    if (!model || typeof model.key !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,95}$/.test(model.key) || ["constructor", "prototype", "__proto__"].includes(model.key) || keys.has(model.key) || typeof model.label !== "string" || model.label.length > 256 || !Number.isSafeInteger(model.effective) || model.effective <= 0 || model.effective > 16e6) throw Error("Invalid Codex context model response");
    keys.add(model.key);
    return { key: model.key, label: model.label, effective: model.effective };
  });
  if (patch?.contextMode !== void 0 && raw.contextMode !== patch.contextMode || patch?.contextLengthK !== void 0 && raw.contextLengthK !== patch.contextLengthK) throw Error("DSH did not accept the Codex context length update");
  return { contextMode: raw.contextMode, contextLengthK: raw.contextLengthK, contextMaximumK: raw.contextMaximumK, contextModels, writable: raw.contextWritable };
}
function CodexContextSettings({ rpc, subscribe, t }) {
  const inputId = (0, import_react6.useId)();
  const [view, setView] = (0, import_react6.useState)(null), [draft, setDraft] = (0, import_react6.useState)("256");
  const [revision, setRevision] = (0, import_react6.useState)(0), [reading, setReading] = (0, import_react6.useState)(true), [pending, setPending] = (0, import_react6.useState)(false);
  const [saved, setSaved] = (0, import_react6.useState)(false), [error, setError] = (0, import_react6.useState)(null);
  const saving = (0, import_react6.useRef)(false), mounted = (0, import_react6.useRef)(true), acknowledged = (0, import_react6.useRef)(null);
  const accept = (next, preserveDraft = false) => {
    const old = acknowledged.current;
    setDraft((previous) => preserveDraft && old && previous !== String(old.contextLengthK) ? previous : String(next.contextLengthK));
    acknowledged.current = next;
    setView(next);
  };
  (0, import_react6.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  (0, import_react6.useEffect)(() => subscribe?.(() => setRevision((n) => n + 1)), [subscribe]);
  (0, import_react6.useEffect)(() => {
    if (saving.current) return;
    const abort = new AbortController();
    setReading(true);
    void requestCodexContext(rpc, void 0, abort.signal).then((next) => {
      if (!abort.signal.aborted) {
        accept(next, true);
        setError(null);
        setSaved(false);
      }
    }).catch((reason) => {
      if (!abort.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
    }).finally(() => {
      if (!abort.signal.aborted) setReading(false);
    });
    return () => {
      abort.abort();
    };
  }, [rpc, revision]);
  const save = async (patch) => {
    if (saving.current || reading || !view?.writable) return;
    saving.current = true;
    setPending(true);
    setSaved(false);
    setError(null);
    try {
      const next = await requestCodexContext(rpc, patch);
      if (mounted.current) {
        accept(next, patch.contextLengthK === void 0);
        setSaved(true);
      }
    } catch (reason) {
      if (mounted.current) setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      saving.current = false;
      if (mounted.current) setPending(false);
    }
  };
  const size = Number(draft), invalid = !/^\d+$/.test(draft) || !validK(size) || size > (view?.contextMaximumK ?? 16e3);
  const disabled = reading || pending || !view?.writable;
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: `${ProviderSettings_default.fieldGroup} ${ProviderSettings_default.verbositySetting} ${ProviderSettings_default.contextSetting}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: ProviderSettings_default.fieldLabel, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: t("codexContext") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        SettingsDropdown,
        {
          label: t("codexContext"),
          value: view?.contextMode ?? "standard",
          choices: modes,
          labels: modeLabels.map((key) => t(key)),
          disabled,
          onChange: (value) => {
            if (value !== view?.contextMode) void save({ contextMode: value });
          }
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: ProviderSettings_default.note, children: t("codexContextHint") }),
    view && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: ProviderSettings_default.contextCapacityList, "aria-label": t("codexContextCapacities"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: ProviderSettings_default.contextCapacityTitle, children: t("codexContextCapacities") }),
      view.contextModels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: ProviderSettings_default.note, children: t("codexContextNoModels") }) : view.contextModels.map((model) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: ProviderSettings_default.contextCapacityRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: model.label }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { children: formatK(model.effective) })
      ] }, model.key))
    ] }),
    view?.contextMode === "custom" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: ProviderSettings_default.note, children: t("codexContextEffective", { size: view.contextLengthK }) }),
    view?.contextMode === "custom" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: ProviderSettings_default.fieldLabel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("label", { htmlFor: inputId, children: t("codexContextSize") }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: ProviderSettings_default.contextInputGroup, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: ProviderSettings_default.contextInput, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "input",
              {
                id: inputId,
                "aria-label": t("codexContextSize"),
                type: "number",
                min: 128,
                max: view.contextMaximumK,
                step: "1",
                value: draft,
                disabled,
                onChange: (event) => {
                  setDraft(event.target.value);
                  setSaved(false);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "k" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: ProviderSettings_default.action, disabled: disabled || invalid || size === view.contextLengthK, onClick: () => {
            void save({ contextMode: "custom", contextLengthK: size });
          }, children: t("codexContextSave") })
        ] })
      ] }),
      invalid && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: ProviderSettings_default.error, children: t("codexContextInvalid", { maximum: view.contextMaximumK }) })
    ] }),
    view && !view.writable && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: ProviderSettings_default.note, children: t("codexVerbosityReadOnly") }),
    error && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: error }),
    (reading || pending || saved) && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: saved && !reading && !pending ? ProviderSettings_default.saveSuccessMsg : ProviderSettings_default.note, role: "status", children: t(reading ? "providerChecking" : pending ? "providerWorking" : "codexContextSaved") })
  ] });
}

// src/client/CodexSpeedSettings.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var basic = ["standard", "fast"];
var choices2 = [...basic, "ultrafast"];
var labels2 = ["codexSpeedStandard", "codexSpeedFast", "codexSpeedUltrafast"];
var modelIds = (value) => Array.isArray(value) && value.every((id) => typeof id === "string" && id.length > 0 && id.length <= 256);
async function requestCodexSpeed(rpc, value, signal) {
  if (value !== void 0 && !choices2.includes(value)) throw Error("Invalid Codex speed mode preference");
  const response = await rpc.call("/api", value === void 0 ? "codex-subscription/preferences/status" : "codex-subscription/preferences/update", value === void 0 ? {} : { speedMode: value }, signal);
  if (!response.ok) throw Error(response.error.message);
  const result = response.value;
  const writable = result?.speedModeWritable ?? result?.writable;
  const ultrafastModels = result?.ultrafastModels ?? [];
  if (!choices2.includes(result?.speedMode) || typeof writable !== "boolean" || !modelIds(result?.fastModels) || !modelIds(ultrafastModels)) throw Error("Invalid Codex speed mode response");
  if (value !== void 0 && result?.speedMode !== value) throw Error("DSH did not accept the Codex speed mode update");
  return { speedMode: result.speedMode, writable, fastModels: result.fastModels, ultrafastModels };
}
var load2 = async (rpc, value, signal) => {
  const result = await requestCodexSpeed(rpc, value, signal);
  const ultrafast = result.ultrafastModels.length > 0;
  const unavailable = !ultrafast && result.speedMode === "ultrafast";
  const note = unavailable ? "codexSpeedUltrafastUnavailable" : !ultrafast && result.fastModels.length === 0 ? "codexSpeedUnsupported" : void 0;
  return { value: unavailable ? "standard" : result.speedMode, savedValue: result.speedMode, writable: result.writable, choices: ultrafast ? choices2 : basic, ...note ? { note } : {} };
};
function CodexSpeedSettings(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(CodexSelectSetting, { ...props, choices: choices2, initialChoices: basic, labels: labels2, title: "codexSpeed", hint: "codexSpeedHint", savedLabel: "codexSpeedSaved", load: load2 });
}

// src/client/CodexSubtasksSettings.tsx
var import_react7 = require("react");
var import_jsx_runtime10 = require("react/jsx-runtime");
async function requestCodexSubtasks(rpc, enabled, signal) {
  const result = await rpc.call("/api", `codex-subscription/subtask/${enabled === void 0 ? "status" : "preference"}`, enabled === void 0 ? {} : { enabled }, signal);
  if (!result.ok) throw new Error(result.error.message);
  const value = result.value;
  if (!value || ["enabled", "writable", "available"].some((key) => typeof value[key] !== "boolean") || !Number.isSafeInteger(value.active) || value.active < 0 || value.toolName !== "codex_subtask") throw new Error("Invalid Codex subtask response");
  if (enabled !== void 0 && value.enabled !== enabled) throw new Error("DSH did not accept the Codex subtask setting");
  return value;
}
function CodexSubtasksSettings({ rpc, t, subscribe }) {
  const [view, setView] = (0, import_react7.useState)(), [pending, setPending] = (0, import_react7.useState)(false), [reading, setReading] = (0, import_react7.useState)(true), [revision, setRevision] = (0, import_react7.useState)(0), [error, setError] = (0, import_react7.useState)(""), [saved, setSaved] = (0, import_react7.useState)(false);
  const alive = (0, import_react7.useRef)(true), saving = (0, import_react7.useRef)(false);
  (0, import_react7.useEffect)(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  (0, import_react7.useEffect)(() => subscribe?.(() => setRevision((v) => v + 1)), [subscribe]);
  (0, import_react7.useEffect)(() => {
    const c = new AbortController();
    setReading(true);
    void requestCodexSubtasks(rpc, void 0, c.signal).then((v) => {
      if (!c.signal.aborted) {
        setView(v);
        setError("");
      }
    }).catch((e) => {
      if (!c.signal.aborted) setError(String(e));
    }).finally(() => {
      if (!c.signal.aborted) setReading(false);
    });
    return () => c.abort();
  }, [rpc, revision]);
  const save = async (enabled) => {
    if (saving.current) return;
    saving.current = true;
    setPending(true);
    setError("");
    setSaved(false);
    try {
      const next = await requestCodexSubtasks(rpc, enabled);
      if (alive.current) {
        setView(next);
        setSaved(true);
      }
    } catch (e) {
      if (alive.current) setError(String(e));
    } finally {
      saving.current = false;
      if (alive.current) setPending(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: `${ProviderSettings_default.fieldGroup} ${ProviderSettings_default.verbositySetting}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h3", { children: t("codexSubtasks") }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: ProviderSettings_default.note, children: t("codexSubtasksHint") }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: ProviderSettings_default.imageFeatureRow, children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: ProviderSettings_default.imageFeatureLabel, children: t("codexSubtasksEnabled") }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: ProviderSettings_default.note, children: t("codexSubtasksParameters") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: ProviderSettings_default.switch, children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { type: "checkbox", role: "switch", "aria-label": t("codexSubtasksEnabled"), "aria-checked": view?.enabled ?? false, checked: view?.enabled ?? false, disabled: pending || reading || !view?.writable || !view.enabled && !view.available, onChange: (e) => void save(e.target.checked) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: ProviderSettings_default.switchSlider })
      ] })
    ] }),
    view && !view.available && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: ProviderSettings_default.note, children: t("codexSubtasksUnavailable") }),
    view && !view.writable && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: ProviderSettings_default.note, children: t("codexVerbosityReadOnly") }),
    error && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: error }),
    (reading || pending || saved) && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: saved && !reading && !pending ? ProviderSettings_default.saveSuccessMsg : ProviderSettings_default.note, role: "status", children: t(reading ? "providerChecking" : pending ? "providerWorking" : "codexSubtasksSaved") })
  ] });
}

// src/client/CodexCompactionSettings.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var choices3 = ["dsh", "cloud"];
async function requestCodexCompaction(rpc, value, signal) {
  if (value !== void 0 && !choices3.includes(value)) throw new Error("Invalid Codex compaction mode");
  const response = await rpc.call("/api", value === void 0 ? "codex-subscription/preferences/status" : "codex-subscription/preferences/update", value === void 0 ? {} : { compactionMode: value }, signal);
  if (!response.ok) throw new Error(response.error.message);
  const result = response.value;
  if (!result || !choices3.includes(result.compactionMode) || typeof result.compactionWritable !== "boolean") throw new Error("Invalid Codex compaction preference response");
  if (value !== void 0 && result.compactionMode !== value) throw new Error("DSH did not accept the Codex compaction preference");
  return { value: result.compactionMode, writable: result.compactionWritable, ...result.connectionMode === "websocket" ? { note: "codexConnectionCloudConflict" } : {} };
}
var load3 = async (rpc, value, signal) => requestCodexCompaction(rpc, value, signal);
function CodexCompactionSettings(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(CodexSelectSetting, { ...props, choices: choices3, labels: ["codexCompactionDsh", "codexCompactionCloud"], title: "codexCompaction", hint: "codexCompactionHint", savedLabel: "codexCompactionSaved", load: load3 });
}

// src/client/CodexConnectionSettings.tsx
var import_jsx_runtime12 = require("react/jsx-runtime");
var choices4 = ["sse", "websocket"];
async function requestCodexConnection(rpc, value, signal) {
  if (value !== void 0 && !choices4.includes(value)) throw new Error("Invalid Codex connection mode");
  const response = await rpc.call("/api", value === void 0 ? "codex-subscription/preferences/status" : "codex-subscription/preferences/update", value === void 0 ? {} : { connectionMode: value }, signal);
  if (!response.ok) throw new Error(response.error.message);
  const result = response.value;
  if (!result || !choices4.includes(result.connectionMode) || typeof result.connectionWritable !== "boolean") throw new Error("Invalid Codex connection settings response");
  if (value !== void 0 && result.connectionMode !== value) throw new Error("DSH did not accept the Codex connection setting");
  return { value: result.connectionMode, writable: result.connectionWritable, ...result.compactionMode === "cloud" ? { note: "codexConnectionCloudConflict" } : {} };
}
var load4 = async (rpc, value, signal) => requestCodexConnection(rpc, value, signal);
function CodexConnectionSettings(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(CodexSelectSetting, { ...props, choices: choices4, labels: ["codexConnectionSse", "codexConnectionWebsocket"], title: "codexConnection", hint: "codexConnectionHint", savedLabel: "codexConnectionSaved", load: load4 });
}

// src/client/CodexImageFeaturesSettings.tsx
var import_react8 = require("react");

// src/codex/image-quality-values.ts
var IMAGE_OUTPUT_QUALITIES = ["auto", "low", "medium", "high"];

// src/client/CodexImageFeaturesSettings.tsx
var import_jsx_runtime13 = require("react/jsx-runtime");
async function loadImageOutputQuality(rpc, value, signal) {
  const response = await rpc.call("/api", value === void 0 ? "codex-subscription/preferences/status" : "codex-subscription/preferences/update", value === void 0 ? {} : { imageOutputQuality: value }, signal);
  if (!response.ok) throw Error(response.error.message);
  const result = response.value;
  if (!IMAGE_OUTPUT_QUALITIES.includes(result?.imageOutputQuality) || typeof result?.imageOutputQualityWritable !== "boolean") throw Error("Invalid Codex image output quality response");
  if (value !== void 0 && result.imageOutputQuality !== value) throw Error("DSH did not accept the Codex image output quality update");
  return { value: result.imageOutputQuality, writable: result.imageOutputQualityWritable };
}
async function requestCodexImageFeatures(rpc, patch, signal) {
  if (patch && (!Object.keys(patch).length || Object.keys(patch).some((key) => !["imageGeneration", "imageEditing"].includes(key)) || Object.values(patch).some((value2) => typeof value2 !== "boolean"))) throw Error("Invalid Codex image settings");
  const response = await rpc.call("/api", patch ? "codex-subscription/preferences/update" : "codex-subscription/preferences/status", patch ?? {}, signal);
  if (!response.ok) throw Error(response.error.message);
  const value = response.value;
  const writable = value?.imageFeaturesWritable ?? value?.writable;
  if (!value || typeof value.imageGeneration !== "boolean" || typeof value.imageEditing !== "boolean" || typeof writable !== "boolean") throw Error("Invalid Codex image settings response");
  if (patch && Object.entries(patch).some(([key, enabled]) => value[key] !== enabled)) throw Error("DSH did not accept the Codex image setting update");
  return { imageGeneration: value.imageGeneration, imageEditing: value.imageEditing, writable };
}
var controls = [
  { key: "imageGeneration", label: "codexImageGeneration", hint: "codexImageGenerationHint" },
  { key: "imageEditing", label: "codexImageEditing", hint: "codexImageEditingHint" }
];
function CodexImageFeaturesSettings({ rpc, subscribe, t }) {
  const [view, setView] = (0, import_react8.useState)(null);
  const [revision, setRevision] = (0, import_react8.useState)(0), [reading, setReading] = (0, import_react8.useState)(true), [pending, setPending] = (0, import_react8.useState)(false);
  const [saved, setSaved] = (0, import_react8.useState)(false), [error, setError] = (0, import_react8.useState)(null);
  const saving = (0, import_react8.useRef)(false), mounted = (0, import_react8.useRef)(true);
  (0, import_react8.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  (0, import_react8.useEffect)(() => subscribe?.(() => setRevision((value) => value + 1)), [subscribe]);
  (0, import_react8.useEffect)(() => {
    const abort = new AbortController();
    setReading(true);
    void requestCodexImageFeatures(rpc, void 0, abort.signal).then((value) => {
      if (!abort.signal.aborted) {
        setView(value);
        setError(null);
      }
    }).catch((reason) => {
      if (!abort.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
    }).finally(() => {
      if (!abort.signal.aborted) setReading(false);
    });
    return () => {
      abort.abort();
    };
  }, [rpc, revision]);
  const save = async (key, enabled) => {
    if (!view || !view.writable || saving.current || view[key] === enabled) return;
    saving.current = true;
    setPending(true);
    setSaved(false);
    setError(null);
    try {
      const next = await requestCodexImageFeatures(rpc, { [key]: enabled });
      if (mounted.current) {
        setView(next);
        setSaved(true);
      }
    } catch (reason) {
      if (mounted.current) setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      saving.current = false;
      if (mounted.current) setPending(false);
    }
  };
  const disabled = reading || pending || !view?.writable;
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: `${ProviderSettings_default.fieldGroup} ${ProviderSettings_default.verbositySetting} ${ProviderSettings_default.imageFeatureSetting}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("h3", { children: t("codexImageFeatures") }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: ProviderSettings_default.note, children: t("codexImageFeaturesHint") }),
      controls.map(({ key, label, hint }) => /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: ProviderSettings_default.imageFeatureRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: ProviderSettings_default.imageFeatureLabel, children: t(label) }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: ProviderSettings_default.note, children: t(hint) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("label", { className: ProviderSettings_default.switch, children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
            "input",
            {
              type: "checkbox",
              role: "switch",
              "aria-label": t(label),
              "aria-checked": view?.[key] ?? false,
              checked: view?.[key] ?? false,
              disabled,
              onChange: (event) => {
                void save(key, event.target.checked);
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: ProviderSettings_default.switchSlider })
        ] })
      ] }, key)),
      view && !view.writable && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: ProviderSettings_default.note, children: t("codexVerbosityReadOnly") }),
      error && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: error }),
      (reading || pending || saved) && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: saved && !reading && !pending ? ProviderSettings_default.saveSuccessMsg : ProviderSettings_default.note, role: "status", children: t(reading ? "providerChecking" : pending ? "providerWorking" : "codexImageFeaturesSaved") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
      CodexSelectSetting,
      {
        rpc,
        ...subscribe ? { subscribe } : {},
        t,
        choices: IMAGE_OUTPUT_QUALITIES,
        labels: ["codexImageQualityAuto", "codexImageQualityLow", "codexImageQualityMedium", "codexImageQualityHigh"],
        title: "codexImageOutputQuality",
        hint: "codexImageOutputQualityHint",
        savedLabel: "codexImageOutputQualitySaved",
        load: loadImageOutputQuality
      }
    )
  ] });
}

// src/client/ProviderSettings.tsx
var import_jsx_runtime14 = require("react/jsx-runtime");
var import_react10 = require("react");
function phaseKey(phase) {
  switch (phase) {
    case "pending":
      return "antigravityPending";
    case "success":
      return "antigravitySuccess";
    case "cancelled":
      return "antigravityCancelled";
    case "expired":
      return "antigravityExpired";
    case "port-conflict":
      return "antigravityPortConflict";
    case "failed":
      return "antigravityFailed";
    default:
      return "antigravityIdle";
  }
}
function formatResetTime(iso) {
  try {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return "";
    const now = Date.now();
    const diffMs = d.getTime() - now;
    if (diffMs > 0 && diffMs < 864e5) {
      const hours = Math.floor(diffMs / 36e5);
      const mins = Math.floor(diffMs % 36e5 / 6e4);
      if (hours > 0) return `${hours}h ${mins}m`;
      return `${mins}m`;
    }
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  } catch {
    return "";
  }
}
function resolveAccountTier(account) {
  if (account.tier === "Ultra") return "Ultra";
  if (account.tier === "Free") return "Free";
  if (account.tier === "Pro") return "Pro";
  return "Pro";
}
function formatCockpitTime(epochSeconds) {
  if (!epochSeconds) return "满额可用";
  try {
    const target = new Date(epochSeconds * 1e3);
    const diffMs = target.getTime() - Date.now();
    if (diffMs <= 0) return "即将重置";
    const totalMins = Math.floor(diffMs / 6e4);
    const days = Math.floor(totalMins / (24 * 60));
    const hours = Math.floor(totalMins % (24 * 60) / 60);
    const mins = totalMins % 60;
    let countdown = "";
    if (days > 0) countdown = `${days}d ${hours}h ${mins}m`;
    else if (hours > 0) countdown = `${hours}h ${mins}m`;
    else countdown = `${Math.max(1, mins)}m`;
    const mm = String(target.getMonth() + 1).padStart(2, "0");
    const dd = String(target.getDate()).padStart(2, "0");
    const hh = String(target.getHours()).padStart(2, "0");
    const min = String(target.getMinutes()).padStart(2, "0");
    return `${countdown} (${mm}/${dd} ${hh}:${min})`;
  } catch {
    return "";
  }
}
function calcDaysRemaining(epochMs) {
  if (!epochMs) return "";
  const diffMs = epochMs - Date.now();
  if (diffMs <= 0) return "已过期";
  const days = Math.ceil(diffMs / (24 * 3600 * 1e3));
  return `${days}天`;
}
function formatDateTime(epochMs) {
  if (!epochMs) return "";
  const d = new Date(epochMs);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}
function formatResetSeconds(epochSeconds) {
  if (!epochSeconds) return "";
  try {
    const diffMs = epochSeconds * 1e3 - Date.now();
    if (diffMs <= 0) return "即将重置";
    const totalMinutes = Math.floor(diffMs / 6e4);
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor(totalMinutes % (24 * 60) / 60);
    const mins = totalMinutes % 60;
    if (days > 0) return `${days}天${hours > 0 ? ` ${hours}小时` : ""}后重置`;
    if (hours > 0) return `${hours}小时${mins > 0 ? ` ${mins}分` : ""}后重置`;
    return `${Math.max(1, mins)}分钟后重置`;
  } catch {
    return "";
  }
}
function ProviderSettings({
  useAccounts,
  useAntigravity,
  loadAccounts,
  loadCodexModels,
  readQuota,
  loginCodex,
  selectCodexAccount,
  renameCodexAccount,
  removeCodexAccount,
  codexReset,
  onCodexReset,
  codexVerbosity,
  codexContext,
  codexSpeed,
  codexImageFeatures,
  codexSubtasks,
  codexCompaction,
  codexConnection,
  loadAntigravity,
  refreshAntigravityModels,
  loginAntigravity,
  logoutAntigravity,
  selectAntigravityAccount,
  updateAntigravityAccount,
  renameAntigravityAccount,
  removeAntigravityAccount,
  readAntigravityQuota,
  useOpencode,
  saveOpencodeConfig,
  readOpencodeUsage,
  refreshOpencodeModels,
  useClaude,
  loadClaude,
  loginClaude,
  loadClaudeModels,
  t
}) {
  const claude = useClaude ? useClaude((snapshot) => snapshot) : void 0;
  const accounts = useAccounts((snapshot) => snapshot);
  const antigravity = useAntigravity((snapshot) => snapshot);
  const renderCodexQuotaExtras = (value) => {
    const groups = value?.additionalRateLimits ?? [];
    const credits = value?.credits;
    const hasCredits = credits !== void 0 && (credits.unlimited || credits.balance !== void 0);
    const limit = value?.individualLimit;
    if (!groups.length && !hasCredits && !limit && value?.spendControlReached !== true) return null;
    const windowLabel = (seconds) => seconds === 18e3 ? t("codexQuotaWindow5h") : seconds === 604800 ? t("codexQuotaWindowWeek") : seconds >= 3600 && seconds % 3600 === 0 ? t("codexQuotaWindowHours", { hours: seconds / 3600 }) : t("codexQuotaWindowSeconds", { seconds });
    return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexQuotaExtras, children: [
      groups.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("strong", { className: ProviderSettings_default.codexQuotaExtraTitle, children: t("codexAdditionalLimits") }),
      groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("section", { className: ProviderSettings_default.codexQuotaExtraGroup, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("strong", { children: group.name ?? group.id }),
        group.windows.map((win, index) => /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexQuotaExtraRow, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: windowLabel(win.windowSeconds) }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { children: [
            Math.round(win.remainingPercent),
            "%",
            win.resetsAt ? ` · ${formatResetSeconds(win.resetsAt)}` : ""
          ] })
        ] }, `${win.windowSeconds}/${index}`))
      ] }, group.id)),
      hasCredits && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexQuotaExtraRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { children: [
          t("codexCreditsLabel"),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("small", { children: t("codexCreditsNotMoney") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("strong", { children: credits.unlimited ? t("codexCreditsUnlimited") : credits.balance })
      ] }),
      limit && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexQuotaExtraRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: t("codexIndividualLimit") }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("strong", { children: t("codexIndividualLimitValue", { used: limit.used, limit: limit.limit, remaining: Math.round(limit.remainingPercent) }) })
      ] }),
      value?.spendControlReached === true && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.quotaErrorRow, children: t("codexSpendLimitReached") })
    ] });
  };
  const opencodeState = useOpencode ? useOpencode((s) => s) : {
    apiKey: "",
    baseURL: DEFAULT_OPENCODE_BASE_URL,
    configured: false,
    usageStatus: "idle",
    models: DEFAULT_OPENCODE_MODELS,
    modelsStatus: "idle"
  };
  const [stagedOpencodeKey, setStagedOpencodeKey] = (0, import_react9.useState)(() => {
    try {
      return typeof window !== "undefined" ? window.localStorage.getItem(OPENCODE_API_KEY_STORAGE_KEY) || "" : "";
    } catch {
      return "";
    }
  });
  const [stagedOpencodeURL, setStagedOpencodeURL] = (0, import_react9.useState)(() => {
    try {
      return typeof window !== "undefined" ? window.localStorage.getItem(OPENCODE_BASE_URL_STORAGE_KEY) || DEFAULT_OPENCODE_BASE_URL : DEFAULT_OPENCODE_BASE_URL;
    } catch {
      return DEFAULT_OPENCODE_BASE_URL;
    }
  });
  const [showOpencodeKey, setShowOpencodeKey] = (0, import_react9.useState)(false);
  const [opencodeSaveMsg, setOpencodeSaveMsg] = (0, import_react9.useState)(null);
  (0, import_react9.useEffect)(() => {
    if (opencodeState.apiKey && (!stagedOpencodeKey || stagedOpencodeKey !== opencodeState.apiKey)) {
      setStagedOpencodeKey(opencodeState.apiKey);
    }
    if (opencodeState.baseURL && stagedOpencodeURL === DEFAULT_OPENCODE_BASE_URL && opencodeState.baseURL !== DEFAULT_OPENCODE_BASE_URL) {
      setStagedOpencodeURL(opencodeState.baseURL);
    }
  }, [opencodeState.apiKey, opencodeState.baseURL]);
  const isOpencodeConfigured = Boolean(opencodeState.configured || stagedOpencodeKey.trim().length > 0);
  const handleSaveOpencode = () => {
    if (saveOpencodeConfig) {
      saveOpencodeConfig(stagedOpencodeKey, stagedOpencodeURL);
    } else {
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(OPENCODE_API_KEY_STORAGE_KEY, stagedOpencodeKey.trim());
          window.localStorage.setItem(OPENCODE_BASE_URL_STORAGE_KEY, stagedOpencodeURL.trim());
        }
      } catch {
      }
    }
    setOpencodeSaveMsg(t("opencodeSaved"));
    setTimeout(() => setOpencodeSaveMsg(null), 3e3);
  };
  const [codexPane, setCodexPane] = (0, import_react9.useState)("accounts");
  const codexTabsId = (0, import_react9.useId)();
  const renderCodexTabs = (surface) => /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
    "div",
    {
      className: ProviderSettings_default.codexTabs,
      role: "tablist",
      "aria-label": t("providerCodex"),
      onKeyDown: (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" ? "accounts" : event.key === "End" ? "settings" : codexPane === "accounts" ? "settings" : "accounts";
        setCodexPane(next);
        event.currentTarget.querySelector(`[data-pane="${next}"]`)?.focus();
      },
      children: ["accounts", "settings"].map((pane) => /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
        "button",
        {
          type: "button",
          role: "tab",
          "data-pane": pane,
          id: `${codexTabsId}-${surface}-tab-${pane}`,
          "aria-controls": `${codexTabsId}-${surface}-panel-${pane}`,
          "aria-selected": codexPane === pane,
          tabIndex: codexPane === pane ? 0 : -1,
          className: `${ProviderSettings_default.action} ${codexPane === pane ? ProviderSettings_default.primary : ""}`,
          onClick: () => setCodexPane(pane),
          children: t(pane === "accounts" ? "codexManageAccounts" : "codexManageSettings")
        },
        pane
      ))
    }
  );
  const [selectedProvider, setSelectedProvider] = (0, import_react9.useState)(null);
  const [expanded, setExpanded] = (0, import_react9.useState)({});
  const [disabledModels, setDisabledModels] = (0, import_react9.useState)(() => loadDisabledModels());
  const [accountDisabledMap, setAccountDisabledMap] = (0, import_react9.useState)(() => loadAccountDisabledModels());
  const [editingAccountId, setEditingAccountId] = (0, import_react9.useState)(null);
  const [editingAccountLabel, setEditingAccountLabel] = (0, import_react9.useState)("");
  const [editingCodexAccountId, setEditingCodexAccountId] = (0, import_react9.useState)(null);
  const [editingCodexAccountLabel, setEditingCodexAccountLabel] = (0, import_react9.useState)("");
  const [confirmingDeleteId, setConfirmingDeleteId] = (0, import_react9.useState)(null);
  const [expandedQuotaAccounts, setExpandedQuotaAccounts] = (0, import_react9.useState)({});
  const [expandedCodexQuotaAccounts, setExpandedCodexQuotaAccounts] = (0, import_react9.useState)({});
  const toggleCodexAccountQuota = (id) => {
    setExpandedCodexQuotaAccounts((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (next[id] && (!accounts.usage[id] || accounts.usage[id]?.status === "error")) {
        void readQuota(id).catch(() => {
        });
      }
      return next;
    });
  };
  const startRenameCodex = (id, currentLabel) => {
    setEditingCodexAccountId(id);
    setEditingCodexAccountLabel(currentLabel);
  };
  const saveRenameCodex = async (id) => {
    if (editingCodexAccountLabel.trim() && renameCodexAccount) {
      await renameCodexAccount(id, editingCodexAccountLabel.trim());
    }
    setEditingCodexAccountId(null);
  };
  (0, import_react9.useEffect)(() => {
    const handleVisibilityChange = () => {
      setDisabledModels(loadDisabledModels());
      setAccountDisabledMap(loadAccountDisabledModels());
    };
    window.addEventListener(MODELS_VISIBILITY_EVENT, handleVisibilityChange);
    return () => {
      window.removeEventListener(MODELS_VISIBILITY_EVENT, handleVisibilityChange);
    };
  }, []);
  const [catalogRefresh, setCatalogRefresh] = (0, import_react9.useState)(0);
  const [codexCatalogs, setCodexCatalogs] = (0, import_react9.useState)({});
  const codexAccountIds = accounts.accounts.map((account) => account.id).join("\0");
  const codexOpen = selectedProvider === "codex" || expanded.codex === true;
  (0, import_react9.useEffect)(() => {
    if (!codexOpen || accounts.accounts.length === 0 || !loadCodexModels) return;
    let cancelled = false;
    void Promise.all(accounts.accounts.map(async (account) => {
      try {
        const models = await loadCodexModels(account.id);
        if (!cancelled) setCodexCatalogs((previous) => ({ ...previous, [account.id]: { models } }));
      } catch (error) {
        if (!cancelled) setCodexCatalogs((previous) => ({ ...previous, [account.id]: { models: [], error: String(error) } }));
      }
    }));
    return () => {
      cancelled = true;
    };
  }, [codexOpen, codexAccountIds, loadCodexModels, catalogRefresh]);
  const refreshCodexModels = () => setCatalogRefresh((value) => value + 1);
  const refreshCodex = () => {
    void loadAccounts();
    refreshCodexModels();
  };
  const renderCodexModels = (account) => {
    const catalog = codexCatalogs[account.id];
    if (!catalog) return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("providerChecking") });
    if (catalog.error) return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: catalog.error });
    const enabled = codexEnabledModels(account.id, account.email);
    const disabled = getDisabledModelsForAccount(account.id, account.email);
    const missing = [...enabled ?? []].filter((id) => !catalog.models.some((model) => model.id === id));
    return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("codexModelsScope") }),
      missing.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("codexModelsMissing", { models: missing.join(", ") }) }) : null,
      catalog.models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("empty") }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("ul", { className: ProviderSettings_default.models, children: catalog.models.map((model) => /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.modelName, children: model.name }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.modelToggleRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("label", { className: ProviderSettings_default.switch, title: t("modelToggle"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
            "input",
            {
              type: "checkbox",
              "aria-label": model.name,
              checked: enabled ? enabled.has(model.id) : !disabled.has(model.id),
              onChange: () => {
                const next = enabled ?? new Set(catalog.models.filter((entry) => !disabled.has(entry.id)).map((entry) => entry.id));
                if (next.has(model.id)) next.delete(model.id);
                else next.add(model.id);
                saveCodexEnabledModels(account.id, account.email, next);
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.switchSlider })
        ] }) })
      ] }, model.id)) })
    ] });
  };
  const toggleAccountModel = (accountId, modelId, email) => {
    setAccountDisabledMap((prev) => {
      const currentList = prev[accountId] ?? (email ? prev[email] : void 0) ?? [];
      const nextList = currentList.includes(modelId) ? currentList.filter((id) => id !== modelId) : [...currentList, modelId];
      const nextMap = { ...prev, [accountId]: nextList };
      if (email) nextMap[email] = nextList;
      saveAccountDisabledModels(nextMap);
      return nextMap;
    });
  };
  const toggleModel = (id) => {
    const next = new Set(disabledModels);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDisabledModels(next);
    saveDisabledModels(next);
  };
  const toggleAccountQuota = (id) => {
    setExpandedQuotaAccounts((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (next[id] && !agUsage[id]) {
        void readAntigravityQuota?.(id);
      }
      return next;
    });
  };
  const startRename = (id, currentLabel) => {
    setEditingAccountId(id);
    setEditingAccountLabel(currentLabel);
  };
  const saveRename = async (id) => {
    if (editingAccountLabel.trim() && renameAntigravityAccount) {
      await renameAntigravityAccount(id, editingAccountLabel.trim());
    }
    setEditingAccountId(null);
  };
  const login = antigravity?.view?.login;
  const agAccounts = antigravity?.accounts ?? [];
  const agUsage = antigravity?.usage ?? {};
  const antigravityConnected = login?.configured === true;
  const codexConnected = accounts.accounts.length > 0;
  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const refreshAll = () => {
    void loadAccounts();
    void loadAntigravity();
  };
  (0, import_react9.useEffect)(() => {
    void loadAccounts();
    void loadAntigravity();
  }, [loadAccounts, loadAntigravity]);
  if (selectedProvider !== null) {
    const providerTitles = {
      codex: t("providerCodex"),
      antigravity: t("providerAntigravity"),
      claude: t("providerClaude"),
      opencode: t("providerOpenCode")
    };
    return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("section", { className: ProviderSettings_default.page, "data-testid": "provider-settings-detail", children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.navBack, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
          "button",
          {
            type: "button",
            className: ProviderSettings_default.backButton,
            onClick: () => setSelectedProvider(null),
            children: [
              "← ",
              t("backToProviders")
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.breadcrumb, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: t("settingsNav") }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: "/" }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.breadcrumbCurrent, children: providerTitles[selectedProvider] })
        ] })
      ] }),
      selectedProvider === "codex" && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.card, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cardHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexHeadMain, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cardTitle, children: t("providerCodex") }),
            renderCodexTabs("detail")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.badge, "data-state": codexConnected ? "ready" : "idle", children: accounts.status === "error" ? t("providerError") : t("accountCount", { count: accounts.accounts.length }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: `${ProviderSettings_default.actions} ${ProviderSettings_default.codexAccountActions}`, hidden: codexPane !== "accounts", children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
            "button",
            {
              type: "button",
              className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
              disabled: accounts.loginPending === true,
              onClick: () => {
                void loginCodex().catch(() => {
                });
              },
              children: accounts.loginPending === true ? t("providerWorking") : t("addAccount")
            }
          ),
          typeof accounts.loginUrl === "string" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("a", { className: ProviderSettings_default.action, href: accounts.loginUrl, target: "_blank", rel: "noreferrer", children: t("codexOpenLink") }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", className: ProviderSettings_default.action, onClick: refreshCodex, children: t("providerRefresh") }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
            "button",
            {
              type: "button",
              className: ProviderSettings_default.action,
              disabled: !codexConnected,
              onClick: refreshCodexModels,
              children: t("codexFetchModels")
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexPanels, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
            "div",
            {
              className: `${ProviderSettings_default.codexSettings} ${ProviderSettings_default.codexPane}`,
              role: "tabpanel",
              tabIndex: 0,
              id: `${codexTabsId}-detail-panel-settings`,
              "aria-labelledby": `${codexTabsId}-detail-tab-settings`,
              hidden: codexPane !== "settings",
              children: [
                codexVerbosity && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexVerbositySettings, { ...codexVerbosity, t }),
                codexContext && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexContextSettings, { ...codexContext, t }),
                codexSpeed && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexSpeedSettings, { ...codexSpeed, t }),
                codexImageFeatures && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexImageFeaturesSettings, { ...codexImageFeatures, t }),
                codexSubtasks && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexSubtasksSettings, { ...codexSubtasks, t }),
                codexCompaction && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexCompactionSettings, { ...codexCompaction, t }),
                codexConnection && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexConnectionSettings, { ...codexConnection, t })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
            "div",
            {
              className: `${ProviderSettings_default.codexAccounts} ${ProviderSettings_default.codexPane}`,
              role: "tabpanel",
              tabIndex: 0,
              id: `${codexTabsId}-detail-panel-accounts`,
              "aria-labelledby": `${codexTabsId}-detail-tab-accounts`,
              hidden: codexPane !== "accounts",
              children: [
                accounts.error ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: accounts.error }) : null,
                accounts.accounts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("codexNoAccounts") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.accounts, children: accounts.accounts.map((account) => {
                  const usage = accounts.usage[account.id];
                  const usageVal = usage?.status === "ready" ? usage.value : void 0;
                  const weekly = usageVal?.weeklyPercent;
                  const email = maskedEmail(account.email);
                  const isEditing = editingCodexAccountId === account.id;
                  const isQuotaOpen = expandedCodexQuotaAccounts[account.id] === true;
                  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                    "div",
                    {
                      className: ProviderSettings_default.accountCardButton,
                      role: "button",
                      "aria-label": isQuotaOpen ? t("quotaHide") : t("quotaView"),
                      tabIndex: 0,
                      onClick: () => toggleCodexAccountQuota(account.id),
                      onKeyDown: (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleCodexAccountQuota(account.id);
                        }
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountCardTop, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountIdentityCol, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountTitleRow, children: [
                              isEditing ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "input",
                                {
                                  className: ProviderSettings_default.renameInput,
                                  value: editingCodexAccountLabel,
                                  onChange: (e) => setEditingCodexAccountLabel(e.target.value),
                                  onClick: (e) => e.stopPropagation(),
                                  onBlur: () => {
                                    void saveRenameCodex(account.id);
                                  },
                                  onKeyDown: (e) => {
                                    if (e.key === "Enter") void saveRenameCodex(account.id);
                                    if (e.key === "Escape") setEditingCodexAccountId(null);
                                  },
                                  autoFocus: true
                                }
                              ) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "span",
                                {
                                  className: ProviderSettings_default.accountName,
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    startRenameCodex(account.id, account.label);
                                  },
                                  title: "点击直接重命名",
                                  children: account.label
                                }
                              ),
                              account.active ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitCurrentBadge, children: t("accountCurrent") }) : null,
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountTierBadge, "data-tier": "Pro", children: account.planType ?? "PLUS" }),
                              weekly !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountTierBadge, "data-tier": "Pro", children: t("weeklyQuota", { value: weekly }) }) : null
                            ] }),
                            email === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.note, children: email })
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.actions, onClick: (e) => e.stopPropagation(), children: [
                            confirmingDeleteId === account.id ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.deleteConfirmRow, onClick: (e) => e.stopPropagation(), children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.deleteConfirmPrompt, children: t("confirmDelete") }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "button",
                                {
                                  type: "button",
                                  className: `${ProviderSettings_default.action} ${ProviderSettings_default.danger}`,
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    setConfirmingDeleteId(null);
                                    void removeCodexAccount(account.id).catch(() => {
                                    });
                                  },
                                  children: t("confirmYes")
                                }
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "button",
                                {
                                  type: "button",
                                  className: ProviderSettings_default.action,
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    setConfirmingDeleteId(null);
                                  },
                                  children: t("confirmNo")
                                }
                              )
                            ] }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                              "button",
                              {
                                type: "button",
                                className: ProviderSettings_default.action,
                                disabled: accounts.switchingId !== void 0,
                                onClick: (e) => {
                                  e.stopPropagation();
                                  setConfirmingDeleteId(account.id);
                                },
                                children: t("accountRemove")
                              }
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountChevron, "data-open": isQuotaOpen, children: "▼" })
                          ] })
                        ] }),
                        isQuotaOpen && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitPanel, onClick: (e) => e.stopPropagation(), children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitSubRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitTeam, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitMuted, children: "Team Name:" }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitText, children: "个人账户" })
                          ] }) }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitUserRow, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: "使用 Google / Password 登录" }),
                            account.accountId ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitDivider, children: "|" }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { title: account.accountId, children: [
                                "用户 ID: ",
                                account.accountId.slice(0, 18),
                                "..."
                              ] })
                            ] }) : null
                          ] }),
                          (!account.planType || account.planType.toUpperCase() !== "PRO") && usageVal?.shortPercent !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaSection, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaHeader, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitQuotaTitle, children: "5h" }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: ProviderSettings_default.cockpitQuotaVal5h, children: [
                                usageVal?.shortPercent,
                                "%"
                              ] })
                            ] }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTrack, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                              "div",
                              {
                                className: ProviderSettings_default.cockpitFill5h,
                                style: { width: `${Math.min(100, Math.max(0, usageVal?.shortPercent ?? 0))}%` }
                              }
                            ) }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTimeSub, children: formatCockpitTime(usageVal?.shortResetsAt) })
                          ] }),
                          usageVal?.weeklyPercent !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaSection, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaHeader, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitQuotaTitle, children: "Weekly" }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: ProviderSettings_default.cockpitQuotaValWeekly, children: [
                                usageVal?.weeklyPercent,
                                "%"
                              ] })
                            ] }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTrack, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                              "div",
                              {
                                className: ProviderSettings_default.cockpitFillWeekly,
                                style: { width: `${Math.min(100, Math.max(0, usageVal?.weeklyPercent ?? 0))}%` }
                              }
                            ) }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTimeSub, children: formatCockpitTime(usageVal?.weeklyResetsAt) })
                          ] }),
                          renderCodexQuotaExtras(usageVal),
                          account.subscriptionUntil ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitSubBanner, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitSubLeft, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { children: [
                              "订阅有效期 ",
                              calcDaysRemaining(new Date(account.subscriptionUntil).getTime())
                            ] }) }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitSubRight, children: formatDateTime(new Date(account.subscriptionUntil).getTime()) })
                          ] }) : null,
                          codexReset && usage?.status === "ready" && usage.value.resetCredits !== void 0 && /* @__PURE__ */ (0, import_react10.createElement)(CodexResetCredits, { ...codexReset, key: account.id, accountId: account.id, label: account.label, availableCount: usage.value.resetCredits, onReset: () => onCodexReset?.(account.id) }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.blockHeadRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("codexModels") }) }),
                            renderCodexModels(account)
                          ] }),
                          usage?.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaErrorRow, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.note, children: t("quotaFailedShort") }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                              "button",
                              {
                                type: "button",
                                className: ProviderSettings_default.action,
                                onClick: () => {
                                  void readQuota(account.id).catch(() => {
                                  });
                                },
                                children: t("readQuota")
                              }
                            )
                          ] })
                        ] })
                      ]
                    },
                    account.id
                  );
                }) })
              ]
            }
          )
        ] })
      ] }),
      selectedProvider === "antigravity" && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.card, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cardHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cardTitle, children: t("providerAntigravity") }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.badge, "data-state": antigravityConnected ? "ready" : "idle", children: antigravity.status === "error" ? t("providerError") : antigravity.status === "checking" ? t("providerChecking") : antigravityConnected ? t("providerStatusConnected") : t("providerStatusIdle") })
        ] }),
        antigravity.status === "absent" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("antigravityInstallHint") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.actions, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                disabled: antigravity.busy === true || login?.phase === "pending",
                onClick: () => {
                  void loginAntigravity().catch(() => {
                  });
                },
                children: antigravity.busy === true ? t("providerWorking") : t("addAccount")
              }
            ),
            typeof login?.authorizationUrl === "string" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("a", { className: ProviderSettings_default.action, href: login.authorizationUrl, target: "_blank", rel: "noreferrer", children: t("antigravityOpenLink") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", className: ProviderSettings_default.action, onClick: () => {
              void loadAntigravity();
            }, children: t("providerRefresh") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: ProviderSettings_default.action,
                disabled: !antigravityConnected || antigravity.modelsRefreshing === true || antigravity.switchingId !== void 0,
                onClick: () => {
                  void refreshAntigravityModels().catch(() => {
                  });
                },
                children: antigravity.modelsRefreshing === true ? t("antigravityModelsRefreshing") : t("antigravityFetchModels")
              }
            )
          ] }),
          antigravity.error === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: antigravity.error }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.block, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.blockHeadRow, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.blockTitle, children: t("antigravityAccounts") }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.badge, children: t("accountCount", { count: agAccounts.length }) })
            ] }),
            agAccounts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("antigravityNoAccounts") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.accounts, children: agAccounts.map((account) => {
              const email = account.email ? maskedEmail(account.email) : account.active && login?.maskedEmail ? login.maskedEmail : "Google 账号已绑定";
              const tier = resolveAccountTier(account);
              const isEditing = editingAccountId === account.id;
              const isQuotaOpen = expandedQuotaAccounts[account.id] === true;
              const quota = agUsage[account.id] ?? (account.active ? agUsage["default"] : void 0);
              return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                "div",
                {
                  className: ProviderSettings_default.accountCardButton,
                  role: "button",
                  "aria-label": isQuotaOpen ? t("quotaHide") : t("quotaView"),
                  tabIndex: 0,
                  onClick: () => toggleAccountQuota(account.id),
                  onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleAccountQuota(account.id);
                    }
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountCardTop, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountIdentityCol, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountTitleRow, children: [
                          isEditing ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                            "input",
                            {
                              className: ProviderSettings_default.renameInput,
                              value: editingAccountLabel,
                              onChange: (e) => setEditingAccountLabel(e.target.value),
                              onClick: (e) => e.stopPropagation(),
                              onKeyDown: (e) => {
                                if (e.key === "Enter") void saveRename(account.id);
                                if (e.key === "Escape") setEditingAccountId(null);
                              },
                              autoFocus: true
                            }
                          ) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                            "span",
                            {
                              className: ProviderSettings_default.accountName,
                              onClick: (e) => {
                                e.stopPropagation();
                                startRename(account.id, account.label);
                              },
                              title: "点击直接重命名",
                              children: account.label
                            }
                          ),
                          account.active ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitCurrentBadge, children: t("accountCurrent") }) : null,
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountTierBadge, "data-tier": tier, children: tier })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.note, children: email })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.actions, onClick: (e) => e.stopPropagation(), children: [
                        isEditing ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", className: ProviderSettings_default.action, onClick: () => {
                            void saveRename(account.id);
                          }, children: t("renameSave") }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", className: ProviderSettings_default.action, onClick: () => setEditingAccountId(null), children: t("renameCancel") })
                        ] }) : null,
                        removeAntigravityAccount ? confirmingDeleteId === account.id ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.deleteConfirmRow, onClick: (e) => e.stopPropagation(), children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.deleteConfirmPrompt, children: t("confirmDelete") }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                            "button",
                            {
                              type: "button",
                              className: `${ProviderSettings_default.action} ${ProviderSettings_default.danger}`,
                              onClick: () => {
                                setConfirmingDeleteId(null);
                                void removeAntigravityAccount(account.id);
                              },
                              children: t("confirmYes")
                            }
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                            "button",
                            {
                              type: "button",
                              className: ProviderSettings_default.action,
                              onClick: () => setConfirmingDeleteId(null),
                              children: t("confirmNo")
                            }
                          )
                        ] }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                          "button",
                          {
                            type: "button",
                            className: ProviderSettings_default.action,
                            disabled: antigravity.switchingId !== void 0,
                            onClick: (e) => {
                              e.stopPropagation();
                              setConfirmingDeleteId(account.id);
                            },
                            children: t("accountRemove")
                          }
                        ) : null,
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountChevron, "data-open": isQuotaOpen, children: "▼" })
                      ] })
                    ] }),
                    isQuotaOpen ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountExpandQuota, onClick: (e) => e.stopPropagation(), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.blockHeadRow, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("quotaBalance") }),
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                          "button",
                          {
                            type: "button",
                            className: ProviderSettings_default.action,
                            onClick: () => {
                              void readAntigravityQuota?.(account.id);
                            },
                            children: t("readQuota")
                          }
                        )
                      ] }),
                      quota?.groups && quota.groups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quotaCards, children: quota.groups.map((group) => {
                        const groupTitle = group.group === "gemini" ? t("quotaGemini") : t("quotaClaude");
                        return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaCard, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: groupTitle }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quotaWindows, children: group.windows.map((win) => {
                            const pct = Math.round(win.remainingFraction * 100);
                            const label = win.window === "5h" ? t("quota5h", { value: pct }) : t("quotaWeeklyFraction", { value: pct });
                            const resetText = win.resetTime ? formatResetTime(win.resetTime) : "";
                            return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaWindowItem, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaWindowHead, children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaWindowLabel, children: label }),
                                resetText ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaResetTime, children: t("quotaResetAt", { time: resetText }) }) : null
                              ] }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("progress", { className: ProviderSettings_default.quotaBar, max: 100, value: pct })
                            ] }, win.window);
                          }) })
                        ] }, group.group);
                      }) }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("quotaNoData") }),
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.blockHeadRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("antigravityModels") }) }),
                        antigravity.models === void 0 || antigravity.models.models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("antigravityNoModels") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("ul", { className: ProviderSettings_default.models, children: antigravity.models.models.map((model) => {
                          const isModelDisabled = (accountDisabledMap[account.id]?.includes(model.id) || (account.email ? accountDisabledMap[account.email]?.includes(model.id) : false)) === true;
                          return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("li", { children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.modelName, children: model.name }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.modelToggleRow, children: [
                              model.state === "unavailable" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.modelState, "data-state": "unavailable", children: t("antigravityModelUnavailable") }) : null,
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("label", { className: ProviderSettings_default.switch, title: t("modelToggle"), children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked: !isModelDisabled,
                                    onChange: () => toggleAccountModel(account.id, model.id, account.email)
                                  }
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.switchSlider })
                              ] })
                            ] })
                          ] }, model.id);
                        }) })
                      ] })
                    ] }) : null
                  ]
                },
                account.id
              );
            }) })
          ] })
        ] })
      ] }),
      selectedProvider === "opencode" && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.card, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cardHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cardTitleRow, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.providerIcon, "data-provider": "opencode", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ProviderIcon, { provider: "opencode" }) }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cardTitles, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cardTitle, children: t("providerOpenCode") }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cardSubtitle, children: t("providerOpenCodeDesc") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerBadge, "data-status": isOpencodeConfigured ? "ready" : "idle", children: isOpencodeConfigured ? t("opencodeConfigured") : t("opencodeNotConfigured") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.opencodeConfigSection, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.fieldGroup, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("label", { className: ProviderSettings_default.fieldLabel, children: t("opencodeApiKey") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.inputWithAction, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "input",
                {
                  type: showOpencodeKey ? "text" : "password",
                  className: ProviderSettings_default.input,
                  placeholder: t("opencodeApiKeyPlaceholder"),
                  value: stagedOpencodeKey,
                  onChange: (e) => setStagedOpencodeKey(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "button",
                {
                  type: "button",
                  className: ProviderSettings_default.action,
                  onClick: () => setShowOpencodeKey(!showOpencodeKey),
                  children: showOpencodeKey ? "隐藏" : "显示"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.fieldGroup, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("label", { className: ProviderSettings_default.fieldLabel, children: t("opencodeBaseUrl") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.inputWithAction, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "input",
                {
                  type: "text",
                  className: ProviderSettings_default.input,
                  value: stagedOpencodeURL,
                  onChange: (e) => setStagedOpencodeURL(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "button",
                {
                  type: "button",
                  className: ProviderSettings_default.action,
                  onClick: () => setStagedOpencodeURL(DEFAULT_OPENCODE_BASE_URL),
                  children: t("opencodeResetDefault")
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.saveActionRow, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                onClick: handleSaveOpencode,
                children: t("opencodeSave")
              }
            ),
            opencodeSaveMsg && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.saveSuccessMsg, children: opencodeSaveMsg })
          ] })
        ] }),
        opencodeState.usage && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitPanel, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.blockHeadRow, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("opencodeUsage") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: ProviderSettings_default.action,
                onClick: () => {
                  void readOpencodeUsage?.();
                },
                children: t("providerRefresh")
              }
            )
          ] }),
          opencodeState.usage.rolling && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaSection, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaHeader, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitQuotaTitle, children: "5h" }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: ProviderSettings_default.cockpitQuotaVal5h, children: [
                opencodeState.usage.rolling.percent,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTrack, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "div",
              {
                className: ProviderSettings_default.cockpitFill5h,
                style: { width: `${Math.min(100, Math.max(0, opencodeState.usage.rolling.percent))}%` }
              }
            ) })
          ] }),
          opencodeState.usage.weekly && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaSection, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaHeader, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitQuotaTitle, children: "Weekly" }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: ProviderSettings_default.cockpitQuotaValWeekly, children: [
                opencodeState.usage.weekly.percent,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTrack, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "div",
              {
                className: ProviderSettings_default.cockpitFillWeekly,
                style: { width: `${Math.min(100, Math.max(0, opencodeState.usage.weekly.percent))}%` }
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.blockHeadRow, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("opencodeModels") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: ProviderSettings_default.action,
                onClick: () => {
                  void refreshOpencodeModels?.();
                },
                children: t("providerRefresh")
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("ul", { className: ProviderSettings_default.models, children: opencodeState.models.map((model) => {
            const isModelDisabled = disabledModels.has(model.id);
            return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.modelName, children: model.name }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.modelToggleRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("label", { className: ProviderSettings_default.switch, title: t("modelToggle"), children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: !isModelDisabled,
                    onChange: () => toggleModel(model.id)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.switchSlider })
              ] }) })
            ] }, model.id);
          }) })
        ] })
      ] }),
      selectedProvider === "claude" && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.card, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cardHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cardTitle, children: t("providerClaude") }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.badge, "data-state": claude?.status === "ready" ? "ready" : "idle", children: t(claude?.status === "ready" ? "providerStatusConnected" : "providerStatusIdle") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ClaudeSettings, { state: claude, load: loadClaude, login: loginClaude, loadModels: loadClaudeModels, t })
      ] })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("section", { className: ProviderSettings_default.page, "data-testid": "provider-settings", children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("header", { className: ProviderSettings_default.head, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h2", { className: ProviderSettings_default.title, children: t("settingsNav") }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.intro, children: t("providersIntro") })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerList, children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.providerCard, "data-provider": "antigravity", children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
          "div",
          {
            className: ProviderSettings_default.providerCardHead,
            onClick: () => toggleExpand("antigravity"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerMain, children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.providerIcon, "data-provider": "antigravity", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ProviderIcon, { provider: "antigravity" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerTitles, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerTitle, children: t("providerAntigravity") }),
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerSubtitle, children: login?.configured ? `${t("antigravitySuccess")} · ${t("antigravityProject")}: ${login.projectAvailable ? t("antigravityProjectReady") : t("antigravityProjectUnavailable")}` : t(phaseKey(login?.phase)) })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerRight, onClick: (e) => e.stopPropagation(), children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerBadge, "data-status": antigravityConnected ? "ready" : "idle", children: antigravityConnected ? t("providerStatusConnected") : t("providerStatusIdle") }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                    onClick: () => setSelectedProvider("antigravity"),
                    children: [
                      t("providerManage"),
                      " →"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                  "span",
                  {
                    className: ProviderSettings_default.accountChevron,
                    "data-open": expanded.antigravity,
                    onClick: () => toggleExpand("antigravity"),
                    children: "▼"
                  }
                )
              ] })
            ]
          }
        ),
        expanded.antigravity && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quickView, children: antigravity.status === "absent" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("antigravityInstallHint") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.actions, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                disabled: antigravity.busy === true || login?.phase === "pending",
                onClick: () => {
                  void loginAntigravity().catch(() => {
                  });
                },
                children: antigravity.busy === true ? t("providerWorking") : t("addAccount")
              }
            ),
            typeof login?.authorizationUrl === "string" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("a", { className: ProviderSettings_default.action, href: login.authorizationUrl, target: "_blank", rel: "noreferrer", children: t("antigravityOpenLink") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", className: ProviderSettings_default.action, onClick: () => {
              void loadAntigravity();
            }, children: t("providerRefresh") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: ProviderSettings_default.action,
                disabled: !antigravityConnected || antigravity.modelsRefreshing === true || antigravity.switchingId !== void 0,
                onClick: () => {
                  void refreshAntigravityModels().catch(() => {
                  });
                },
                children: antigravity.modelsRefreshing === true ? t("antigravityModelsRefreshing") : t("antigravityFetchModels")
              }
            )
          ] }),
          agAccounts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.block, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.blockTitle, children: t("antigravityAccounts") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.accounts, children: agAccounts.map((account) => {
              const email = account.email ? maskedEmail(account.email) : account.active && login?.maskedEmail ? login.maskedEmail : "Google 账号已绑定";
              const tier = resolveAccountTier(account);
              const isQuotaOpen = expandedQuotaAccounts[account.id] === true;
              const quota = agUsage[account.id] ?? (account.active ? agUsage["default"] : void 0);
              return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                "div",
                {
                  className: ProviderSettings_default.accountCardButton,
                  role: "button",
                  "aria-label": isQuotaOpen ? t("quotaHide") : t("quotaView"),
                  tabIndex: 0,
                  onClick: () => toggleAccountQuota(account.id),
                  onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleAccountQuota(account.id);
                    }
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountCardTop, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountIdentityCol, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountTitleRow, children: [
                          editingAccountId === account.id ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                            "input",
                            {
                              className: ProviderSettings_default.renameInput,
                              value: editingAccountLabel,
                              onChange: (e) => setEditingAccountLabel(e.target.value),
                              onClick: (e) => e.stopPropagation(),
                              onBlur: () => {
                                void saveRename(account.id);
                              },
                              onKeyDown: (e) => {
                                if (e.key === "Enter") void saveRename(account.id);
                                if (e.key === "Escape") setEditingAccountId(null);
                              },
                              autoFocus: true
                            }
                          ) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                            "span",
                            {
                              className: ProviderSettings_default.accountName,
                              onClick: (e) => {
                                e.stopPropagation();
                                startRename(account.id, account.label);
                              },
                              title: "点击直接重命名",
                              children: account.label
                            }
                          ),
                          account.active ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitCurrentBadge, children: t("accountCurrent") }) : null,
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountTierBadge, "data-tier": tier, children: tier })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.note, children: email })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.actions, onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountChevron, "data-open": isQuotaOpen, children: "▼" }) })
                    ] }),
                    isQuotaOpen ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountExpandQuota, onClick: (e) => e.stopPropagation(), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.blockHeadRow, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("quotaBalance") }),
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                          "button",
                          {
                            type: "button",
                            className: ProviderSettings_default.action,
                            onClick: () => {
                              void readAntigravityQuota?.(account.id);
                            },
                            children: t("readQuota")
                          }
                        )
                      ] }),
                      quota?.groups && quota.groups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quotaCards, children: quota.groups.map((group) => {
                        const groupTitle = group.group === "gemini" ? t("quotaGemini") : t("quotaClaude");
                        return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaCard, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: groupTitle }),
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quotaWindows, children: group.windows.map((win) => {
                            const pct = Math.round(win.remainingFraction * 100);
                            const label = win.window === "5h" ? t("quota5h", { value: pct }) : t("quotaWeeklyFraction", { value: pct });
                            const resetText = win.resetTime ? formatResetTime(win.resetTime) : "";
                            return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaWindowItem, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaWindowHead, children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaWindowLabel, children: label }),
                                resetText ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaResetTime, children: t("quotaResetAt", { time: resetText }) }) : null
                              ] }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("progress", { className: ProviderSettings_default.quotaBar, max: 100, value: pct })
                            ] }, win.window);
                          }) })
                        ] }, group.group);
                      }) }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("quotaNoData") }),
                      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.blockHeadRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("antigravityModels") }) }),
                        antigravity.models === void 0 || antigravity.models.models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("antigravityNoModels") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("ul", { className: ProviderSettings_default.models, children: antigravity.models.models.map((model) => {
                          const isModelDisabled = (accountDisabledMap[account.id]?.includes(model.id) || (account.email ? accountDisabledMap[account.email]?.includes(model.id) : false)) === true;
                          return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("li", { children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.modelName, children: model.name }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.modelToggleRow, children: [
                              model.state === "unavailable" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.modelState, "data-state": "unavailable", children: t("antigravityModelUnavailable") }) : null,
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("label", { className: ProviderSettings_default.switch, title: t("modelToggle"), children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked: !isModelDisabled,
                                    onChange: () => toggleAccountModel(account.id, model.id, account.email)
                                  }
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.switchSlider })
                              ] })
                            ] })
                          ] }, model.id);
                        }) })
                      ] })
                    ] }) : null
                  ]
                },
                account.id
              );
            }) })
          ] }) : null
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.providerCard, "data-provider": "codex", children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
          "div",
          {
            className: ProviderSettings_default.providerCardHead,
            onClick: () => toggleExpand("codex"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerMain, children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.providerIcon, "data-provider": "codex", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ProviderIcon, { provider: "codex" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerTitles, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerTitle, children: t("providerCodex") }),
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerSubtitle, children: codexConnected ? t("accountCount", { count: accounts.accounts.length }) : t("codexNoAccounts") })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerRight, onClick: (e) => e.stopPropagation(), children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerBadge, "data-status": codexConnected ? "ready" : "idle", children: codexConnected ? t("providerStatusConnected") : t("providerStatusIdle") }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                    onClick: () => setSelectedProvider("codex"),
                    children: [
                      t("providerManage"),
                      " →"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                  "span",
                  {
                    className: ProviderSettings_default.accountChevron,
                    "data-open": expanded.codex,
                    onClick: () => toggleExpand("codex"),
                    children: "▼"
                  }
                )
              ] })
            ]
          }
        ),
        expanded.codex && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quickView, children: [
          renderCodexTabs("quick"),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: `${ProviderSettings_default.actions} ${ProviderSettings_default.codexAccountActions}`, hidden: codexPane !== "accounts", children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                disabled: accounts.loginPending === true,
                onClick: () => {
                  void loginCodex().catch(() => {
                  });
                },
                children: accounts.loginPending === true ? t("providerWorking") : t("addAccount")
              }
            ),
            typeof accounts.loginUrl === "string" ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("a", { className: ProviderSettings_default.action, href: accounts.loginUrl, target: "_blank", rel: "noreferrer", children: t("codexOpenLink") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", className: ProviderSettings_default.action, onClick: refreshCodex, children: t("providerRefresh") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
              "button",
              {
                type: "button",
                className: ProviderSettings_default.action,
                disabled: !codexConnected,
                onClick: refreshCodexModels,
                children: t("codexFetchModels")
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.codexPanels, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
              "div",
              {
                className: `${ProviderSettings_default.codexSettings} ${ProviderSettings_default.codexPane}`,
                role: "tabpanel",
                tabIndex: 0,
                id: `${codexTabsId}-quick-panel-settings`,
                "aria-labelledby": `${codexTabsId}-quick-tab-settings`,
                hidden: codexPane !== "settings",
                children: [
                  codexVerbosity && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexVerbositySettings, { ...codexVerbosity, t }),
                  codexContext && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexContextSettings, { ...codexContext, t }),
                  codexSpeed && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexSpeedSettings, { ...codexSpeed, t }),
                  codexImageFeatures && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexImageFeaturesSettings, { ...codexImageFeatures, t }),
                  codexSubtasks && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexSubtasksSettings, { ...codexSubtasks, t }),
                  codexCompaction && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexCompactionSettings, { ...codexCompaction, t }),
                  codexConnection && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(CodexConnectionSettings, { ...codexConnection, t })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
              "div",
              {
                className: `${ProviderSettings_default.codexAccounts} ${ProviderSettings_default.codexPane}`,
                role: "tabpanel",
                tabIndex: 0,
                id: `${codexTabsId}-quick-panel-accounts`,
                "aria-labelledby": `${codexTabsId}-quick-tab-accounts`,
                hidden: codexPane !== "accounts",
                children: [
                  accounts.error ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.error, role: "alert", children: accounts.error }) : null,
                  accounts.accounts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: ProviderSettings_default.note, children: t("codexNoAccounts") }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.accounts, children: accounts.accounts.map((account) => {
                    const usage = accounts.usage[account.id];
                    const usageVal = usage?.status === "ready" ? usage.value : void 0;
                    const weekly = usageVal?.weeklyPercent;
                    const email = maskedEmail(account.email);
                    const isEditing = editingCodexAccountId === account.id;
                    const isQuotaOpen = expandedCodexQuotaAccounts[account.id] === true;
                    return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                      "div",
                      {
                        className: ProviderSettings_default.accountCardButton,
                        role: "button",
                        "aria-label": isQuotaOpen ? t("quotaHide") : t("quotaView"),
                        tabIndex: 0,
                        onClick: () => toggleCodexAccountQuota(account.id),
                        onKeyDown: (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleCodexAccountQuota(account.id);
                          }
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountCardTop, children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountIdentityCol, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountTitleRow, children: [
                                isEditing ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                  "input",
                                  {
                                    className: ProviderSettings_default.renameInput,
                                    value: editingCodexAccountLabel,
                                    onChange: (e) => setEditingCodexAccountLabel(e.target.value),
                                    onClick: (e) => e.stopPropagation(),
                                    onBlur: () => {
                                      void saveRenameCodex(account.id);
                                    },
                                    onKeyDown: (e) => {
                                      if (e.key === "Enter") void saveRenameCodex(account.id);
                                      if (e.key === "Escape") setEditingCodexAccountId(null);
                                    },
                                    autoFocus: true
                                  }
                                ) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                  "span",
                                  {
                                    className: ProviderSettings_default.accountName,
                                    onClick: (e) => {
                                      e.stopPropagation();
                                      startRenameCodex(account.id, account.label);
                                    },
                                    title: "点击直接重命名",
                                    children: account.label
                                  }
                                ),
                                account.active ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitCurrentBadge, children: t("accountCurrent") }) : null,
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountTierBadge, "data-tier": "Pro", children: account.planType ?? "PLUS" }),
                                weekly !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountTierBadge, "data-tier": "Pro", children: t("weeklyQuota", { value: weekly }) }) : null
                              ] }),
                              email === void 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.note, children: email })
                            ] }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.actions, onClick: (e) => e.stopPropagation(), children: [
                              confirmingDeleteId === account.id ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.deleteConfirmRow, onClick: (e) => e.stopPropagation(), children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.deleteConfirmPrompt, children: t("confirmDelete") }),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                  "button",
                                  {
                                    type: "button",
                                    className: `${ProviderSettings_default.action} ${ProviderSettings_default.danger}`,
                                    onClick: (e) => {
                                      e.stopPropagation();
                                      setConfirmingDeleteId(null);
                                      void removeCodexAccount(account.id).catch(() => {
                                      });
                                    },
                                    children: t("confirmYes")
                                  }
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                  "button",
                                  {
                                    type: "button",
                                    className: ProviderSettings_default.action,
                                    onClick: (e) => {
                                      e.stopPropagation();
                                      setConfirmingDeleteId(null);
                                    },
                                    children: t("confirmNo")
                                  }
                                )
                              ] }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "button",
                                {
                                  type: "button",
                                  className: ProviderSettings_default.action,
                                  disabled: accounts.switchingId !== void 0,
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    setConfirmingDeleteId(account.id);
                                  },
                                  children: t("accountRemove")
                                }
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.accountChevron, "data-open": isQuotaOpen, children: "▼" })
                            ] })
                          ] }),
                          isQuotaOpen && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitPanel, onClick: (e) => e.stopPropagation(), children: [
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitSubRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitTeam, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitMuted, children: "Team Name:" }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitText, children: "个人账户" })
                            ] }) }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitUserRow, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: "使用 Google / Password 登录" }),
                              account.accountId ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitDivider, children: "|" }),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { title: account.accountId, children: [
                                  "用户 ID: ",
                                  account.accountId.slice(0, 18),
                                  "..."
                                ] })
                              ] }) : null
                            ] }),
                            (!account.planType || account.planType.toUpperCase() !== "PRO") && usageVal?.shortPercent !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaSection, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaHeader, children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitQuotaTitle, children: "5h" }),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: ProviderSettings_default.cockpitQuotaVal5h, children: [
                                  usageVal?.shortPercent,
                                  "%"
                                ] })
                              ] }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTrack, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "div",
                                {
                                  className: ProviderSettings_default.cockpitFill5h,
                                  style: { width: `${Math.min(100, Math.max(0, usageVal?.shortPercent ?? 0))}%` }
                                }
                              ) }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTimeSub, children: formatCockpitTime(usageVal?.shortResetsAt) })
                            ] }),
                            usageVal?.weeklyPercent !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaSection, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitQuotaHeader, children: [
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.cockpitQuotaTitle, children: "Weekly" }),
                                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { className: ProviderSettings_default.cockpitQuotaValWeekly, children: [
                                  usageVal?.weeklyPercent,
                                  "%"
                                ] })
                              ] }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTrack, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "div",
                                {
                                  className: ProviderSettings_default.cockpitFillWeekly,
                                  style: { width: `${Math.min(100, Math.max(0, usageVal?.weeklyPercent ?? 0))}%` }
                                }
                              ) }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitTimeSub, children: formatCockpitTime(usageVal?.weeklyResetsAt) })
                            ] }),
                            renderCodexQuotaExtras(usageVal),
                            account.subscriptionUntil ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.cockpitSubBanner, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitSubLeft, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("span", { children: [
                                "订阅有效期 ",
                                calcDaysRemaining(new Date(account.subscriptionUntil).getTime())
                              ] }) }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.cockpitSubRight, children: formatDateTime(new Date(account.subscriptionUntil).getTime()) })
                            ] }) : null,
                            codexReset && usage?.status === "ready" && usage.value.resetCredits !== void 0 && /* @__PURE__ */ (0, import_react10.createElement)(CodexResetCredits, { ...codexReset, key: account.id, accountId: account.id, label: account.label, availableCount: usage.value.resetCredits, onReset: () => onCodexReset?.(account.id) }),
                            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.accountModelsBlock, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.blockHeadRow, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.quotaGroupTitle, children: t("codexModels") }) }),
                              renderCodexModels(account)
                            ] }),
                            usage?.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.quotaErrorRow, children: [
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.note, children: t("quotaFailedShort") }),
                              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                                "button",
                                {
                                  type: "button",
                                  className: ProviderSettings_default.action,
                                  onClick: () => {
                                    void readQuota(account.id).catch(() => {
                                    });
                                  },
                                  children: t("readQuota")
                                }
                              )
                            ] })
                          ] })
                        ]
                      },
                      account.id
                    );
                  }) })
                ]
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.providerCard, "data-provider": "claude", children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
          "div",
          {
            className: ProviderSettings_default.providerCardHead,
            onClick: () => toggleExpand("claude"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerMain, children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.providerIcon, "data-provider": "claude", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ProviderIcon, { provider: "claude" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerTitles, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerTitle, children: t("providerClaude") }),
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerSubtitle, children: t("providerClaudeDesc") })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerRight, onClick: (e) => e.stopPropagation(), children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerBadge, "data-status": claude?.status === "ready" ? "ready" : "idle", children: t(claude?.status === "ready" ? "providerStatusConnected" : "providerStatusIdle") }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                    onClick: () => setSelectedProvider("claude"),
                    children: [
                      t("providerManage"),
                      " →"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                  "span",
                  {
                    className: ProviderSettings_default.accountChevron,
                    "data-open": expanded.claude,
                    onClick: () => toggleExpand("claude"),
                    children: "▼"
                  }
                )
              ] })
            ]
          }
        ),
        expanded.claude && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quickView, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ClaudeSettings, { state: claude, load: loadClaude, login: loginClaude, loadModels: loadClaudeModels, t }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("article", { className: ProviderSettings_default.providerCard, "data-provider": "opencode", children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
          "div",
          {
            className: ProviderSettings_default.providerCardHead,
            onClick: () => toggleExpand("opencode"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerMain, children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.providerIcon, "data-provider": "opencode", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ProviderIcon, { provider: "opencode" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerTitles, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerTitle, children: t("providerOpenCode") }),
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerSubtitle, children: isOpencodeConfigured ? opencodeState.models.length > 0 ? `${t("opencodeConfigured")} · ${opencodeState.models.length} 个模型` : t("opencodeConfigured") : t("providerOpenCodeDesc") })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.providerRight, onClick: (e) => e.stopPropagation(), children: [
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.providerBadge, "data-status": isOpencodeConfigured ? "ready" : "idle", children: isOpencodeConfigured ? t("opencodeConfigured") : t("opencodeNotConfigured") }),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                    onClick: () => setSelectedProvider("opencode"),
                    children: [
                      t("providerManage"),
                      " →"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                  "span",
                  {
                    className: ProviderSettings_default.accountChevron,
                    "data-open": expanded.opencode,
                    onClick: () => toggleExpand("opencode"),
                    children: "▼"
                  }
                )
              ] })
            ]
          }
        ),
        expanded.opencode && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: ProviderSettings_default.quickView, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.opencodeConfigSection, children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.fieldGroup, children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("label", { className: ProviderSettings_default.fieldLabel, children: t("opencodeApiKey") }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: ProviderSettings_default.inputWithAction, children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "input",
                {
                  type: showOpencodeKey ? "text" : "password",
                  className: ProviderSettings_default.input,
                  placeholder: t("opencodeApiKeyPlaceholder"),
                  value: stagedOpencodeKey,
                  onChange: (e) => setStagedOpencodeKey(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "button",
                {
                  type: "button",
                  className: ProviderSettings_default.action,
                  onClick: () => setShowOpencodeKey(!showOpencodeKey),
                  children: showOpencodeKey ? "隐藏" : "显示"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "button",
                {
                  type: "button",
                  className: `${ProviderSettings_default.action} ${ProviderSettings_default.primary}`,
                  onClick: handleSaveOpencode,
                  children: t("opencodeSave")
                }
              )
            ] })
          ] }),
          opencodeSaveMsg && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: ProviderSettings_default.saveSuccessMsg, children: opencodeSaveMsg })
        ] }) })
      ] })
    ] })
  ] });
}

// src/client/CodexOriginalImageToolView.tsx
var import_react14 = require("react");

// src/client/codex-image-annotations.ts
function normalizeCodexImageAnnotations(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) throw new Error("Add between 1 and 20 image annotations");
  return value.map((annotation, index) => {
    if (!Number.isFinite(annotation.x) || annotation.x < 0 || annotation.x > 1 || !Number.isFinite(annotation.y) || annotation.y < 0 || annotation.y > 1 || typeof annotation.note !== "string" || annotation.note.trim() === "" || annotation.note.length > 500) {
      throw new Error(`Complete the note for image annotation ${index + 1}`);
    }
    return { x: annotation.x, y: annotation.y, note: annotation.note.trim() };
  });
}
function defaultCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}
function encodePng(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error("Could not encode the numbered reference image"));
  }, "image/png"));
}
function drawPin(context, number, x, y, width, height) {
  const radius = Math.max(8, Math.min(18, Math.round(Math.min(width, height) * 0.02)));
  const edge = radius + 3;
  const targetX = x * (width - 1), targetY = y * (height - 1);
  const centerX = Math.max(edge, Math.min(width - edge, targetX));
  const centerY = Math.max(edge, Math.min(height - edge, targetY));
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fillStyle = "#e11d48";
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = "#111827";
  context.stroke();
  context.lineWidth = 1.5;
  context.strokeStyle = "#ffffff";
  context.stroke();
  context.fillStyle = "#ffffff";
  context.font = `700 ${Math.round(radius * 1.15)}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(String(number), centerX, centerY);
}
async function createCodexLocationReference(source, annotations, limits, maximumBytes, options = {}) {
  const normalized = normalizeCodexImageAnnotations(annotations);
  if (!limits.mediaTypes.includes("image/png") || !Number.isSafeInteger(maximumBytes) || maximumBytes <= 0) {
    throw new Error("The current image limits do not allow a numbered PNG reference");
  }
  const createBitmap = options.createImageBitmap ?? globalThis.createImageBitmap;
  if (typeof createBitmap !== "function") throw new Error("Image annotation rendering is unavailable in this browser");
  const bitmap = await createBitmap(source);
  try {
    const width = bitmap.width, height = bitmap.height;
    if (!Number.isSafeInteger(width) || width < 64 || !Number.isSafeInteger(height) || height < 64) throw new Error("The source image is too small to annotate");
    if (options.expectedWidth !== void 0 && options.expectedWidth !== width || options.expectedHeight !== void 0 && options.expectedHeight !== height) throw new Error("The displayed source dimensions changed; reopen the image before annotating");
    let scale = Math.min(1, limits.maxImageDimension / width, limits.maxImageDimension / height, Math.sqrt(limits.maxImagePixels / (width * height)));
    const maxBytes = Math.min(maximumBytes, limits.maxImageBytes);
    const makeCanvas = options.createCanvas ?? defaultCanvas;
    for (let attempt = 0; attempt < 10 && Math.min(width, height) * scale >= 64; attempt++, scale *= 0.82) {
      const canvas = makeCanvas(Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale)));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image annotation canvas is unavailable");
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      normalized.forEach((annotation, index) => drawPin(context, index + 1, annotation.x, annotation.y, canvas.width, canvas.height));
      const blob = await encodePng(canvas);
      if (blob.size <= maxBytes) return new File([blob], "codex-location-reference.png", { type: "image/png" });
    }
    throw new Error("The numbered reference image cannot fit the current image-size limit");
  } finally {
    bitmap.close?.();
  }
}

// src/client/image-studio-images.ts
async function fitEraseMask(file, width, height) {
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width === width && bitmap.height === height) return file;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image canvas unavailable");
    context.imageSmoothingEnabled = false;
    context.drawImage(bitmap, 0, 0, width, height);
    return await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(new File([blob], file.name, { type: "image/png" })) : reject(new Error("Mask encoding failed")), "image/png"));
  } finally {
    bitmap.close();
  }
}

// src/client/codex-image-composer.ts
function imageInputState(state) {
  const current = state;
  return { ...state, imageIds: current.attachmentIds ?? current.imageIds ?? ["unsupported-composer"] };
}
function imageInputActions(actions) {
  const current = actions;
  return {
    setDraft: (text) => actions.setDraft(text),
    addImages: (ids) => typeof current.addAttachments === "function" ? current.addAttachments(ids) : typeof actions.addImages === "function" ? actions.addImages(ids) : false,
    removeImage: (id) => {
      if (typeof current.removeAttachment === "function") current.removeAttachment(id);
      else actions.removeImage?.(id);
    }
  };
}
function imageConversation(value, sessionId) {
  if (!value || typeof value !== "object") return void 0;
  const service = value;
  if (typeof service.createDrafts === "function" && typeof service.releaseDraftAttachments === "function") return {
    createDraftImages: (files) => service.createDrafts(sessionId, files),
    releaseDraftImages: (drafts) => service.releaseDraftAttachments(drafts)
  };
  if (typeof service.createDraftImages === "function" && typeof service.releaseDraftImages === "function") return {
    createDraftImages: (files) => service.createDraftImages(files),
    releaseDraftImages: (drafts) => service.releaseDraftImages(drafts)
  };
  return void 0;
}

// src/client/codex-image-edit.ts
function record2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
}
async function imageEditSettings(rpc, signal) {
  const response = await rpc.call("/api", "codex-subscription/preferences/status", {}, signal);
  if (response?.ok !== true) throw new Error("Could not read Codex image settings");
  const value = record2(response.value), limits = record2(value?.imageLimits);
  if (!limits || !["maxImageBytes", "maxImagesPerMessage", "maxMessageImageBytes", "maxImagePixels", "maxImageDimension"].every((k) => Number.isSafeInteger(limits[k]) && limits[k] > 0) || !Array.isArray(limits.mediaTypes) || !limits.mediaTypes.every((v) => ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(String(v)))) throw new Error("Image attachment limits unavailable");
  return { imageEditing: value?.imageEditing === true, imageAnnotations: value?.imageAnnotations === true, imageSketch: value?.imageSketch === true, limits };
}
function assertEmptyImageDraft(props, state) {
  const current = imageInputState(state);
  if (!props.isCodexRoute()) throw new Error(props.t("codexAnnotationRouteRequired"));
  if (current.phase !== "plain" || current.imageIds.length || (current.occurrences?.length ?? 0)) throw new Error(props.t("codexAnnotationComposerBusy"));
  return current;
}
function commitImageDraft(props, state, files, prompt) {
  const current = assertEmptyImageDraft(props, state), conversation = props.conversation;
  if (!conversation) throw new Error(props.t("codexAnnotationUnavailable"));
  const actions = imageInputActions(props.inputActions), drafts = conversation.createDraftImages(files);
  let attached = false;
  try {
    if (!actions.addImages(drafts.map((d) => d.id))) throw new Error(props.t("codexAnnotationComposerBusy"));
    attached = true;
    actions.setDraft([current.draft, prompt].filter(Boolean).join("\n\n"));
  } catch (e) {
    if (attached) for (const d of drafts) actions.removeImage(d.id);
    conversation.releaseDraftImages(drafts);
    throw e;
  }
}
async function validateEditFiles(files, limits) {
  if (!files.length || files.length > limits.maxImagesPerMessage || files.reduce((sum, f) => sum + f.size, 0) > limits.maxMessageImageBytes) throw new Error("Image attachment limits exceeded");
  for (const file of files) {
    if (!limits.mediaTypes.includes(file.type) || file.size < 1 || file.size > limits.maxImageBytes) throw new Error("Image attachment limits exceeded");
    const bitmap = await createImageBitmap(file);
    try {
      if (bitmap.width > limits.maxImageDimension || bitmap.height > limits.maxImageDimension || bitmap.width * bitmap.height > limits.maxImagePixels) throw new Error("Image dimensions exceed attachment limits");
    } finally {
      bitmap.close();
    }
  }
}

// src/client/CodexImageViewer.tsx
var import_react12 = require("react");

// src/client/image-studio-model.ts
var newDrawing = () => ({ version: 1, width: 1024, height: 1024, background: "#ffffff", layers: [{ id: crypto.randomUUID(), name: "1", visible: true, locked: false, objects: [] }] });
var clamp = (n, min, max) => Math.min(max, Math.max(min, n));
function imagePoint(clientX, clientY, rect) {
  if (rect.width <= 0 || rect.height <= 0) throw new Error("Image geometry unavailable");
  return { x: clamp((clientX - rect.left) / rect.width, 0, 1), y: clamp((clientY - rect.top) / rect.height, 0, 1) };
}
function smoothPoints(points, amount) {
  if (points.length < 3 || amount === 0) return points;
  return points.map((p, i) => i === 0 || i === points.length - 1 ? p : {
    x: p.x * (1 - amount) + (points[i - 1].x + points[i + 1].x) / 2 * amount,
    y: p.y * (1 - amount) + (points[i - 1].y + points[i + 1].y) / 2 * amount
  });
}
function insideImage(x, y, rect) {
  return rect.width > 0 && rect.height > 0 && x >= rect.left && x <= rect.left + rect.width && y >= rect.top && y <= rect.top + rect.height;
}
function objectBounds(o) {
  if (o.kind === "image") return { x: o.x, y: o.y, width: (o.imageWidth ?? 1) * o.scale, height: (o.imageHeight ?? 1) * o.scale };
  const first = o.points[0] ?? { x: 0, y: 0 };
  if (o.kind === "text") return { x: o.x + first.x * o.scale, y: o.y + first.y * o.scale - o.width * o.scale, width: Math.max(o.width, (o.text?.length ?? 1) * o.width * 0.65) * o.scale, height: o.width * 1.4 * o.scale };
  let minX = first.x, maxX = first.x, minY = first.y, maxY = first.y;
  for (const p of o.points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return { x: o.x + minX * o.scale, y: o.y + minY * o.scale, width: Math.max(1, maxX - minX) * o.scale, height: Math.max(1, maxY - minY) * o.scale };
}
function segmentDistance(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, length = dx * dx + dy * dy, t = length ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / length, 0, 1) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
function hitObject(o, p) {
  if (o.kind === "eraser") return false;
  const b = objectBounds(o), margin = Math.max(6, o.width * o.scale / 2);
  if (!(p.x >= b.x - margin && p.x <= b.x + b.width + margin && p.y >= b.y - margin && p.y <= b.y + b.height + margin)) return false;
  if (o.kind === "image" || o.kind === "text") return true;
  const q = { x: (p.x - o.x) / o.scale, y: (p.y - o.y) / o.scale }, radius = margin / o.scale, a = o.points[0], z = o.points.at(-1);
  let points = o.points;
  if (o.kind === "rectangle") points = [a, { x: z.x, y: a.y }, z, { x: a.x, y: z.y }, a];
  if (o.kind === "ellipse") {
    const rx = Math.abs(z.x - a.x) / 2, ry = Math.abs(z.y - a.y) / 2;
    if (!rx || !ry) return segmentDistance(q, a, z) <= radius;
    const normalized = Math.hypot((q.x - (a.x + z.x) / 2) / rx, (q.y - (a.y + z.y) / 2) / ry);
    return Math.abs(normalized - 1) * Math.min(rx, ry) <= radius;
  }
  if (o.kind === "curve") {
    const m = o.points[1] ?? a;
    points = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return { x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * m.x + t * t * z.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * m.y + t * t * z.y };
    });
  }
  if (points.length === 1) return Math.hypot(q.x - a.x, q.y - a.y) <= radius;
  for (let i = 1; i < points.length; i++) if (segmentDistance(q, points[i - 1], points[i]) <= radius) return true;
  return false;
}
function decodeDrawing(value) {
  const d = value;
  if (!d || d.version !== 1 || !Number.isSafeInteger(d.width) || !Number.isSafeInteger(d.height) || d.width < 64 || d.height < 64 || d.width > 4096 || d.height > 4096 || !/^#[0-9a-f]{6}$/i.test(d.background) && d.background !== "transparent" || !Array.isArray(d.layers) || d.layers.length < 1 || d.layers.length > 30) throw new Error("Invalid drawing document");
  let count = 0, pointCount = 0, dataBytes = 0;
  const ids = /* @__PURE__ */ new Set();
  for (const layer of d.layers) {
    if (!layer || typeof layer.id !== "string" || ids.has(layer.id) || typeof layer.name !== "string" || layer.name.length > 100 || typeof layer.visible !== "boolean" || typeof layer.locked !== "boolean" || !Array.isArray(layer.objects)) throw new Error("Invalid layer");
    ids.add(layer.id);
    for (const o of layer.objects) {
      if (!o || typeof o.id !== "string" || ids.has(o.id) || !["pen", "pencil", "highlighter", "eraser", "line", "arrow", "rectangle", "ellipse", "curve", "text", "image"].includes(o.kind) || !/^#[0-9a-f]{6}$/i.test(o.color) || ![o.width, o.opacity, o.x, o.y, o.scale].every(Number.isFinite) || o.width < 1 || o.width > 300 || o.opacity < 0 || o.opacity > 1 || o.scale < 0.01 || o.scale > 100 || !Array.isArray(o.points) || o.points.length < 1 || !o.points.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Math.abs(p.x) <= 16384 && Math.abs(p.y) <= 16384) || Math.abs(o.x) > 16384 || Math.abs(o.y) > 16384 || o.text !== void 0 && (typeof o.text !== "string" || o.text.length > 1e3)) throw new Error("Invalid drawing object");
      ids.add(o.id);
      count++;
      pointCount += o.points.length;
      if (o.kind === "image") {
        if (typeof o.data !== "string" || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(o.data) || !Number.isSafeInteger(o.imageWidth) || !Number.isSafeInteger(o.imageHeight) || o.imageWidth < 1 || o.imageHeight < 1 || o.imageWidth > 4096 || o.imageHeight > 4096) throw new Error("Invalid embedded image");
        dataBytes += o.data.length;
      }
      if (count > 2e3 || pointCount > 2e5 || dataBytes > 12 * 1024 * 1024) throw new Error("Drawing exceeds limits");
    }
  }
  return structuredClone(d);
}
function pathObject(c, o) {
  const a = o.points[0], b = o.points.at(-1);
  c.beginPath();
  if (o.kind === "rectangle") c.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
  else if (o.kind === "ellipse") c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
  else if (o.kind === "curve") {
    const mid = o.points[1] ?? a;
    c.moveTo(a.x, a.y);
    c.quadraticCurveTo(mid.x, mid.y, b.x, b.y);
  } else {
    c.moveTo(a.x, a.y);
    for (const p of o.points.slice(1)) c.lineTo(p.x, p.y);
  }
  c.stroke();
  if (o.points.length === 1) {
    c.beginPath();
    c.arc(a.x, a.y, o.width / 2, 0, Math.PI * 2);
    c.fill();
  }
  if (o.kind === "arrow") {
    const angle = Math.atan2(b.y - a.y, b.x - a.x), len = Math.max(12, o.width * 3);
    c.beginPath();
    c.moveTo(b.x - len * Math.cos(angle - 0.5), b.y - len * Math.sin(angle - 0.5));
    c.lineTo(b.x, b.y);
    c.lineTo(b.x - len * Math.cos(angle + 0.5), b.y - len * Math.sin(angle + 0.5));
    c.stroke();
  }
}
async function renderDrawing(d, canvas, images = /* @__PURE__ */ new Map()) {
  canvas.width = d.width;
  canvas.height = d.height;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Canvas unavailable");
  c.clearRect(0, 0, d.width, d.height);
  if (d.background !== "transparent") {
    c.fillStyle = d.background;
    c.fillRect(0, 0, d.width, d.height);
  }
  for (const layer of d.layers) {
    if (!layer.visible) continue;
    const surface = document.createElement("canvas");
    surface.width = d.width;
    surface.height = d.height;
    const lc = surface.getContext("2d");
    if (!lc) throw new Error("Canvas unavailable");
    for (const o of layer.objects) {
      lc.save();
      lc.translate(o.x, o.y);
      lc.scale(o.scale, o.scale);
      lc.globalAlpha = o.opacity;
      lc.lineCap = "round";
      lc.lineJoin = "round";
      lc.strokeStyle = o.color;
      lc.fillStyle = o.color;
      lc.lineWidth = o.width;
      if (o.kind === "eraser") lc.globalCompositeOperation = "destination-out";
      if (o.kind === "image" && o.data) {
        let img = images.get(o.data);
        if (!img) {
          img = new Image();
          img.src = o.data;
          await img.decode();
          images.set(o.data, img);
        }
        lc.drawImage(img, 0, 0, o.imageWidth, o.imageHeight);
      } else if (o.kind === "text") {
        lc.font = `${o.width}px sans-serif`;
        lc.fillText(o.text ?? "", o.points[0].x, o.points[0].y);
      } else {
        if (o.kind === "pencil") {
          lc.globalAlpha *= 0.7;
          lc.setLineDash([Math.max(1, o.width * 0.3), Math.max(0.5, o.width * 0.12)]);
        }
        pathObject(lc, o);
      }
      lc.restore();
    }
    c.drawImage(surface, 0, 0);
    surface.width = 1;
    surface.height = 1;
  }
}
function canvasPng(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(new File([blob], "codex-sketch.png", { type: "image/png" })) : reject(new Error("PNG encoding failed")), "image/png"));
}
async function imageFile(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024) throw new Error("Import a PNG, JPEG or WebP smaller than 12 MB");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2048 / bitmap.width, 2048 / bitmap.height), canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const c = canvas.getContext("2d");
    if (!c) throw new Error("Canvas unavailable");
    c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return { id: crypto.randomUUID(), kind: "image", points: [{ x: 0, y: 0 }], color: "#000000", width: 1, opacity: 1, x: 0, y: 0, scale: 1, data: canvas.toDataURL("image/png"), imageWidth: canvas.width, imageHeight: canvas.height };
  } finally {
    bitmap.close();
  }
}
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
}
var DRAWING_STORAGE = "dpe:sketch-drafts:v1";
function loadDrawings(storage) {
  try {
    const value = JSON.parse(storage.getItem(DRAWING_STORAGE) ?? "[]");
    if (!Array.isArray(value) || value.length > 20) return [];
    return value.filter((item) => typeof item.id === "string" && typeof item.name === "string" && item.name.length <= 100 && Number.isFinite(item.updated)).flatMap((item) => {
      try {
        return [{ ...item, document: decodeDrawing(item.document) }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}
function saveDrawing(storage, item) {
  const records = loadDrawings(storage).filter((d) => d.id !== item.id);
  if (records.length >= 20) throw new Error("Only 20 local drawings can be saved; remove a draft first");
  const next = [{ ...item, document: decodeDrawing(item.document) }, ...records];
  storage.setItem(DRAWING_STORAGE, JSON.stringify(next));
  return next;
}

// src/client/image-studio-modal.tsx
var import_react11 = require("react");

// dsh-provider-extension-css:src/client/ImageStudio.module.css
var cssText4 = ".dpe_viewerDialog_SI_7AW,.dpe_sketchDialog_SI_7AW{box-sizing:border-box;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font:13px/1.4 system-ui}.dpe_viewerDialog_SI_7AW{background:color-mix(in srgb,var(--dsw-alias-bg-base) 85%,transparent);border:0;width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;padding:0;position:fixed;inset:0}.dpe_viewerDialog_SI_7AW::backdrop,.dpe_sketchDialog_SI_7AW::backdrop{background:color-mix(in srgb,var(--dsw-alias-bg-base) 65%,transparent);backdrop-filter:blur(13px)}.dpe_viewerDialog_SI_7AW button,.dpe_sketchDialog_SI_7AW button,.dpe_viewerDialog_SI_7AW a{color:inherit;font:inherit;cursor:pointer;justify-content:center;align-items:center;gap:6px;text-decoration:none;display:inline-flex}.dpe_viewerDialog_SI_7AW button:disabled,.dpe_sketchDialog_SI_7AW button:disabled{opacity:.4;cursor:default}.dpe_viewerDialog_SI_7AW button:focus-visible,.dpe_sketchDialog_SI_7AW button:focus-visible,.dpe_viewerDialog_SI_7AW input:focus-visible,.dpe_sketchDialog_SI_7AW input:focus-visible,.dpe_viewerDialog_SI_7AW textarea:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}.dpe_viewerTitle_SI_7AW{z-index:2;color:var(--dsw-alias-label-secondary);position:absolute;top:22px;left:24px}.dpe_close_SI_7AW{z-index:8;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);border-radius:50%;width:42px;height:42px;position:absolute;top:18px;right:20px}.dpe_stage_SI_7AW{touch-action:none;user-select:none;cursor:grab;justify-content:center;align-items:center;display:flex;position:absolute;inset:68px 24px 100px;overflow:hidden}.dpe_stage_SI_7AW[data-mode=mark],.dpe_stage_SI_7AW[data-mode=erase]{cursor:crosshair}.dpe_surface_SI_7AW{transform-origin:50%;flex:none;line-height:0;position:relative}.dpe_surface_SI_7AW img{user-select:none;-webkit-user-drag:none;pointer-events:none;border-radius:12px;width:100%;height:100%;display:block}.dpe_surface_SI_7AW canvas{pointer-events:none;width:100%;height:100%;position:absolute;inset:0}.dpe_toolbar_SI_7AW{z-index:6;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);max-width:calc(100vw - 32px);box-shadow:0 10px 34px color-mix(in srgb,var(--dsw-alias-label-primary) 15%,transparent);border-radius:28px;align-items:center;gap:3px;padding:5px;display:flex;position:absolute;bottom:22px;left:50%;transform:translate(-50%)}.dpe_tool_SI_7AW{white-space:nowrap;background:0 0;border:0;border-radius:20px;min-width:36px;height:36px;padding:0 9px}.dpe_tool_SI_7AW:hover,.dpe_tool_SI_7AW[aria-pressed=true]{background:var(--dsw-alias-bg-layer-2)}.dpe_primary_SI_7AW{background:var(--dsw-alias-brand-primary);border:0;border-radius:22px;padding:9px 16px;color:var(--dsw-alias-bg-base)!important}.dpe_divider_SI_7AW{background:var(--dsw-alias-border-l2);width:1px;height:20px}.dpe_notePin_SI_7AW{z-index:3;border:2px solid var(--dsw-alias-bg-base);background:var(--dsw-alias-label-primary);touch-action:none;border-radius:50%;width:28px;height:28px;position:absolute;transform:translate(-50%,-50%);color:var(--dsw-alias-bg-base)!important;font-weight:700!important}.dpe_notePin_SI_7AW[aria-pressed=true]{background:var(--dsw-alias-brand-primary)}.dpe_note_SI_7AW{z-index:5;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);width:min(300px,100vw - 36px);box-shadow:0 14px 38px color-mix(in srgb,var(--dsw-alias-label-primary) 15%,transparent);border-radius:18px;align-items:center;gap:6px;padding:8px;display:flex;position:absolute}.dpe_note_SI_7AW textarea{resize:vertical;width:0;min-height:42px;max-height:160px;color:inherit;font:inherit;background:0 0;border:0;flex:1;padding:4px}.dpe_eraseBar_SI_7AW{z-index:6;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);border-radius:24px;align-items:center;gap:8px;padding:7px 12px;display:flex;position:absolute;top:18px;left:50%;transform:translate(-50%)}.dpe_eraseBar_SI_7AW label{white-space:nowrap;align-items:center;gap:5px;display:flex}.dpe_notice_SI_7AW{background:var(--dsw-alias-bg-overlay);max-width:calc(100vw - 40px);color:var(--dsw-alias-label-secondary);text-align:center;z-index:6;border-radius:12px;margin:0;padding:7px 12px;position:absolute;bottom:74px;left:50%;transform:translate(-50%)}.dpe_notice_SI_7AW[role=alert]{color:var(--dsw-alias-state-error-primary)}.dpe_menu_SI_7AW{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);border-radius:12px;flex-direction:column;padding:5px;display:flex;position:absolute;bottom:46px;left:0}.dpe_sketchDialog_SI_7AW{border:1px solid var(--dsw-alias-border-l2);border-radius:18px;width:min(1280px,100vw - 24px);max-width:none;height:94dvh;max-height:94dvh;margin:auto;padding:12px;overflow:hidden}.dpe_sketchDialog_SI_7AW[open]{flex-direction:column;gap:8px;display:flex}.dpe_sketchDialog_SI_7AW *{box-sizing:border-box}.dpe_sketchHeader_SI_7AW{border-bottom:1px solid var(--dsw-alias-border-l1);flex:none;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:12px;min-height:44px;padding:0 0 8px;display:grid}.dpe_headerLeading_SI_7AW,.dpe_headerSettings_SI_7AW,.dpe_headerActions_SI_7AW{align-items:center;gap:8px;min-width:0;display:flex}.dpe_headerLeading_SI_7AW{grid-area:1/1}.dpe_headerSettings_SI_7AW{grid-area:1/2}.dpe_headerActions_SI_7AW{grid-area:1/3;justify-content:flex-end}.dpe_sketchHeading_SI_7AW{white-space:nowrap;text-overflow:ellipsis;flex:0 auto;margin-right:4px;font-size:14px;font-weight:600;overflow:hidden}.dpe_sketchDialog_SI_7AW .dpe_tool_SI_7AW{white-space:nowrap;background:0 0;border:1px solid #0000;border-radius:9px;height:36px;min-height:36px;padding:0 10px;line-height:1}.dpe_sketchDialog_SI_7AW .dpe_tool_SI_7AW svg{flex:none;display:block}.dpe_sketchDialog_SI_7AW .dpe_tool_SI_7AW:hover:not(:disabled),.dpe_sketchDialog_SI_7AW .dpe_tool_SI_7AW[aria-pressed=true]{background:var(--dsw-alias-bg-layer-2)}.dpe_sketchHeader_SI_7AW .dpe_tool_SI_7AW[aria-pressed=true]{border-color:var(--dsw-alias-border-l1)}.dpe_sketchHeader_SI_7AW .dpe_primary_SI_7AW{white-space:nowrap;border-radius:10px;height:36px;padding:0 14px;font-weight:500;line-height:1}.dpe_sketchDialog_SI_7AW .dpe_headerRatio_SI_7AW{border-radius:9px;min-width:126px;max-width:164px;height:36px;padding:0 10px;line-height:1}.dpe_pill_SI_7AW,.dpe_headerZoom_SI_7AW{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:10px;flex:none;align-items:center;gap:2px;height:36px;padding:1px;display:inline-flex}.dpe_pill_SI_7AW .dpe_tool_SI_7AW,.dpe_headerZoom_SI_7AW .dpe_tool_SI_7AW{border:0;border-radius:7px;width:32px;min-width:32px;height:32px;min-height:32px;padding:0}.dpe_headerZoom_SI_7AW .dpe_tool_SI_7AW:nth-child(2){width:52px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}.dpe_sketchDialog_SI_7AW .dpe_headerClose_SI_7AW{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:10px;flex:none;width:36px;height:36px;padding:0}.dpe_sketchDialog_SI_7AW .dpe_headerClose_SI_7AW:hover{background:var(--dsw-alias-bg-layer-2)}@media (width<=520px){.dpe_headerSettings_SI_7AW>.dpe_tool_SI_7AW{padding:0 8px}.dpe_sketchDialog_SI_7AW .dpe_headerSettings_SI_7AW .dpe_headerRatio_SI_7AW{min-width:104px;padding:0 8px;font-size:12px}.dpe_headerZoom_SI_7AW .dpe_tool_SI_7AW{width:28px;min-width:28px}.dpe_headerZoom_SI_7AW .dpe_tool_SI_7AW:nth-child(2){width:42px}}@media (width<=1100px){.dpe_sketchHeading_SI_7AW{display:none}.dpe_sketchHeader_SI_7AW{gap:8px}}@media (width<=760px){.dpe_sketchHeader_SI_7AW{grid-template-columns:minmax(0,1fr) auto;gap:6px 8px}.dpe_headerActions_SI_7AW{grid-area:1/2}.dpe_headerSettings_SI_7AW{grid-area:2/1/auto/-1;justify-content:center}.dpe_headerLeading_SI_7AW,.dpe_headerSettings_SI_7AW,.dpe_headerActions_SI_7AW{gap:4px}.dpe_sketchHeader_SI_7AW .dpe_primary_SI_7AW{padding:0 10px}.dpe_sketchDialog_SI_7AW .dpe_headerRatio_SI_7AW{min-width:114px}}.dpe_board_SI_7AW{background:var(--dsw-alias-bg-layer-2);touch-action:none;border-radius:12px;flex:1;justify-content:center;align-items:center;min-height:0;display:flex;position:relative;overflow:hidden}.dpe_boardSurface_SI_7AW{transform-origin:50%;box-shadow:0 2px 12px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent);flex:none;position:relative}.dpe_boardSurface_SI_7AW canvas{pointer-events:none;width:100%;height:100%;display:block}.dpe_selection_SI_7AW{border:1px dashed var(--dsw-alias-brand-primary);pointer-events:none;position:absolute}.dpe_controls_SI_7AW{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:16px;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;padding:6px 10px;display:flex}.dpe_controls_SI_7AW label{min-height:28px;color:var(--dsw-alias-label-secondary);white-space:nowrap;align-items:center;gap:8px;font-size:12px;display:flex}.dpe_rangeControl_SI_7AW{vertical-align:middle;align-items:center;gap:8px;width:132px;min-width:0;max-width:100%;display:inline-flex}.dpe_sketchDialog_SI_7AW .dpe_rangeInput_SI_7AW,.dpe_viewerDialog_SI_7AW .dpe_rangeInput_SI_7AW{-webkit-appearance:none;appearance:none;cursor:pointer;background:0 0;border:0;border-radius:6px;flex:auto;width:88px;min-width:0;height:28px;margin:0;padding:0}.dpe_rangeInput_SI_7AW::-webkit-slider-runnable-track{background:linear-gradient(to right,var(--dsw-alias-label-primary) 0%,var(--dsw-alias-label-primary) var(--studio-range-fill),var(--dsw-alias-border-l2) var(--studio-range-fill),var(--dsw-alias-border-l2) 100%);border:0;border-radius:999px;height:4px}.dpe_rangeInput_SI_7AW::-webkit-slider-thumb{box-sizing:border-box;-webkit-appearance:none;appearance:none;border:2px solid var(--dsw-alias-bg-layer-1);background:var(--dsw-alias-label-primary);width:14px;height:14px;box-shadow:0 0 0 1px var(--dsw-alias-border-l2);border-radius:50%;margin-top:-5px}.dpe_rangeInput_SI_7AW::-moz-range-track{background:var(--dsw-alias-border-l2);border:0;border-radius:999px;height:4px}.dpe_rangeInput_SI_7AW::-moz-range-progress{background:var(--dsw-alias-label-primary);border-radius:999px;height:4px}.dpe_rangeInput_SI_7AW::-moz-range-thumb{border:2px solid var(--dsw-alias-bg-layer-1);background:var(--dsw-alias-label-primary);width:10px;height:10px;box-shadow:0 0 0 1px var(--dsw-alias-border-l2);border-radius:50%}.dpe_rangeInput_SI_7AW:disabled{opacity:.4;cursor:default}.dpe_rangeValue_SI_7AW{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);height:24px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;white-space:nowrap;border-radius:6px;flex:0 0 36px;justify-content:center;align-items:center;padding:0 3px;font:11px/1 system-ui;display:inline-flex;overflow:hidden}.dpe_properties_SI_7AW .dpe_rangeControl_SI_7AW{width:100%}.dpe_controls_SI_7AW button{background:0 0;border:0;border-radius:10px;flex-direction:column;gap:2px;min-height:40px;padding:5px 8px;font-size:11px}.dpe_controls_SI_7AW button[aria-pressed=true]{background:var(--dsw-alias-bg-layer-2);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2)}.dpe_sketchDialog_SI_7AW select,.dpe_sketchDialog_SI_7AW input:not([type=range]):not([type=color]):not([type=checkbox]){border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:inherit;font:inherit;border-radius:8px;padding:6px 8px}.dpe_layers_SI_7AW{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);width:232px;max-width:calc(100% - 24px);max-height:calc(100% - 24px);box-shadow:0 6px 20px color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent);z-index:3;border-radius:12px;padding:12px;font-size:12px;position:absolute;top:12px;right:12px;overflow:auto}.dpe_layers_SI_7AW header{justify-content:space-between;align-items:center;height:28px;margin-bottom:8px;display:flex}.dpe_layers_SI_7AW header strong,.dpe_properties_SI_7AW strong{font-size:12px;font-weight:600}.dpe_layers_SI_7AW header .dpe_tool_SI_7AW{width:28px;min-width:28px;height:28px;min-height:28px;padding:0}.dpe_layerRow_SI_7AW{border:1px solid #0000;border-radius:8px;align-items:center;gap:6px;min-height:34px;margin:4px 0;padding:0 8px;display:flex}.dpe_layerRow_SI_7AW[data-active=true]{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}.dpe_layerRow_SI_7AW .dpe_tool_SI_7AW{text-overflow:ellipsis;flex:1;justify-content:flex-start;height:32px;min-height:32px;padding:0 2px;overflow:hidden}.dpe_panelField_SI_7AW,.dpe_properties_SI_7AW label{color:var(--dsw-alias-label-secondary);grid-template-columns:70px minmax(0,1fr);align-items:center;gap:8px;margin-top:10px;display:grid}.dpe_panelField_SI_7AW input{width:100%;min-width:0}.dpe_panelCheck_SI_7AW{color:var(--dsw-alias-label-secondary);align-items:center;gap:8px;margin:10px 0;display:flex}.dpe_layers_SI_7AW input[type=checkbox]{width:14px;height:14px;accent-color:var(--dsw-alias-brand-primary);flex:none;margin:0}.dpe_sketchDialog_SI_7AW input[type=color]{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);cursor:pointer;border-radius:6px;flex:none;width:34px;height:28px;margin:0;padding:3px}.dpe_sketchDialog_SI_7AW input[type=color]::-webkit-color-swatch-wrapper{padding:0}.dpe_sketchDialog_SI_7AW input[type=color]::-webkit-color-swatch{border:0;border-radius:3px}.dpe_layerActions_SI_7AW{grid-template-columns:1fr 1fr;gap:4px;margin-top:8px;display:grid}.dpe_layers_SI_7AW .dpe_layerActions_SI_7AW .dpe_tool_SI_7AW,.dpe_layers_SI_7AW>.dpe_tool_SI_7AW,.dpe_properties_SI_7AW>.dpe_tool_SI_7AW{border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:7px;height:30px;min-height:30px;font-size:12px}.dpe_layers_SI_7AW>.dpe_tool_SI_7AW,.dpe_properties_SI_7AW>.dpe_tool_SI_7AW{width:100%;margin-top:8px}.dpe_properties_SI_7AW{border-top:1px solid var(--dsw-alias-border-l1);flex-direction:column;gap:8px;margin-top:12px;padding-top:12px;display:flex}.dpe_properties_SI_7AW label{margin-top:0}.dpe_properties_SI_7AW>input{width:100%;min-width:0}.dpe_files_SI_7AW{z-index:4;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);border-radius:16px;flex-direction:column;gap:8px;width:min(340px,100% - 16px);max-height:calc(100% - 16px);padding:12px;display:flex;position:absolute;top:8px;left:8px;overflow:auto}.dpe_draftRow_SI_7AW{border-bottom:1px solid var(--dsw-alias-border-l1);gap:4px;display:flex}.dpe_draftRow_SI_7AW button:first-child{flex:1;justify-content:flex-start}.dpe_status_SI_7AW{color:var(--dsw-alias-label-secondary);text-align:center;margin:0;font-size:12px}.dpe_status_SI_7AW[role=alert]{color:var(--dsw-alias-state-error-primary)}@media (width<=760px){.dpe_toolbar_SI_7AW{flex-wrap:wrap;justify-content:center;width:max-content;bottom:12px}.dpe_stage_SI_7AW{inset:62px 12px 136px}.dpe_notice_SI_7AW{bottom:100px}.dpe_eraseBar_SI_7AW{border-radius:12px;flex-wrap:wrap;max-width:calc(100% - 62px);top:8px;left:10px;transform:none}.dpe_viewerTitle_SI_7AW{top:16px;left:14px}.dpe_sketchDialog_SI_7AW{width:calc(100vw - 12px);height:97dvh;max-height:97dvh;padding:6px}.dpe_sketchHeader_SI_7AW strong{display:none}.dpe_controls_SI_7AW{gap:3px;padding:4px}.dpe_controls_SI_7AW button{min-height:34px;padding:3px 5px}}";
var ImageStudio_default = { "board": "dpe_board_SI_7AW", "boardSurface": "dpe_boardSurface_SI_7AW", "close": "dpe_close_SI_7AW", "controls": "dpe_controls_SI_7AW", "divider": "dpe_divider_SI_7AW", "draftRow": "dpe_draftRow_SI_7AW", "eraseBar": "dpe_eraseBar_SI_7AW", "files": "dpe_files_SI_7AW", "headerActions": "dpe_headerActions_SI_7AW", "headerClose": "dpe_headerClose_SI_7AW", "headerLeading": "dpe_headerLeading_SI_7AW", "headerRatio": "dpe_headerRatio_SI_7AW", "headerSettings": "dpe_headerSettings_SI_7AW", "headerZoom": "dpe_headerZoom_SI_7AW", "layerActions": "dpe_layerActions_SI_7AW", "layerRow": "dpe_layerRow_SI_7AW", "layers": "dpe_layers_SI_7AW", "menu": "dpe_menu_SI_7AW", "note": "dpe_note_SI_7AW", "notePin": "dpe_notePin_SI_7AW", "notice": "dpe_notice_SI_7AW", "panelCheck": "dpe_panelCheck_SI_7AW", "panelField": "dpe_panelField_SI_7AW", "pill": "dpe_pill_SI_7AW", "primary": "dpe_primary_SI_7AW", "properties": "dpe_properties_SI_7AW", "rangeControl": "dpe_rangeControl_SI_7AW", "rangeInput": "dpe_rangeInput_SI_7AW", "rangeValue": "dpe_rangeValue_SI_7AW", "selection": "dpe_selection_SI_7AW", "sketchDialog": "dpe_sketchDialog_SI_7AW", "sketchHeader": "dpe_sketchHeader_SI_7AW", "sketchHeading": "dpe_sketchHeading_SI_7AW", "stage": "dpe_stage_SI_7AW", "status": "dpe_status_SI_7AW", "surface": "dpe_surface_SI_7AW", "tool": "dpe_tool_SI_7AW", "toolbar": "dpe_toolbar_SI_7AW", "viewerDialog": "dpe_viewerDialog_SI_7AW", "viewerTitle": "dpe_viewerTitle_SI_7AW" };

// src/client/image-studio-modal.tsx
var import_jsx_runtime15 = require("react/jsx-runtime");
function StudioDialog({ title, children, onClose, sketch = false, busy = false }) {
  const ref = (0, import_react11.useRef)(null);
  const closeRef = (0, import_react11.useRef)(onClose);
  closeRef.current = onClose;
  (0, import_react11.useEffect)(() => {
    const dialog = ref.current, opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
    "dialog",
    {
      ref,
      "aria-label": title,
      "aria-busy": busy,
      className: sketch ? ImageStudio_default.sketchDialog : ImageStudio_default.viewerDialog,
      onCancel: (event) => {
        event.preventDefault();
        if (!busy) closeRef.current();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("fieldset", { disabled: busy, style: { display: "contents", border: 0, padding: 0, margin: 0 }, children })
    }
  );
}
function StudioIcon({ name }) {
  const paths = {
    line: "M5 19L19 5",
    arrow: "M4 20L20 4M11 4h9v9",
    rectangle: "M4 5h16v14H4z",
    ellipse: "M20 12a8 6 0 11-16 0 8 6 0 1116 0",
    curve: "M4 18Q12 0 20 18",
    text: "M4 5h16M12 5v15M8 20h8",
    pencil: "M4 20l2-6L16 4l4 4-10 10-6 2M5 17l2 2M13 7l4 4",
    highlighter: "M3 20h12M6 16l8-12 6 4-8 12-6-4M8 13l7 4",
    eraser: "M3 14l9-10 8 7-8 10H8l-5-7M8 9l8 8M14 21h7",
    close: "M6 6l12 12M18 6L6 18",
    mark: "M4 4h16v12H9l-5 4V4",
    pan: "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3",
    pen: "M4 20l3-7L17 3l4 4-10 10-7 3M14 6l4 4",
    erase: "M3 14l9-10 8 7-8 10H8l-5-7M8 9l8 8M14 21h7",
    download: "M12 3v12M7 10l5 5 5-5M4 16v5h16v-5",
    background: "M3 4h18v16H3zM4 16l5-6 4 4 3-3 5 5M7 7h1",
    ratio: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
    undo: "M4 11l5-5M4 11l5 5M4 11h10a6 6 0 010 12",
    redo: "M20 11l-5-5M20 11l-5 5M20 11H10a6 6 0 000 12",
    select: "M4 3l15 9-7 2-4 7-4-18",
    layer: "M3 8l9-5 9 5-9 5-9-5M3 12l9 5 9-5M3 16l9 5 9-5"
  };
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("path", { d: paths[name] ?? paths.pen }) });
}

// src/client/StudioRange.tsx
var import_jsx_runtime16 = require("react/jsx-runtime");
function StudioRange({ label, min, max, step = 1, value, valueText = String(value), onChange }) {
  const fill = Math.max(0, Math.min(100, (value - min) / (max - min) * 100));
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("span", { className: ImageStudio_default.rangeControl, children: [
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
      "input",
      {
        className: ImageStudio_default.rangeInput,
        type: "range",
        "aria-label": label,
        "aria-valuetext": valueText,
        min,
        max,
        step,
        value,
        style: { "--studio-range-fill": `${fill}%` },
        onChange: (event) => onChange(Number(event.target.value))
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("output", { className: ImageStudio_default.rangeValue, title: valueText, "aria-hidden": "true", children: valueText })
  ] });
}

// src/client/CodexImageViewer.tsx
var import_jsx_runtime17 = require("react/jsx-runtime");
function drawEraseMask(c, strokes, w, h, mask) {
  c.clearRect(0, 0, w, h);
  if (mask) {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, w, h);
  }
  c.strokeStyle = mask ? "#ffffff" : "rgba(255,59,48,.5)";
  c.fillStyle = c.strokeStyle;
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const s of strokes) {
    const p = s.points[0];
    if (!p) continue;
    c.lineWidth = s.size * Math.min(w, h);
    c.beginPath();
    if (s.points.length === 1) {
      c.arc(p.x * w, p.y * h, c.lineWidth / 2, 0, Math.PI * 2);
      c.fill();
    } else {
      c.moveTo(p.x * w, p.y * h);
      for (const q of s.points.slice(1)) c.lineTo(q.x * w, q.y * h);
      c.stroke();
    }
  }
}
function CodexImageViewer({ src, width, height, name, t, onClose, onDownload, onStage, onSketch, annotations, onAnnotations, initialMark = false, canEdit = true, canAnnotate = true, canSketch = true }) {
  const [mode, setMode] = (0, import_react12.useState)(initialMark ? "mark" : "pan"), [zoom, setZoom] = (0, import_react12.useState)(1), [pan, setPan] = (0, import_react12.useState)({ x: 0, y: 0 });
  const [size, setSize] = (0, import_react12.useState)({ w: 1, h: 1 }), [selected, setSelected] = (0, import_react12.useState)(), [strokes, setStrokes] = (0, import_react12.useState)([]);
  const [brush, setBrush] = (0, import_react12.useState)(0.05), [busy, setBusy] = (0, import_react12.useState)(false), [error, setError] = (0, import_react12.useState)(""), [ratioMenu, setRatioMenu] = (0, import_react12.useState)(false), [copied, setCopied] = (0, import_react12.useState)(false);
  const stage = (0, import_react12.useRef)(null), surface = (0, import_react12.useRef)(null), mask = (0, import_react12.useRef)(null), note = (0, import_react12.useRef)(null);
  const gesture = (0, import_react12.useRef)();
  const alive = (0, import_react12.useRef)(true), marksRef = (0, import_react12.useRef)(annotations);
  marksRef.current = annotations;
  (0, import_react12.useEffect)(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  (0, import_react12.useEffect)(() => {
    const el = stage.current;
    const resize = () => {
      const r = el.getBoundingClientRect();
      const f = Math.min(r.width / width, r.height / height, 1);
      setSize({ w: width * f, h: height * f });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);
  (0, import_react12.useEffect)(() => {
    if (selected !== void 0) note.current?.focus();
  }, [selected]);
  (0, import_react12.useEffect)(() => {
    const canvas = mask.current;
    if (canvas) {
      const c = canvas.getContext("2d");
      if (c) drawEraseMask(c, strokes, width, height, false);
    }
  }, [strokes, mode, width, height]);
  const fit = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const zoomAt = (value, cx, cy) => {
    const z = clamp(value, 0.1, 12), r = stage.current.getBoundingClientRect(), x = (cx ?? r.left + r.width / 2) - (r.left + r.width / 2), y = (cy ?? r.top + r.height / 2) - (r.top + r.height / 2);
    setPan((p) => ({ x: x - (x - p.x) * z / zoom, y: y - (y - p.y) * z / zoom }));
    setZoom(z);
  };
  const invoke = async (action, close = false) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      if (alive.current && close) onClose();
    } catch (e) {
      if (alive.current) setError(t("studioError", { message: e instanceof Error ? e.message : String(e) }));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  (0, import_react12.useEffect)(() => {
    if (!canEdit || mode === "mark" && !canAnnotate) setMode("pan");
  }, [canEdit, canAnnotate]);
  const pointerDown = (e) => {
    if (e.button !== 0 || busy) return;
    const rect = surface.current.getBoundingClientRect();
    if (mode !== "pan" && !insideImage(e.clientX, e.clientY, rect)) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = imagePoint(e.clientX, e.clientY, rect);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, pan, kind: mode === "erase" ? "stroke" : mode === "mark" ? "mark" : "pan", moved: false };
    if (mode === "erase") setStrokes((s) => [...s, { size: brush, points: [p] }]);
  };
  const pointerMove = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 3) g.moved = true;
    if (g.kind === "pan") setPan({ x: g.pan.x + e.clientX - g.x, y: g.pan.y + e.clientY - g.y });
    else if (g.kind === "stroke") {
      const p = imagePoint(e.clientX, e.clientY, surface.current.getBoundingClientRect());
      setStrokes((s) => s.length ? [...s.slice(0, -1), { ...s.at(-1), points: [...s.at(-1).points, p] }] : s);
    } else if (g.mark !== void 0) {
      const p = imagePoint(e.clientX, e.clientY, surface.current.getBoundingClientRect());
      onAnnotations(marksRef.current.map((m, i) => i === g.mark ? { ...m, ...p } : m));
    }
  };
  const pointerUp = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = void 0;
    if (g.kind === "mark" && g.mark === void 0 && !g.moved && annotations.length < 20) {
      const p = imagePoint(e.clientX, e.clientY, surface.current.getBoundingClientRect());
      onAnnotations([...marksRef.current, { ...p, note: "" }]);
      setSelected(marksRef.current.length);
    }
  };
  const stageErase = async () => {
    if (!strokes.length) throw new Error(t("studioMaskEmpty"));
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    drawEraseMask(ctx, strokes, width, height, true);
    const blob = await new Promise((resolve, reject) => c.toBlob((b) => b ? resolve(b) : reject(new Error("Mask encoding failed")), "image/png"));
    await onStage({ prompt: t("studioEditErase"), extra: [new File([blob], "codex-erase-mask.png", { type: "image/png" })] });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(StudioDialog, { title: t("studioPreview"), onClose, busy, children: [
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: ImageStudio_default.viewerTitle, children: [
      name,
      " · ",
      width,
      " × ",
      height
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.close, "aria-label": t("studioClose"), onClick: onClose, disabled: busy, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "close" }) }),
    mode === "erase" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: ImageStudio_default.eraseBar, role: "toolbar", "aria-label": t("studioErase"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("label", { children: [
        t("studioBrushSize"),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioRange, { label: t("studioBrushSize"), min: 0.01, max: 0.15, step: 0.01, value: brush, valueText: `${Math.round(brush * 100)}%`, onChange: setBrush })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, disabled: !strokes.length || busy, onClick: () => setStrokes((s) => s.slice(0, -1)), children: t("studioUndo") }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => {
        setMode("pan");
        setStrokes([]);
      }, disabled: busy, children: t("codexAnnotationCancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.primary, disabled: !strokes.length || busy, onClick: () => void invoke(stageErase, true), children: t(busy ? "studioPending" : "studioContinue") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
      "div",
      {
        ref: stage,
        tabIndex: 0,
        className: ImageStudio_default.stage,
        "data-mode": mode,
        "aria-label": t("studioPreview"),
        onKeyDown: (e) => {
          if (busy || e.target instanceof Element && e.target.closest("input,textarea,button,a,select")) return;
          if (e.key === "+" || e.key === "=") {
            e.preventDefault();
            zoomAt(zoom * 1.2);
          } else if (e.key === "-") {
            e.preventDefault();
            zoomAt(zoom / 1.2);
          } else if (e.key.toLowerCase() === "f") {
            e.preventDefault();
            fit();
          } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && mode === "erase") {
            e.preventDefault();
            setStrokes((s) => s.slice(0, -1));
          } else if (e.key === "Enter" && mode === "mark" && annotations.length < 20) {
            e.preventDefault();
            const index = annotations.length;
            onAnnotations([...annotations, { x: 0.5, y: 0.5, note: "" }]);
            setSelected(index);
          }
        },
        onPointerDown: pointerDown,
        onPointerMove: pointerMove,
        onPointerUp: pointerUp,
        onPointerCancel: () => {
          gesture.current = void 0;
        },
        onWheel: (e) => {
          e.preventDefault();
          zoomAt(zoom * Math.exp(-e.deltaY * 1e-3), e.clientX, e.clientY);
        },
        onDoubleClick: () => {
          if (mode === "pan") {
            if (zoom === 1) zoomAt(width / size.w);
            else fit();
          }
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { ref: surface, className: ImageStudio_default.surface, style: { width: size.w, height: size.h, transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("img", { src, alt: name, draggable: false }),
            mode === "erase" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("canvas", { ref: mask, width, height })
          ] }),
          annotations.map((m, i) => {
            const x = size.w * zoom * (m.x - 0.5) + pan.x, y = size.h * zoom * (m.y - 0.5) + pan.y;
            return /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              "button",
              {
                type: "button",
                className: ImageStudio_default.notePin,
                "aria-label": t("studioEditNote", { number: i + 1 }),
                "aria-pressed": selected === i,
                style: { left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` },
                onPointerDown: (e) => {
                  if (!canEdit || !canAnnotate || busy) return;
                  e.stopPropagation();
                  e.preventDefault();
                  stage.current.setPointerCapture(e.pointerId);
                  gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, pan, kind: "mark", mark: i, moved: false };
                  setSelected(i);
                },
                onClick: (e) => {
                  e.stopPropagation();
                  setSelected(i);
                },
                children: i + 1
              },
              i
            );
          }),
          selected !== void 0 && annotations[selected] && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
            "div",
            {
              className: ImageStudio_default.note,
              style: { left: `clamp(8px,calc(50% + ${pan.x + size.w * zoom * (annotations[selected].x - 0.5) - 140}px),calc(100% - 308px))`, top: `clamp(8px,calc(50% + ${pan.y + size.h * zoom * (annotations[selected].y - 0.5) - 80}px),calc(100% - 100px))` },
              onPointerDown: (e) => e.stopPropagation(),
              onWheel: (e) => e.stopPropagation(),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { children: selected + 1 }),
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                  "textarea",
                  {
                    ref: note,
                    rows: 2,
                    maxLength: 500,
                    disabled: !canEdit || !canAnnotate,
                    "aria-label": t("studioEditNote", { number: selected + 1 }),
                    value: annotations[selected].note,
                    placeholder: t("codexAnnotationNotePlaceholder"),
                    onChange: (e) => onAnnotations(annotations.map((m, i) => i === selected ? { ...m, note: e.target.value } : m)),
                    onKeyDown: (e) => {
                      if (e.key === "Enter" && !e.shiftKey || e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelected(void 0);
                      }
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": t("studioRemoveMark"), disabled: !canEdit || !canAnnotate, onClick: () => {
                  onAnnotations(annotations.filter((_, i) => i !== selected));
                  setSelected(void 0);
                }, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "close" }) })
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("p", { className: ImageStudio_default.notice, role: error ? "alert" : "status", children: error || t(mode === "erase" ? "studioEraseHint" : "studioNotice") }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: ImageStudio_default.toolbar, role: "toolbar", "aria-label": t("studioPreview"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioPan"), "aria-label": t("studioPan"), "aria-pressed": mode === "pan", onClick: () => {
        setMode("pan");
        setSelected(void 0);
      }, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "pan" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioMark"), "aria-label": t("studioMark"), "aria-pressed": mode === "mark", disabled: !canEdit || !canAnnotate, onClick: () => setMode(mode === "mark" ? "pan" : "mark"), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "mark" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": t("studioZoomOut"), onClick: () => zoomAt(zoom / 1.2), children: "−" }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioFit"), onClick: fit, children: [
        Math.round(zoom * size.w / width * 100),
        "%"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": t("studioZoomIn"), onClick: () => zoomAt(zoom * 1.2), children: "+" }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => zoomAt(width / size.w), children: t("studioActual") }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: ImageStudio_default.divider }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioDownload"), "aria-label": t("studioDownload"), disabled: busy, onClick: () => void invoke(onDownload), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "download" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioRemoveBackground"), "aria-label": t("studioRemoveBackground"), disabled: busy || !canEdit, onClick: () => void invoke(() => onStage({ prompt: t("studioEditBackground") }), true), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "background" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioErase"), "aria-label": t("studioErase"), "aria-pressed": mode === "erase", disabled: !canEdit, onClick: () => {
        setMode("erase");
        setSelected(void 0);
      }, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "erase" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { style: { position: "relative" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioRatio"), "aria-label": t("studioRatio"), "aria-expanded": ratioMenu, disabled: !canEdit, onClick: () => setRatioMenu((v) => !v), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "ratio" }) }),
        ratioMenu && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: ImageStudio_default.menu, children: ["1:1", "3:4", "9:16", "4:3", "16:9"].map((r) => /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, disabled: busy, onClick: () => void invoke(() => onStage({ prompt: t("studioEditRatio", { ratio: r }) }), true), children: r }, r)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioSketch"), "aria-label": t("studioSketch"), disabled: !canSketch, onClick: onSketch, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(StudioIcon, { name: "pen" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.primary, disabled: busy || !canEdit || mode === "erase" || annotations.some((m) => !m.note.trim()), onClick: () => void invoke(() => onStage(annotations.length ? { annotations } : { prompt: t("studioSketchPrompt") }), true), children: t(busy ? "studioPending" : "studioContinue") }),
      annotations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => void invoke(async () => {
        await navigator.clipboard.writeText(annotations.map((m, i) => `${i + 1} (${(m.x * 100).toFixed(2)}%, ${(m.y * 100).toFixed(2)}%): ${m.note}`).join("\n"));
        setCopied(true);
      }), children: t(copied ? "studioCopied" : "studioCopy") })
    ] })
  ] });
}

// src/client/CodexSketchBoard.tsx
var import_react13 = require("react");
var import_jsx_runtime18 = require("react/jsx-runtime");
var sessionDrawings = /* @__PURE__ */ new Map();
var toolKeys = { select: "studioSelect", pan: "studioPan", pen: "studioPen", pencil: "studioPencil", highlighter: "studioHighlighter", eraser: "studioEraser", "object-eraser": "studioObjectEraser", line: "studioLine", arrow: "studioArrow", rectangle: "studioRectangle", ellipse: "studioEllipse", curve: "studioCurve", text: "studioText" };
function CodexSketchBoard({ t, onClose, onAttach, src, sessionKey }) {
  const savedSession = sessionKey ? sessionDrawings.get(sessionKey) : void 0;
  const [doc, setDoc] = (0, import_react13.useState)(() => savedSession?.document ?? newDrawing()), [layerId, setLayerId] = (0, import_react13.useState)(""), [tool, setTool] = (0, import_react13.useState)("pen");
  const [color, setColor] = (0, import_react13.useState)("#171717"), [width, setWidth] = (0, import_react13.useState)(8), [opacity, setOpacity] = (0, import_react13.useState)(1), [smooth, setSmooth] = (0, import_react13.useState)(0.35), [text, setText] = (0, import_react13.useState)("");
  const [selected, setSelected] = (0, import_react13.useState)(), [layersOpen, setLayersOpen] = (0, import_react13.useState)(false), [filesOpen, setFilesOpen] = (0, import_react13.useState)(false);
  const [drafts, setDrafts] = (0, import_react13.useState)(() => loadDrawings(localStorage)), [draftName, setDraftName] = (0, import_react13.useState)(savedSession?.name ?? ""), [draftId, setDraftId] = (0, import_react13.useState)(savedSession?.id), [dirty, setDirty] = (0, import_react13.useState)(savedSession?.dirty ?? false);
  const [zoom, setZoom] = (0, import_react13.useState)(1), [pan, setPan] = (0, import_react13.useState)({ x: 0, y: 0 }), [fitSize, setFitSize] = (0, import_react13.useState)({ w: 1, h: 1 }), [busy, setBusy] = (0, import_react13.useState)(false), [status, setStatus] = (0, import_react13.useState)(""), [error, setError] = (0, import_react13.useState)("");
  const board = (0, import_react13.useRef)(null), surface = (0, import_react13.useRef)(null), canvas = (0, import_react13.useRef)(null), input = (0, import_react13.useRef)(null), images = (0, import_react13.useRef)(/* @__PURE__ */ new Map());
  const latest = (0, import_react13.useRef)(doc);
  latest.current = doc;
  const sessionDraft = (0, import_react13.useRef)({ document: doc, name: draftName, ...draftId ? { id: draftId } : {}, dirty });
  sessionDraft.current = { document: doc, name: draftName, ...draftId ? { id: draftId } : {}, dirty };
  (0, import_react13.useEffect)(() => () => {
    if (sessionKey) {
      sessionDrawings.delete(sessionKey);
      if (sessionDrawings.size >= 20) sessionDrawings.delete(sessionDrawings.keys().next().value);
      const activeGesture = gesture.current;
      sessionDrawings.set(sessionKey, { ...sessionDraft.current, document: activeGesture && activeGesture.kind !== "pan" ? activeGesture.before : sessionDraft.current.document });
    }
  }, [sessionKey]);
  const history = (0, import_react13.useRef)([]), future = (0, import_react13.useRef)([]), space = (0, import_react13.useRef)(false);
  const gesture = (0, import_react13.useRef)();
  const life = (0, import_react13.useRef)(true), renderRevision = (0, import_react13.useRef)(0);
  const activeLayer = doc.layers.find((l) => l.id === (layerId || doc.layers[0].id)) ?? doc.layers[0];
  const selectedObject = activeLayer.objects.find((o) => o.id === selected);
  const pushHistory = (before = latest.current) => {
    history.current = [...history.current.slice(-49), structuredClone(before)];
    future.current = [];
    setDirty(true);
  };
  const commit = (next) => {
    pushHistory();
    setDoc(next);
  };
  const mutateLayer = (update) => commit({ ...doc, layers: doc.layers.map((l) => l.id === activeLayer.id ? update(l) : l) });
  const undo = () => {
    const prev = history.current.pop();
    if (prev) {
      future.current.push(latest.current);
      setDoc(prev);
      setSelected(void 0);
      setDirty(true);
    }
  };
  const redo = () => {
    const next = future.current.pop();
    if (next) {
      history.current.push(latest.current);
      setDoc(next);
      setSelected(void 0);
      setDirty(true);
    }
  };
  const fit = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const replace = (next, id, name = "") => {
    if (dirty && !window.confirm(t("studioUnsaved"))) return;
    history.current = [];
    future.current = [];
    setDoc(next);
    setLayerId(next.layers[0].id);
    setSelected(void 0);
    setDraftId(id);
    setDraftName(name);
    setDirty(false);
    fit();
  };
  (0, import_react13.useEffect)(() => {
    life.current = true;
    return () => {
      life.current = false;
    };
  }, []);
  (0, import_react13.useEffect)(() => {
    const resize = () => {
      const r = board.current.getBoundingClientRect(), f = Math.min(r.width / doc.width, r.height / doc.height) * 0.92;
      setFitSize({ w: doc.width * f, h: doc.height * f });
    };
    resize();
    const o = new ResizeObserver(resize);
    o.observe(board.current);
    return () => o.disconnect();
  }, [doc.width, doc.height]);
  (0, import_react13.useEffect)(() => {
    const revision = ++renderRevision.current, offscreen = document.createElement("canvas");
    void renderDrawing(doc, offscreen, images.current).then(() => {
      if (life.current && revision === renderRevision.current && canvas.current) {
        const c = canvas.current;
        c.width = doc.width;
        c.height = doc.height;
        c.getContext("2d")?.drawImage(offscreen, 0, 0);
      }
    }).catch((e) => {
      if (life.current) setError(String(e));
    });
  }, [doc]);
  (0, import_react13.useEffect)(() => {
    const handler = (e) => {
      if (e.type === "keyup" && e.code === "Space") {
        space.current = false;
        return;
      }
      if (busy || gesture.current) return;
      if (e.target instanceof Element && e.target.closest("input,textarea,select,button,a,[contenteditable]")) return;
      if (e.code === "Space") {
        e.preventDefault();
        space.current = true;
      }
      if (e.type === "keydown" && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if (e.type === "keydown" && e.key === "Delete" && selected) {
        e.preventDefault();
        const current = latest.current;
        pushHistory(current);
        setDoc({ ...current, layers: current.layers.map((l) => l.locked ? l : { ...l, objects: l.objects.filter((o) => o.id !== selected) }) });
        setSelected(void 0);
      }
    };
    const blur = () => {
      space.current = false;
    };
    document.addEventListener("keydown", handler);
    document.addEventListener("keyup", handler);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("keydown", handler);
      document.removeEventListener("keyup", handler);
      window.removeEventListener("blur", blur);
    };
  }, [selected, busy]);
  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      if (life.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (life.current) setBusy(false);
    }
  };
  const documentPoint = (e) => {
    const p = imagePoint(e.clientX, e.clientY, surface.current.getBoundingClientRect());
    return { x: p.x * doc.width, y: p.y * doc.height };
  };
  const pointerDown = (e) => {
    if (e.button !== 0 || busy) return;
    if (!space.current && tool !== "pan" && !insideImage(e.clientX, e.clientY, surface.current.getBoundingClientRect())) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = documentPoint(e), before = structuredClone(doc);
    const g = { id: e.pointerId, start: p, client: { x: e.clientX, y: e.clientY }, before, pan, kind: space.current || tool === "pan" ? "pan" : tool === "object-eraser" ? "erase" : tool === "select" ? "move" : "draw" };
    gesture.current = g;
    if (g.kind === "pan") return;
    if (activeLayer.locked || !activeLayer.visible) {
      gesture.current = void 0;
      return;
    }
    if (g.kind === "move" || g.kind === "erase") {
      const hit = [...activeLayer.objects].reverse().find((o2) => hitObject(o2, p));
      setSelected(hit?.id);
      if (hit) {
        g.move = hit.id;
        if (g.kind === "erase") setDoc({ ...doc, layers: doc.layers.map((l) => l.id === activeLayer.id ? { ...l, objects: l.objects.filter((o2) => o2.id !== hit.id) } : l) });
      }
      return;
    }
    const o = { id: crypto.randomUUID(), kind: tool, points: [p], color, width: tool === "text" ? Math.max(16, width * 3) : width, opacity: tool === "highlighter" ? opacity * 0.3 : opacity, x: 0, y: 0, scale: 1 };
    if (tool === "text") {
      if (!text.trim()) {
        gesture.current = void 0;
        return;
      }
      o.text = text;
    }
    g.object = o;
    setDoc({ ...doc, layers: doc.layers.map((l) => l.id === activeLayer.id ? { ...l, objects: [...l.objects, o] } : l) });
  };
  const pointerMove = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (g.kind === "pan") {
      setPan({ x: g.pan.x + e.clientX - g.client.x, y: g.pan.y + e.clientY - g.client.y });
      return;
    }
    const p = documentPoint(e);
    if (g.kind === "move" && g.move) {
      setDoc({ ...g.before, layers: g.before.layers.map((l) => l.id === activeLayer.id ? { ...l, objects: l.objects.map((o) => o.id === g.move ? { ...o, x: o.x + p.x - g.start.x, y: o.y + p.y - g.start.y } : o) } : l) });
      return;
    }
    if (g.kind === "erase") {
      setDoc((current) => ({ ...current, layers: current.layers.map((l) => l.id === activeLayer.id ? { ...l, objects: l.objects.filter((o) => !hitObject(o, p)) } : l) }));
      return;
    }
    if (!g.object || g.object.kind === "text") return;
    const free = ["pen", "pencil", "highlighter", "eraser"].includes(g.object.kind);
    if (g.object.points.length > 12e3) return;
    if (free) g.object = { ...g.object, points: [...g.object.points, p] };
    else if (g.object.kind === "curve") g.object = { ...g.object, points: [g.start, { x: (g.start.x + p.x) / 2, y: g.start.y }, p] };
    else g.object = { ...g.object, points: [g.start, p] };
    const object2 = g.object;
    setDoc({ ...g.before, layers: g.before.layers.map((l) => l.id === activeLayer.id ? { ...l, objects: [...l.objects, object2] } : l) });
  };
  const pointerUp = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = void 0;
    if (g.kind === "pan") return;
    if (g.object && ["pen", "pencil", "highlighter"].includes(g.object.kind)) {
      const object2 = { ...g.object, points: smoothPoints(g.object.points, smooth) };
      setDoc((current) => ({ ...current, layers: current.layers.map((l) => ({ ...l, objects: l.objects.map((o) => o.id === object2.id ? object2 : o) })) }));
    }
    if (g.object || g.move || g.kind === "erase") pushHistory(g.before);
  };
  const importImage = async (file) => {
    const o = await imageFile(file);
    o.scale = Math.min(doc.width / o.imageWidth, doc.height / o.imageHeight, 1);
    o.x = (doc.width - o.imageWidth * o.scale) / 2;
    o.y = (doc.height - o.imageHeight * o.scale) / 2;
    if (doc.layers.length >= 30) throw new Error(t("studioLayerLimit"));
    const id = crypto.randomUUID();
    commit({ ...doc, layers: [...doc.layers, { id, name: file.name.slice(0, 100), visible: true, locked: false, objects: [o] }] });
    setLayerId(id);
    setSelected(o.id);
    setTool("select");
    setLayersOpen(true);
  };
  (0, import_react13.useEffect)(() => {
    if (!src || latest.current.layers.some((l) => l.objects.length)) return;
    const controller = new AbortController();
    let active = true;
    setBusy(true);
    void (async () => {
      try {
        const response = await fetch(src, { signal: controller.signal });
        if (!response.ok) throw new Error("Image unavailable");
        const object2 = await imageFile(new File([await response.blob()], "source.png", { type: "image/png" }));
        if (!active) return;
        const d = latest.current;
        if (d.layers.length >= 30) throw new Error(t("studioLayerLimit"));
        object2.scale = Math.min(d.width / object2.imageWidth, d.height / object2.imageHeight, 1);
        object2.x = (d.width - object2.imageWidth * object2.scale) / 2;
        object2.y = (d.height - object2.imageHeight * object2.scale) / 2;
        const id = crypto.randomUUID();
        commit({ ...d, layers: [...d.layers, { id, name: t("studioSource"), visible: true, locked: false, objects: [object2] }] });
        setLayerId(id);
      } catch (e) {
        if (active) setError(String(e));
      } finally {
        if (active) setBusy(false);
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [src]);
  const exportPng = async () => {
    const out = document.createElement("canvas");
    await renderDrawing(latest.current, out, images.current);
    return canvasPng(out);
  };
  const save = () => {
    try {
      const id = draftId ?? crypto.randomUUID();
      const next = saveDrawing(localStorage, { id, name: (draftName.trim() || t("studioSketch")).slice(0, 100), updated: Date.now(), document: doc });
      setDrafts(next);
      setDraftId(id);
      setDirty(false);
      setStatus(t("studioSaved"));
    } catch (e) {
      setError(String(e));
    }
  };
  const changeObject = (patch) => {
    if (selectedObject && !activeLayer.locked) mutateLayer((l) => ({ ...l, objects: l.objects.map((o) => o.id === selected ? { ...o, ...patch } : o) }));
  };
  const bounds = selectedObject ? objectBounds(selectedObject) : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(StudioDialog, { title: t("studioSketch"), sketch: true, onClose, busy, children: [
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("header", { className: ImageStudio_default.sketchHeader, children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.headerLeading, children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("strong", { className: ImageStudio_default.sketchHeading, children: [
          t("studioSketch"),
          dirty ? " •" : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.pill, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioUndo"), "aria-label": t("studioUndo"), disabled: !history.current.length, onClick: undo, children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioIcon, { name: "undo" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: t("studioRedo"), "aria-label": t("studioRedo"), disabled: !future.current.length, onClick: redo, children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioIcon, { name: "redo" }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-pressed": filesOpen, onClick: () => setFilesOpen((v) => !v), children: t("studioDrafts") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.headerSettings, children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("button", { type: "button", className: ImageStudio_default.tool, "aria-pressed": layersOpen, onClick: () => setLayersOpen((v) => !v), children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioIcon, { name: "layer" }),
          t("studioLayers"),
          " ",
          doc.layers.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("select", { className: ImageStudio_default.headerRatio, "aria-label": t("studioRatio"), value: `${doc.width}:${doc.height}`, onChange: (e) => {
          const [w, h] = e.target.value.split(":").map(Number);
          commit({ ...doc, width: w, height: h });
          fit();
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("option", { value: `${doc.width}:${doc.height}`, children: [
            doc.width,
            " × ",
            doc.height
          ] }),
          [[1024, 1024], [768, 1024], [576, 1024], [1024, 768], [1024, 576]].map(([w, h]) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("option", { value: `${w}:${h}`, children: [
            w,
            " × ",
            h
          ] }, `${w}:${h}`))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.headerZoom, children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": t("studioZoomOut"), onClick: () => setZoom((z) => clamp(z / 1.2, 0.25, 8)), children: "−" }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("button", { type: "button", className: ImageStudio_default.tool, onClick: fit, children: [
            Math.round(zoom * fitSize.w / doc.width * 100),
            "%"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": t("studioZoomIn"), onClick: () => setZoom((z) => clamp(z * 1.2, 0.25, 8)), children: "+" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.headerActions, children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.primary, disabled: busy, onClick: () => void run(async () => {
          const file = await exportPng();
          await onAttach(file, doc.width, doc.height);
          if (life.current) setStatus(t("studioAttached"));
        }), children: t(busy ? "studioPending" : "studioAttach") }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.headerClose, "aria-label": t("studioClose"), onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioIcon, { name: "close" }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
      "div",
      {
        ref: board,
        tabIndex: 0,
        "aria-label": t("studioSketch"),
        className: ImageStudio_default.board,
        style: { cursor: tool === "pan" ? "grab" : "crosshair" },
        onPointerDown: pointerDown,
        onPointerMove: pointerMove,
        onPointerUp: pointerUp,
        onPointerCancel: () => {
          const g = gesture.current;
          if (g && g.kind !== "pan") setDoc(g.before);
          gesture.current = void 0;
        },
        onWheel: (e) => {
          e.preventDefault();
          setZoom((z) => clamp(z * Math.exp(-e.deltaY * 1e-3), 0.25, 8));
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { ref: surface, className: ImageStudio_default.boardSurface, style: { width: fitSize.w, height: fitSize.h, transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("canvas", { ref: canvas }),
            bounds && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: ImageStudio_default.selection, style: { left: bounds.x / doc.width * 100 + "%", top: bounds.y / doc.height * 100 + "%", width: bounds.width / doc.width * 100 + "%", height: bounds.height / doc.height * 100 + "%" } })
          ] }),
          layersOpen && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("aside", { className: ImageStudio_default.layers, onPointerDown: (e) => e.stopPropagation(), onWheel: (e) => e.stopPropagation(), children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("header", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("strong", { children: t("studioLayers") }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": t("studioAddLayer"), disabled: doc.layers.length >= 30, onClick: () => {
                const id = crypto.randomUUID();
                commit({ ...doc, layers: [...doc.layers, { id, name: String(doc.layers.length + 1), visible: true, locked: false, objects: [] }] });
                setLayerId(id);
              }, children: "+" })
            ] }),
            [...doc.layers].reverse().map((l) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.layerRow, "data-active": l.id === activeLayer.id, children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { type: "checkbox", "aria-label": `${t("studioVisible")} ${l.name}`, checked: l.visible, onChange: (e) => commit({ ...doc, layers: doc.layers.map((a) => a.id === l.id ? { ...a, visible: e.target.checked } : a) }) }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => {
                setLayerId(l.id);
                setSelected(void 0);
              }, children: [
                l.name,
                " (",
                l.objects.length,
                ")"
              ] })
            ] }, l.id)),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { className: ImageStudio_default.panelField, children: [
              t("studioRename"),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { "aria-label": t("studioRename"), maxLength: 100, value: activeLayer.name, onChange: (e) => mutateLayer((l) => ({ ...l, name: e.target.value })) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { className: ImageStudio_default.panelCheck, children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { type: "checkbox", checked: activeLayer.locked, onChange: (e) => mutateLayer((l) => ({ ...l, locked: e.target.checked })) }),
              t("studioLock")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.layerActions, children: [
              [-1, 1].map((delta) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => {
                const list = [...doc.layers], i = list.findIndex((l) => l.id === activeLayer.id), j = clamp(i + delta, 0, list.length - 1);
                [list[i], list[j]] = [list[j], list[i]];
                commit({ ...doc, layers: list });
              }, children: t(delta === 1 ? "studioUp" : "studioDown") }, delta)),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, disabled: doc.layers.length >= 30, onClick: () => commit({ ...doc, layers: [...doc.layers, { ...structuredClone(activeLayer), id: crypto.randomUUID(), objects: activeLayer.objects.map((o) => ({ ...structuredClone(o), id: crypto.randomUUID() })) }] }), children: t("studioDuplicate") }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, disabled: doc.layers.length === 1, onClick: () => {
                commit({ ...doc, layers: doc.layers.filter((l) => l.id !== activeLayer.id) });
                setLayerId("");
                setSelected(void 0);
              }, children: t("studioDelete") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, disabled: activeLayer.locked || !activeLayer.objects.length, onClick: () => {
              mutateLayer((l) => ({ ...l, objects: [] }));
              setSelected(void 0);
            }, children: t("studioClearLayer") }),
            selectedObject && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.properties, children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("strong", { children: t("studioSelect") }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
                t("studioScale"),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioRange, { label: t("studioScale"), min: 0.1, max: 3, step: 0.05, value: selectedObject.scale, valueText: `${Number(selectedObject.scale.toFixed(2))}×`, onChange: (scale) => changeObject({ scale }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
                t("studioColor"),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { type: "color", value: selectedObject.color, onChange: (e) => changeObject({ color: e.target.value }) })
              ] }),
              selectedObject.kind === "text" && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { "aria-label": t("studioTextValue"), value: selectedObject.text ?? "", onChange: (e) => changeObject({ text: e.target.value.slice(0, 1e3) }) }),
              selectedObject.kind === "curve" && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(import_jsx_runtime18.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
                  t("studioControlX"),
                  /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioRange, { label: t("studioControlX"), min: 0, max: doc.width, value: selectedObject.points[1]?.x ?? 0, onChange: (x) => changeObject({ points: selectedObject.points.map((p, i) => i === 1 ? { ...p, x } : p) }) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
                  t("studioControlY"),
                  /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioRange, { label: t("studioControlY"), min: 0, max: doc.height, value: selectedObject.points[1]?.y ?? 0, onChange: (y) => changeObject({ points: selectedObject.points.map((p, i) => i === 1 ? { ...p, y } : p) }) })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => {
                mutateLayer((l) => ({ ...l, objects: l.objects.filter((o) => o.id !== selected) }));
                setSelected(void 0);
              }, children: t("studioDelete") })
            ] })
          ] }),
          filesOpen && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("aside", { className: ImageStudio_default.files, onPointerDown: (e) => e.stopPropagation(), onWheel: (e) => e.stopPropagation(), children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => replace(newDrawing()), children: t("studioNew") }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { "aria-label": t("studioDraftName"), maxLength: 100, placeholder: t("studioDraftName"), value: draftName, onChange: (e) => setDraftName(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: save, children: t("studioSave") }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => input.current?.click(), children: t("studioImport") }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { ref: input, hidden: true, type: "file", accept: "image/png,image/jpeg,image/webp,application/json,.json", onChange: (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void run(async () => {
                if (file.size > 16 * 1024 * 1024) throw new Error("File too large");
                if (file.name.endsWith(".json")) replace(decodeDrawing(JSON.parse(await file.text())));
                else await importImage(file);
              });
            } }),
            src && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => void run(async () => {
              const r = await fetch(src);
              if (!r.ok) throw new Error("Image unavailable");
              await importImage(new File([await r.blob()], "source.png", { type: "image/png" }));
            }), children: t("studioSource") }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => void run(async () => downloadBlob(await exportPng(), "codex-sketch.png")), children: t("studioExport") }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, onClick: () => {
              try {
                downloadBlob(new Blob([JSON.stringify(decodeDrawing(doc))], { type: "application/json" }), "codex-sketch.json");
              } catch (e) {
                setError(String(e));
              }
            }, children: t("studioExportDraft") }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
              t("studioBackground"),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("select", { value: doc.background, onChange: (e) => commit({ ...doc, background: e.target.value }), children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "#ffffff", children: t("studioWhite") }),
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "transparent", children: t("studioTransparent") })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("small", { children: t("studioStorage") }),
            !drafts.length && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("small", { children: t("studioNoDrafts") }),
            drafts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.draftRow, children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, title: new Date(d.updated).toLocaleString(), onClick: () => replace(d.document, d.id, d.name), children: d.name }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("button", { type: "button", className: ImageStudio_default.tool, "aria-label": `${t("studioDelete")} ${d.name}`, onClick: () => {
                try {
                  const next = drafts.filter((a) => a.id !== d.id);
                  localStorage.setItem(DRAWING_STORAGE, JSON.stringify(next));
                  setDrafts(next);
                } catch (e) {
                  setError(String(e));
                }
              }, children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioIcon, { name: "close" }) })
            ] }, d.id))
          ] })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: ImageStudio_default.controls, role: "toolbar", "aria-label": t("studioSketch"), children: [
      Object.keys(toolKeys).map((key) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("button", { type: "button", "aria-pressed": tool === key, onClick: () => {
        setTool(key);
        if (key === "select") setLayersOpen(true);
      }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioIcon, { name: key === "object-eraser" ? "eraser" : key }),
        t(toolKeys[key])
      ] }, key)),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
        t("studioColor"),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { type: "color", value: color, onChange: (e) => setColor(e.target.value) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
        t("studioBrushSize"),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioRange, { label: t("studioBrushSize"), min: 1, max: 100, value: width, onChange: setWidth })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
        t("studioOpacity"),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioRange, { label: t("studioOpacity"), min: 0.05, max: 1, step: 0.05, value: opacity, valueText: `${Math.round(opacity * 100)}%`, onChange: setOpacity })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("label", { children: [
        t("studioSmooth"),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(StudioRange, { label: t("studioSmooth"), min: 0, max: 0.9, step: 0.05, value: smooth, valueText: `${Math.round(smooth * 100)}%`, onChange: setSmooth })
      ] }),
      tool === "text" && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("input", { "aria-label": t("studioTextValue"), maxLength: 1e3, value: text, onChange: (e) => setText(e.target.value), placeholder: t("studioTextValue") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("p", { className: ImageStudio_default.status, role: error ? "alert" : "status", children: error || status || t("studioHelp") })
  ] });
}

// src/client/CodexOriginalImageToolView.tsx
var import_jsx_runtime19 = require("react/jsx-runtime");
var CHUNK_BYTES = 4 * 1024 * 1024;
var ORIGINAL_IMAGE_LIMIT = 48 * 1024 * 1024;
function record3(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
}
function decodeCodexOriginalImageRef(value) {
  const meta = record3(value), original = record3(meta?.original);
  if (meta?.kind !== "codex-subscription-image" || meta.schemaVersion !== 1 || !original || typeof original.assetId !== "string" || !/^img_[0-9a-f]{32}$/u.test(original.assetId) || original.mediaType !== "image/png" || !Number.isSafeInteger(original.bytes) || original.bytes <= 0 || original.bytes > ORIGINAL_IMAGE_LIMIT || !Number.isSafeInteger(original.width) || original.width <= 0 || !Number.isSafeInteger(original.height) || original.height <= 0 || typeof original.name !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/u.test(original.name) || typeof original.sha256 !== "string" || !/^[0-9a-f]{64}$/u.test(original.sha256)) return void 0;
  return { assetId: original.assetId, mediaType: "image/png", bytes: original.bytes, width: original.width, height: original.height, name: original.name, sha256: original.sha256 };
}
function sameRef(value, expected) {
  const a = record3(value);
  return a?.assetId === expected.assetId && a.mediaType === expected.mediaType && a.bytes === expected.bytes && a.width === expected.width && a.height === expected.height && a.name === expected.name && a.sha256 === expected.sha256;
}
async function readCodexOriginalImage(rpc, sessionId, ref, signal) {
  const data = new Uint8Array(ref.bytes);
  for (let offset = 0; offset < ref.bytes; ) {
    signal.throwIfAborted();
    const response = await rpc.call("/api", "codex-subscription/image/original/chunk", { sessionId, assetId: ref.assetId, offset }, signal);
    if (response?.ok !== true) {
      const message = response?.error?.message;
      throw new Error(typeof message === "string" && message.length ? message : "Could not read the original image");
    }
    const chunk = record3(response.value);
    if (!chunk || !sameRef(chunk.ref, ref) || chunk.offset !== offset || typeof chunk.encoded !== "string" || typeof chunk.done !== "boolean") throw new Error("Invalid original image chunk");
    const expectedBytes = Math.min(CHUNK_BYTES, ref.bytes - offset);
    if (chunk.encoded.length > Math.ceil(expectedBytes / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.test(chunk.encoded)) throw new Error("Invalid original image data");
    let binary;
    try {
      binary = atob(chunk.encoded);
    } catch {
      throw new Error("Invalid original image data");
    }
    if (binary.length !== expectedBytes || chunk.done !== (offset + expectedBytes === ref.bytes)) throw new Error("Incomplete original image data");
    for (let i = 0; i < binary.length; i++) data[offset + i] = binary.charCodeAt(i);
    offset += binary.length;
  }
  signal.throwIfAborted();
  return new Blob([data.buffer], { type: "image/png" });
}
function outputImage(block) {
  for (const raw of block.content ?? []) {
    const content = record3(raw), image = record3(content?.attachment);
    if (content?.type === "image" && typeof image?.attachmentId === "string" && image.attachmentId.length > 0 && ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(String(image.mediaType)) && Number.isSafeInteger(image.bytes) && image.bytes > 0 && image.bytes <= ORIGINAL_IMAGE_LIMIT && Number.isSafeInteger(image.width) && image.width > 0 && Number.isSafeInteger(image.height) && image.height > 0) return image;
  }
  return void 0;
}
function editPrompt(t, marks, width, height) {
  const notes = marks.map((m, i) => t("codexAnnotationNote", { number: i + 1, x: Number((m.x * 100).toFixed(2)), y: Number((m.y * 100).toFixed(2)), nx: m.x.toFixed(4), ny: m.y.toFixed(4), px: Number((m.x * (width - 1)).toFixed(2)), py: Number((m.y * (height - 1)).toFixed(2)), width, height, note: m.note })).join("\n");
  return t("codexAnnotationPrompt", { notes });
}
function CodexOriginalImageToolView(props) {
  const [outputUrl, setOutputUrl] = (0, import_react14.useState)(), [originalUrl, setOriginalUrl] = (0, import_react14.useState)(), [viewer, setViewer] = (0, import_react14.useState)(false), [sketch, setSketch] = (0, import_react14.useState)(false);
  const [initialMark, setInitialMark] = (0, import_react14.useState)(false), [annotations, setAnnotations] = (0, import_react14.useState)([]), [pending, setPending] = (0, import_react14.useState)(false), [error, setError] = (0, import_react14.useState)(""), [prepared, setPrepared] = (0, import_react14.useState)(false);
  const [features, setFeatures] = (0, import_react14.useState)({ editing: false, annotations: false, sketch: false });
  (0, import_react14.useEffect)(() => {
    if (!viewer && !sketch) return;
    const c = new AbortController();
    void imageEditSettings(props.rpc, c.signal).then((s) => {
      if (!c.signal.aborted) setFeatures({ editing: s.imageEditing, annotations: s.imageAnnotations, sketch: s.imageSketch });
    }).catch(() => {
      if (!c.signal.aborted) setFeatures({ editing: false, annotations: false, sketch: false });
    });
    return () => c.abort();
  }, [viewer, sketch, props.rpc]);
  const current = props.useInput((s) => s), currentRef = (0, import_react14.useRef)(current);
  currentRef.current = current;
  const blobCache = (0, import_react14.useRef)(), urlCache = (0, import_react14.useRef)(), operation = (0, import_react14.useRef)();
  const outputRef = outputImage(props.block), ref = props.phase === "result" && !props.block.isError ? decodeCodexOriginalImageRef(props.block.meta) : void 0;
  (0, import_react14.useEffect)(() => {
    let live = true;
    setOutputUrl(void 0);
    if (outputRef) void props.loadImage(outputRef).then((u) => {
      if (live) setOutputUrl(u);
    }).catch((e) => {
      if (live) setError(String(e));
    });
    return () => {
      live = false;
    };
  }, [props.loadImage, outputRef?.attachmentId]);
  (0, import_react14.useEffect)(() => {
    blobCache.current = void 0;
    urlCache.current = void 0;
    setOriginalUrl(void 0);
    setViewer(false);
    setSketch(false);
    setAnnotations([]);
    setPending(false);
    setPrepared(false);
    setError("");
    return () => {
      operation.current?.abort();
      if (urlCache.current) URL.revokeObjectURL(urlCache.current);
    };
  }, [props.sessionId, props.callId]);
  const original = async (download) => {
    if (!ref || pending) return;
    setPending(true);
    setError("");
    const c = new AbortController();
    operation.current = c;
    try {
      const blob = blobCache.current ?? await readCodexOriginalImage(props.rpc, props.sessionId, ref, c.signal);
      c.signal.throwIfAborted();
      blobCache.current = blob;
      if (download) downloadBlob(blob, ref.name);
      else {
        if (!urlCache.current) urlCache.current = URL.createObjectURL(blob);
        setOriginalUrl(urlCache.current);
        setInitialMark(false);
        setViewer(true);
      }
    } catch (e) {
      if (!c.signal.aborted) {
        setError(e instanceof Error ? e.message : String(e));
        throw e;
      }
    } finally {
      if (!c.signal.aborted) setPending(false);
    }
  };
  const stageEdit = async (request) => {
    if (pending || !props.conversation) throw new Error(props.t("codexAnnotationUnavailable"));
    setPending(true);
    setError("");
    const c = new AbortController();
    operation.current = c;
    try {
      const start = assertEmptyImageDraft(props, currentRef.current), rev = start.draftRev;
      const settings = await imageEditSettings(props.rpc, c.signal);
      c.signal.throwIfAborted();
      if (!settings.imageEditing || request.annotations && !settings.imageAnnotations || request.source && !settings.imageSketch) throw new Error(props.t("codexAnnotationFeatureDisabled"));
      let source = request.source;
      const cleanUrl = outputUrl ?? originalUrl, cleanRef = outputUrl ? outputRef : ref;
      if (!source) {
        if (!cleanUrl || !cleanRef) throw new Error(props.t("codexOriginalUnavailable"));
        const r = await fetch(cleanUrl, { signal: c.signal });
        if (!r.ok) throw new Error(props.t("codexOriginalUnavailable"));
        source = new File([await r.blob()], "codex-clean-source.png", { type: cleanRef.mediaType });
      }
      const w = request.width ?? cleanRef?.width ?? 1, h = request.height ?? cleanRef?.height ?? 1, files = [source];
      for (const extra of request.extra ?? []) files.push(extra.name === "codex-erase-mask.png" ? await fitEraseMask(extra, w, h) : extra);
      let prompt = request.prompt ?? props.t("studioSketchPrompt");
      if (request.annotations) {
        const marks = normalizeCodexImageAnnotations(request.annotations);
        const budget = settings.limits.maxMessageImageBytes - source.size;
        files.push(await createCodexLocationReference(source, marks, settings.limits, Math.min(budget, settings.limits.maxImageBytes), { expectedWidth: w, expectedHeight: h }));
        prompt = editPrompt(props.t, marks, w, h);
      }
      await validateEditFiles(files, settings.limits);
      c.signal.throwIfAborted();
      const latest = assertEmptyImageDraft(props, currentRef.current);
      if (latest.draftRev !== rev) throw new Error(props.t("codexAnnotationComposerBusy"));
      commitImageDraft(props, latest, files, prompt);
      setPrepared(true);
    } catch (e) {
      if (!c.signal.aborted) setError(e instanceof Error ? e.message : String(e));
      throw e;
    } finally {
      if (!c.signal.aborted) setPending(false);
    }
  };
  const mark = async () => {
    const c = new AbortController();
    operation.current = c;
    try {
      const settings = await imageEditSettings(props.rpc, c.signal);
      c.signal.throwIfAborted();
      if (!settings.imageEditing || !settings.imageAnnotations) throw new Error(props.t("codexAnnotationFeatureDisabled"));
      assertEmptyImageDraft(props, currentRef.current);
      setFeatures({ editing: settings.imageEditing, annotations: settings.imageAnnotations, sketch: settings.imageSketch });
      setInitialMark(true);
      setViewer(true);
      setError("");
    } catch (e) {
      if (!c.signal.aborted) setError(String(e));
    }
  };
  const openSketch = async () => {
    const c = new AbortController();
    operation.current = c;
    try {
      const settings = await imageEditSettings(props.rpc, c.signal);
      c.signal.throwIfAborted();
      if (!settings.imageSketch) throw new Error(props.t("codexAnnotationFeatureDisabled"));
      setFeatures({ editing: settings.imageEditing, annotations: settings.imageAnnotations, sketch: settings.imageSketch });
      setViewer(false);
      setSketch(true);
    } catch (e) {
      if (!c.signal.aborted) setError(String(e));
    }
  };
  if (props.phase !== "result") return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: ProviderPanel_default.codexOriginalImageCard, role: "status", children: props.t("codexOriginalPending") });
  const viewerSrc = originalUrl ?? outputUrl, viewerRef = originalUrl ? ref : outputRef;
  const message = (props.block.content ?? []).map(record3).filter((v) => v?.type === "text").map((v) => v?.text).join("\n");
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("section", { className: ProviderPanel_default.codexOriginalImageCard, "aria-label": props.t("codexOriginalTitle"), children: [
    outputUrl && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("button", { type: "button", className: ProviderPanel_default.codexThumbnail, "aria-label": props.t("studioOpen"), onClick: () => {
      setOriginalUrl(void 0);
      setInitialMark(false);
      setViewer(true);
    }, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("img", { className: ProviderPanel_default.codexOriginalOutputPreview, src: outputUrl, alt: props.t("codexImageOutputAlt"), draggable: false }) }),
    ref ? /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(import_jsx_runtime19.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: ProviderPanel_default.codexOriginalImageHeader, children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("strong", { children: props.t("codexOriginalTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { children: props.t("codexOriginalDimensions", { width: ref.width, height: ref.height }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: ProviderPanel_default.codexOriginalImageActions, children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("button", { type: "button", className: ProviderPanel_default.codexOriginalImageButton, disabled: pending, onClick: () => {
          void original(false).catch(() => {
          });
        }, children: props.t(pending ? "codexOriginalLoading" : "codexOriginalView") }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("button", { type: "button", className: ProviderPanel_default.codexOriginalImageButton, disabled: !outputUrl || pending || !props.isCodexRoute(), onClick: () => void mark(), children: props.t("codexAnnotationStart") }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("button", { type: "button", className: ProviderPanel_default.codexOriginalImageButton, disabled: pending, onClick: () => {
          void original(true).catch(() => {
          });
        }, children: props.t("codexOriginalDownload") }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("button", { type: "button", className: ProviderPanel_default.codexOriginalImageButton, onClick: () => void openSketch(), children: props.t("studioSketch") })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { children: props.block.isError ? message || props.t("codexOriginalUnavailable") : props.t("codexOriginalUnavailable") }),
    prepared && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { role: "status", children: props.t("codexAnnotationPrepared") }),
    error && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: ProviderPanel_default.error, role: "alert", children: error }),
    viewer && viewerSrc && viewerRef && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(CodexImageViewer, { src: viewerSrc, width: viewerRef.width, height: viewerRef.height, name: ref?.name ?? "codex-generated.png", t: props.t, initialMark, annotations, onAnnotations: setAnnotations, onClose: () => setViewer(false), onDownload: () => original(true), onStage: stageEdit, canEdit: features.editing && props.isCodexRoute(), canAnnotate: features.annotations, canSketch: features.sketch, onSketch: () => void openSketch() }),
    sketch && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(CodexSketchBoard, { t: props.t, sessionKey: props.sessionId, onClose: () => setSketch(false), onAttach: (source, width, height) => stageEdit({ source, width, height, prompt: props.t("studioSketchPrompt") }), ...viewerSrc ? { src: viewerSrc } : {} })
  ] });
}

// src/client/codex-image-output-node.tsx
var import_jsx_runtime20 = require("react/jsx-runtime");
function record4(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
}
function hasImage(value) {
  const part = record4(value);
  return part?.type === "image" && record4(part.attachment) !== void 0;
}
function resultBlocks(event) {
  if (event.type !== "tool/result") return [];
  const data = record4(event.data), meta = record4(data?.meta), message = record4(data?.message);
  if (meta?.kind !== "codex-subscription-image" || message === void 0 || !Array.isArray(message.content)) return [];
  const content = message.content;
  const wrapped = content.map((value) => record4(value)).filter((block) => block?.type === "tool-result" && block.isError !== true && Array.isArray(block.content) && block.content.some(hasImage));
  if (wrapped.length > 0) return wrapped.map((block, index) => ({
    toolCallId: typeof block.toolCallId === "string" ? block.toolCallId : `codex-image-${String(data?.turn)}-${String(data?.step ?? event.seq)}-${index}`,
    content: block.content,
    isError: false,
    meta: data?.meta
  }));
  if (!content.some(hasImage)) return [];
  const source = record4(message.source);
  return [{
    toolCallId: typeof source?.callId === "string" ? source.callId : `codex-image-${String(data?.turn)}-${String(data?.step ?? event.seq)}`,
    content,
    isError: false,
    meta: data?.meta
  }];
}
var codexImageConversationNode = {
  kind: "codex-image-output",
  target: "chat",
  match(event) {
    const data = record4(event.data), turn = data?.turn;
    if (typeof turn !== "number" || !Number.isSafeInteger(turn)) return null;
    if (event.type !== "turn/end" && resultBlocks(event).length === 0) return null;
    return { id: String(turn), role: "update" };
  },
  start: () => void 0,
  update: () => void 0,
  buildViewNode(context) {
    const end = context.matches.find((match) => match.event.type === "turn/end");
    if (!end) return null;
    const imageMatches = context.matches.flatMap((match) => resultBlocks(match.event).map((block) => ({ block, event: match.event })));
    if (imageMatches.length === 0) return null;
    const lastResultSeq = Math.max(...imageMatches.map((match) => match.event.seq));
    const turn = end.location.kind === "turn" || end.location.kind === "step" ? end.location.turn : void 0;
    const lastStep = turn?.steps.at(-1);
    const stepData = lastStep?.data;
    const assistantStep = record4(stepData?.get?.("assistant-step"));
    const answerSeq = record4(assistantStep?.finalNode)?.seq;
    const anchorSeq = typeof answerSeq === "number" && answerSeq > lastResultSeq ? answerSeq + 0.025 : end.event.seq - 0.025;
    return {
      key: context.key,
      id: context.id,
      kind: "codex-image-output",
      target: "chat",
      location: { kind: "session" },
      anchorSeq,
      visibility: "visible",
      data: { blocks: imageMatches.map(({ block, event }) => ({ ...block, meta: record4(event.data)?.meta })) }
    };
  }
};
function CodexImageOutputChatNode(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("div", { className: ProviderPanel_default.codexImageOutput, children: props.node.data.blocks.map((block) => /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
    CodexOriginalImageToolView,
    {
      callId: block.toolCallId,
      toolName: "codex_image_generate",
      phase: "result",
      block,
      loadImage: props.loadImage,
      rpc: props.rpc,
      sessionId: props.sessionId,
      conversation: props.conversation,
      isCodexRoute: props.isCodexRoute,
      inputActions: props.inputActions,
      useInput: props.useInput,
      t: props.t
    },
    block.toolCallId
  )) });
}

// src/client/CodexSketchDock.tsx
var import_react15 = require("react");
var import_jsx_runtime21 = require("react/jsx-runtime");
function CodexSketchDock(props) {
  const [open, setOpen] = (0, import_react15.useState)(false), [error, setError] = (0, import_react15.useState)(""), [busy, setBusy] = (0, import_react15.useState)(false);
  const input = props.useInput((s) => s), latest = (0, import_react15.useRef)(input);
  latest.current = input;
  const controller = (0, import_react15.useRef)();
  (0, import_react15.useEffect)(() => () => controller.current?.abort(), [props.sessionId]);
  const start = async () => {
    setBusy(true);
    setError("");
    const c = new AbortController();
    controller.current = c;
    try {
      const settings = await imageEditSettings(props.rpc, c.signal);
      c.signal.throwIfAborted();
      if (!settings.imageSketch) throw new Error(props.t("codexAnnotationFeatureDisabled"));
      setOpen(true);
    } catch (e) {
      if (!c.signal.aborted) setError(String(e));
    } finally {
      if (!c.signal.aborted) setBusy(false);
    }
  };
  const attach = async (file) => {
    const c = new AbortController();
    controller.current = c;
    const input2 = assertEmptyImageDraft(props, latest.current), rev = input2.draftRev;
    const settings = await imageEditSettings(props.rpc, c.signal);
    if (!settings.imageSketch || !settings.imageEditing) throw new Error(props.t("studioUnavailable"));
    await validateEditFiles([file], settings.limits);
    c.signal.throwIfAborted();
    const current = assertEmptyImageDraft(props, latest.current);
    if (current.draftRev !== rev) throw new Error(props.t("codexAnnotationComposerBusy"));
    commitImageDraft(props, current, [file], props.t("studioSketchPrompt"));
  };
  if (!props.isCodexRoute()) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: ProviderPanel_default.codexSketchEntry, children: [
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("button", { type: "button", className: ProviderPanel_default.codexSketchTrigger, title: error || props.t("studioSketch"), "aria-label": props.t("studioSketch"), "aria-haspopup": "dialog", "aria-expanded": open, disabled: busy, onClick: () => void start(), children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(StudioIcon, { name: "pen" }) }),
    error && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("span", { className: ProviderPanel_default.codexSketchEntryError, role: "alert", children: error }),
    open && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(CodexSketchBoard, { t: props.t, sessionKey: props.sessionId, onClose: () => setOpen(false), onAttach: attach })
  ] });
}

// src/client/image-studio-locales.ts
var studioEn = {
  studioControlX: "Curve control X",
  studioControlY: "Curve control Y",
  studioLayerLimit: "This drawing already has 30 layers.",
  studioClearLayer: "Clear active layer",
  studioPreview: "Image viewer",
  studioOpen: "Open large image",
  studioClose: "Close window",
  studioPan: "Move",
  studioMark: "Annotate",
  studioFit: "Fit to window",
  studioActual: "Actual size",
  studioZoomIn: "Zoom in",
  studioZoomOut: "Zoom out",
  studioSketch: "Sketch board",
  studioErase: "Erase area",
  studioRemoveBackground: "Remove background",
  studioRatio: "Change ratio",
  studioDownload: "Download original",
  studioContinue: "Continue editing",
  studioUndo: "Undo",
  studioRedo: "Redo",
  studioClear: "Clear",
  studioDelete: "Delete",
  studioBrushSize: "Brush size",
  studioOpacity: "Opacity",
  studioColor: "Color",
  studioPending: "Preparing…",
  studioAttach: "Attach to composer",
  studioAttached: "Added to the composer. Review and send when ready.",
  studioNotice: "Nothing is sent automatically. Image edits use subscription quota only after you send.",
  studioEraseHint: "Paint over the area to remove. White in the mask identifies the removal area.",
  studioEditErase: "Edit the first clean source image using the second black-and-white mask. Remove only the white-marked areas and naturally fill the background. Do not include the mask or brush marks in the finished image.",
  studioEditBackground: "Remove the background from the attached source image. Preserve the subject and return a transparent PNG.",
  studioEditRatio: "Change the attached image composition to {ratio}, preserving the subject and visual style.",
  studioNew: "New drawing",
  studioLayer: "Layer",
  studioLayers: "Layers",
  studioAddLayer: "Add layer",
  studioLock: "Lock layer",
  studioVisible: "Show layer",
  studioUp: "Move layer up",
  studioDown: "Move layer down",
  studioRename: "Layer name",
  studioDuplicate: "Duplicate",
  studioSelect: "Select",
  studioPen: "Pen",
  studioPencil: "Pencil",
  studioHighlighter: "Highlighter",
  studioEraser: "Brush eraser",
  studioObjectEraser: "Object eraser",
  studioLine: "Line",
  studioArrow: "Arrow",
  studioRectangle: "Rectangle",
  studioEllipse: "Ellipse",
  studioCurve: "Curve",
  studioText: "Text",
  studioTextValue: "Text content",
  studioScale: "Object size",
  studioSmooth: "Stroke smoothing",
  studioImport: "Import image / drawing",
  studioExport: "Export PNG",
  studioExportDraft: "Export editable drawing",
  studioSave: "Save local draft",
  studioDrafts: "Local drafts",
  studioDraftName: "Draft name",
  studioSaved: "Saved in this browser.",
  studioLoad: "Open draft",
  studioUnsaved: "Unsaved drawing. Save or export before replacing it?",
  studioBackground: "Background",
  studioTransparent: "Transparent",
  studioWhite: "White",
  studioBlank: "Blank board",
  studioSource: "Use current image",
  studioSketchPrompt: "Use the attached sketch as the selected reference. Describe the desired finished image before sending.",
  studioHelp: "Drag to draw; select an object to move or resize it. Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z redo. Space+drag pans. Notes: Enter saves, Shift+Enter adds a line.",
  studioStorage: "Up to 20 drafts are stored only in this browser. Export editable drawings for backup.",
  studioNoDrafts: "No saved drafts.",
  studioMaskEmpty: "Paint an area before continuing.",
  studioError: "Could not prepare the image: {message}",
  studioCopy: "Copy notes",
  studioCopied: "Copied",
  studioRemoveMark: "Remove marker",
  studioEditNote: "Edit note {number}",
  studioChooseDrawing: "Choose a drawing",
  studioUnavailable: "Select Codex and enable image editing to attach this drawing."
};
var studioZh = {
  studioControlX: "曲线控制点 X",
  studioControlY: "曲线控制点 Y",
  studioLayerLimit: "此画稿已有 30 个图层。",
  studioClearLayer: "清空当前图层",
  studioPreview: "大图查看器",
  studioOpen: "打开大图",
  studioClose: "关闭窗口",
  studioPan: "移动",
  studioMark: "标注",
  studioFit: "适合窗口",
  studioActual: "原始大小",
  studioZoomIn: "放大",
  studioZoomOut: "缩小",
  studioSketch: "草图画板",
  studioErase: "涂抹擦除",
  studioRemoveBackground: "去背景",
  studioRatio: "调整比例",
  studioDownload: "下载原图",
  studioContinue: "继续编辑",
  studioUndo: "撤销",
  studioRedo: "重做",
  studioClear: "清空",
  studioDelete: "删除",
  studioBrushSize: "笔刷大小",
  studioOpacity: "不透明度",
  studioColor: "颜色",
  studioPending: "正在准备…",
  studioAttach: "附加到输入框",
  studioAttached: "已加入输入框。检查后再发送。",
  studioNotice: "不会自动发送。发送图片编辑请求后才可能消耗订阅额度。",
  studioEraseHint: "涂抹要移除的区域；蒙版中的白色表示擦除区域。",
  studioEditErase: "请根据第二张黑白蒙版编辑第一张干净源图。仅移除白色标记区域，并自然补全背景。成品中不要出现蒙版或笔刷标记。",
  studioEditBackground: "请移除附件源图的背景，保留主体，返回透明背景 PNG。",
  studioEditRatio: "请将附件图片构图调整为 {ratio}，保留主体及视觉风格。",
  studioNew: "新建画稿",
  studioLayer: "图层",
  studioLayers: "图层",
  studioAddLayer: "新增图层",
  studioLock: "锁定图层",
  studioVisible: "显示图层",
  studioUp: "上移图层",
  studioDown: "下移图层",
  studioRename: "图层名称",
  studioDuplicate: "复制",
  studioSelect: "选择",
  studioPen: "钢笔",
  studioPencil: "铅笔",
  studioHighlighter: "荧光笔",
  studioEraser: "笔刷橡皮",
  studioObjectEraser: "对象橡皮",
  studioLine: "直线",
  studioArrow: "箭头",
  studioRectangle: "矩形",
  studioEllipse: "椭圆",
  studioCurve: "曲线",
  studioText: "文字",
  studioTextValue: "文字内容",
  studioScale: "对象大小",
  studioSmooth: "笔画平滑",
  studioImport: "导入图片／画稿",
  studioExport: "导出 PNG",
  studioExportDraft: "导出可编辑画稿",
  studioSave: "保存本地草稿",
  studioDrafts: "本地草稿",
  studioDraftName: "草稿名称",
  studioSaved: "已保存到当前浏览器。",
  studioLoad: "打开草稿",
  studioUnsaved: "画稿尚未保存。替换前请保存或导出，是否继续？",
  studioBackground: "画布背景",
  studioTransparent: "透明",
  studioWhite: "白色",
  studioBlank: "空白画板",
  studioSource: "使用当前图片",
  studioSketchPrompt: "请将附件草图作为选定参考。发送前请补充希望生成的成品效果。",
  studioHelp: "拖动绘制；选择对象后可移动或调整大小。Ctrl/Cmd+Z 撤销，Shift+Ctrl/Cmd+Z 重做。空格+拖动平移。备注：Enter 保存，Shift+Enter 换行。",
  studioStorage: "最多 20 份草稿，仅保存在当前浏览器。请导出可编辑画稿备份。",
  studioNoDrafts: "暂无保存的草稿。",
  studioMaskEmpty: "请先涂抹要修改的区域。",
  studioError: "图片准备失败：{message}",
  studioCopy: "复制备注",
  studioCopied: "已复制",
  studioRemoveMark: "删除标记",
  studioEditNote: "编辑备注 {number}",
  studioChooseDrawing: "选择画稿",
  studioUnavailable: "请选择 Codex 并开启图片编辑后再附加画稿。"
};

// src/client/locales.ts
var en = {
  ...studioEn,
  title: "Model and reasoning effort",
  trigger: "Select model",
  effort: "Reasoning effort",
  providerTitle: "Select provider",
  providerTrigger: "Provider",
  providerEmpty: "No provider is available.",
  accountsLoading: "Loading subscription accounts…",
  accountUnavailable: "Account switching is unavailable.",
  accountLoadFailed: "Accounts unavailable: {message}",
  accountSwitchFailed: "Account switch failed: {message}",
  accountCount: "{count} accounts",
  accountSwitching: "Switching…",
  accountActive: "Active",
  accountCurrent: "Current",
  accountUse: "Use",
  weeklyQuota: "wk {value}%",
  quotaNoWeekly: "no weekly quota",
  readQuota: "Read quota",
  codexQuotaWindow5h: "5h",
  codexQuotaWindowWeek: "Weekly",
  codexQuotaWindowHours: "{hours}h",
  codexQuotaWindowSeconds: "{seconds}s",
  codexQuotaBadge: "Quota",
  codexCreditsBadge: "Credits {balance}",
  codexLimitBadge: "Limit {remaining}%",
  codexAdditionalLimits: "Additional limits",
  codexCreditsLabel: "Credits",
  codexCreditsNotMoney: "not currency",
  codexCreditsUnlimited: "Unlimited Credits",
  codexCreditsUnavailable: "Credits",
  codexIndividualLimit: "Individual limit",
  codexIndividualLimitValue: "{used} / {limit} used · {remaining}% left",
  codexSpendLimitReached: "Individual spend limit reached",
  codexResetCreditsCount: "Reset credits",
  quotaReading: "Reading…",
  quotaFailedShort: "Quota read failed",
  quotaRestoreFailed: "Could not restore the previous account; the active account may have changed.",
  settingsNav: "Providers",
  providersIntro: "Create and manage the model providers this plugin integrates.",
  createProvider: "Create provider",
  providerCloseCatalog: "Close",
  providerAntigravity: "Google Antigravity",
  providerCodex: "OpenAI Codex",
  providerDeepseekApi: "DeepSeek API",
  providerDeepseekAccount: "DeepSeek Account",
  deepseekApiHint: "API key access. Configure a DeepSeek API key in Settings → Models; signing in to DSH does not configure this route.",
  deepseekAccountHint: "Account access. Sign in to your DeepSeek account in Settings → Account, then reload the model list. This route does not use your API key.",
  providerInstalled: "Installed",
  providerNotInstalled: "Not installed",
  providerError: "Unavailable",
  providerChecking: "Checking…",
  providerWorking: "Working…",
  providerRefresh: "Refresh",
  providerConnect: "Connect",
  antigravityCatalogHint: "Sign in with a Google account to use Antigravity models and tools.",
  codexCatalogHint: "Sign in with an OpenAI account to use Codex models through your ChatGPT subscription.",
  antigravityInstallHint: "Antigravity service is starting or unavailable.",
  antigravityLoginState: "Sign-in",
  antigravityProject: "Project",
  antigravityProjectReady: "Available",
  antigravityProjectUnavailable: "Unavailable",
  antigravityRiskState: "Risk notice",
  antigravityRiskAccepted: "Acknowledged",
  antigravityRiskPending: "Not acknowledged",
  antigravityRisk: "Antigravity is an unofficial private channel. Signing in acknowledges that notice; tokens never reach this page.",
  antigravitySignIn: "Sign in with Google",
  antigravityOpenLink: "Open Google sign-in page",
  antigravitySignOut: "Sign out",
  antigravityModels: "Models reported for this account",
  antigravityNoModels: "No model catalog yet. Sign in first.",
  antigravityFetchModels: "Reload model list",
  antigravityModelsRefreshing: "Fetching models…",
  codexFetchModels: "Reload model list",
  codexManageAccounts: "Manage accounts",
  codexManageSettings: "Manage settings",
  codexVerbosity: "Response detail",
  codexVerbosityDefault: "Default",
  codexVerbosityLow: "Concise",
  codexVerbosityMedium: "Balanced",
  codexVerbosityHigh: "Detailed",
  codexVerbositySaved: "Response detail saved.",
  codexVerbosityHint: "Controls answer detail, not a word limit. Applies to supported Codex models.",
  codexVerbosityReadOnly: "This setting is read-only in the current Host.",
  codexSpeed: "Speed mode",
  codexSpeedStandard: "Standard",
  codexSpeedFast: "Fast",
  codexSpeedSaved: "Speed mode saved.",
  codexSpeedUltrafast: "Ultrafast (Beta)",
  codexSpeedUltrafastUnavailable: "Your saved Ultrafast mode is unavailable for this account. Requests use Standard until support returns or you change the setting.",
  codexSpeedHint: "Fast and Ultrafast may use quota faster. Ultrafast appears only when the active account lists a supported model. Reasoning effort stays unchanged.",
  codexSpeedUnsupported: "No Fast-capable model in the current catalog; requests stay standard.",
  codexConnection: "Codex connection",
  codexConnectionSse: "SSE (default)",
  codexConnectionWebsocket: "WebSocket (experimental)",
  codexConnectionSaved: "Codex connection preference saved.",
  codexConnectionHint: "Reuse a connection for ordinary Codex replies; full context is still sent and speed/usage savings are not guaranteed. Saving opens no socket. Uses the existing proxy. WebSocket failures do not silently fall back to SSE; select SSE explicitly if needed. Title/summary requests stay SSE.",
  codexConnectionCloudConflict: "WebSocket and cloud compression cannot be enabled together. Choose DSH compression before WebSocket, or SSE before cloud compression.",
  codexCompaction: "Cloud context compression",
  codexCompactionDsh: "DSH (default)",
  codexCompactionCloud: "Cloud (experimental)",
  codexCompactionSaved: "Cloud compression preference saved.",
  codexCompactionHint: "Cloud adds server-side inline compression to Codex responses; subscription usage may apply and details may be lost. No request is sent when saving. Original history, manual /compact and DSH safety compaction remain available. Backend support is unverified; errors are not silently switched to another mode.",
  codexContext: "Context length",
  codexContextStandard: "Standard",
  codexContextExtended: "Extended",
  codexContextCustom: "Custom",
  codexContextHint: "Standard uses model defaults; Extended uses model maxima. Custom sets one shared size, capped per model. Larger sizes may use more tokens.",
  codexContextCapacities: "Current model sizes",
  codexContextNoModels: "Model sizes unavailable.",
  codexContextEffective: "Current shared size: {size}k · model caps apply",
  codexContextSize: "Shared size",
  codexContextSave: "Save",
  codexContextSaved: "Context length saved.",
  codexContextInvalid: "Enter a whole number from 128 to {maximum}k.",
  codexSubtasks: "Codex subtasks on DSH",
  codexSubtasksHint: "Fresh DSH child using Codex subscription models, the parent workspace and delegated DSH permissions. May edit allowed files and consume subscription usage. No CLI component is installed, existing subagents are unchanged, and enabling starts no task.",
  codexSubtasksEnabled: "Enable Codex delegation",
  codexSubtasksParameters: "Request codex_subtask with a self-contained prompt; model and reasoning_effort are optional. The child has no parent conversation. run_in_background returns a job id for job_output/job_kill; cancellation does not undo edits. DSH recursion limits apply.",
  codexSubtasksUnavailable: "The DSH fresh-child backend is unavailable in this profile.",
  codexSubtasksSaved: "Codex subtask preference saved.",
  codexImageFeatures: "Codex image tools",
  codexImageFeaturesHint: "Availability only. No image is generated automatically; use may consume subscription quota.",
  codexImageGeneration: "Image generation",
  codexImageGenerationHint: "Allow image generation when explicitly requested.",
  codexImageEditing: "Image editing",
  codexImageEditingHint: "Allow edits to images explicitly selected by the user.",
  codexImageFeaturesSaved: "Image settings saved.",
  codexImageOutputQuality: "Image output quality",
  codexImageOutputQualitySaved: "Image output quality saved.",
  codexImageOutputQualityHint: "Default for generated and edited images. An explicit quality on a single request overrides it. Input image detail is unchanged.",
  codexImageQualityAuto: "Auto",
  codexImageQualityLow: "Low",
  codexImageQualityMedium: "Medium",
  codexImageQualityHigh: "High",
  codexOriginalTitle: "Codex original image",
  codexOriginalDimensions: "{width} × {height}px",
  codexOriginalView: "View original",
  codexOriginalShown: "Original shown",
  codexOriginalDownload: "Download PNG",
  codexOriginalLoading: "Loading original…",
  codexOriginalPending: "Preparing image…",
  codexOriginalUnavailable: "Original image unavailable",
  codexOriginalAlt: "Original Codex image",
  codexImageOutputAlt: "Generated image preview",
  codexAnnotationStart: "Mark areas",
  codexAnnotationCancel: "Stop marking",
  codexAnnotationCanvasAria: "Image; click to place an annotation marker",
  codexAnnotationHint: "Click the image to place up to 20 numbered pins, then enter a short note for each.",
  codexAnnotationNote: "Area {number}: x={x}% (normalized {nx}, pixel {px} of {width}), y={y}% (normalized {ny}, pixel {py} of {height}); {note}",
  codexAnnotationNoteLabel: "Area {number} · {x}%, {y}%",
  codexAnnotationNotePlaceholder: "Describe the requested change in this area",
  codexAnnotationUndo: "Undo last marker",
  codexAnnotationClear: "Clear markers",
  codexAnnotationUse: "Continue editing",
  codexAnnotationPrompt: "Edit the first attached image (codex-clean-source.png) using the second attached image (codex-location-reference.png) as the numbered location guide. Preserve unmarked areas and remove all marker pins and numbers from the finished image.\n\n{notes}",
  codexAnnotationQuotaHint: "This adds the clean source and numbered reference to the Codex composer. Review and send it to run the edit; sending may use subscription quota.",
  codexAnnotationPrepared: "Edit draft added to the composer. Review the images and prompt, then send when ready.",
  codexAnnotationComposerBusy: "Send or clear the current image draft and references before preparing this edit.",
  codexAnnotationFeatureDisabled: "Codex image editing or annotations are disabled in settings.",
  codexAnnotationRouteRequired: "Select an OpenAI Codex model in this session to continue editing.",
  codexAnnotationUnavailable: "The image-edit composer is unavailable.",
  codexAnnotationLimits: "These images exceed the current attachment limits, or PNG references are unavailable.",
  codexModels: "Models in this account’s catalog",
  codexModelsScope: "These switches only control this account’s picker. They do not grant model access.",
  codexModelsMissing: "Saved selections not in the current catalog (preferences retained): {models}",
  antigravityAccounts: "Google accounts",
  antigravityNoAccounts: "No Google account connected yet. Sign in to add an account.",
  antigravityAddAccount: "Add Google account",
  addAccount: "Add account",
  renameAccount: "Rename",
  renameSave: "Save",
  renameCancel: "Cancel",
  accountTier: "Tier: {tier}",
  tierStandard: "Standard",
  quotaView: "Quota",
  quotaHide: "Hide",
  modelToggle: "Enable in chat",
  quotaBalance: "Quota & balance monitoring",
  quotaGemini: "Gemini models",
  quotaClaude: "Claude models (Non-Gemini)",
  quota5h: "5h remaining {value}%",
  quotaWeeklyFraction: "Weekly remaining {value}%",
  quotaResetAt: "resets {time}",
  quotaNoData: "No quota reported yet",
  antigravityModelLive: "live",
  antigravityModelSnapshot: "snapshot",
  antigravityModelUnavailable: "unavailable",
  antigravityIdle: "Not signed in",
  antigravityPending: "Waiting for the browser",
  antigravitySuccess: "Signed in",
  antigravityCancelled: "Cancelled",
  antigravityExpired: "Expired",
  antigravityPortConflict: "Local port busy",
  antigravityFailed: "Failed",
  codexNoAccounts: "No ChatGPT account is connected yet. Sign in to add an account.",
  codexAddHint: "Sign in with OpenAI to use your ChatGPT subscription quota and models.",
  codexSignIn: "Sign in to ChatGPT",
  codexOpenLink: "Open ChatGPT sign-in page",
  accountRemove: "Remove",
  confirmDelete: "Confirm delete?",
  confirmYes: "Delete",
  confirmNo: "Cancel",
  weeklyQuotaTooltip: "Weekly remaining {value}%",
  fiveHourQuota: "5h {value}%",
  backToProviders: "Back to all providers",
  providerManage: "Manage",
  providerQuickView: "Quick accounts",
  providerHideQuickView: "Collapse",
  providerStatusConnected: "Connected",
  providerStatusIdle: "Not signed in",
  providerStatusRoadmap: "Planned",
  providerClaude: "Anthropic Claude",
  providerClaudeDesc: "Use your Claude account through the official Claude Code CLI.",
  claudeCliHint: "Claude Code owns authentication. DSH does not read or store its tokens. Sign in with your own account through the official CLI.",
  claudeCliLogin: "Open official CLI login",
  claudeCliRefresh: "Refresh login status",
  claudeCliLoginStarted: "A terminal was opened for official login. Complete it there, then refresh login status.",
  claudeCliLoginFallback: "Could not open login. Run claude auth login in a terminal, then refresh.",
  claudeCliMissing: "Claude Code CLI is not installed or not found on PATH. Install the official CLI first.",
  claudeCliFailed: "Could not read Claude CLI status. Check the installation and refresh.",
  claudeCliCurrent: "Current official CLI account",
  claudeCliSignedOut: "The official CLI is not signed in.",
  claudeCliAuthMethod: "Authentication: {method}",
  claudeCliApiBilling: "The CLI currently uses an API key or third-party provider, not a Claude subscription. Billing follows that configuration.",
  claudeCliQuotaUnavailable: "Exact remaining subscription percentages are not exposed by the CLI status command. Check /usage in the official CLI; DSH does not extract tokens or make quota-probe completions.",
  claudeCliModels: "Official CLI model aliases",
  claudeCliModelsHint: "Aliases resolve in the CLI. This is an advisory catalog, not a guarantee of plan access. Switches only hide models from the DSH picker.",
  claudeCliLimits: "This channel uses the CLI’s current account. Multi-account switching remains in the CLI. Text-only; history is rendered as a transcript, and temperature/maxTokens/stop are rejected unless explicitly configured to ignore.",
  providerGemini: "Google Gemini API",
  providerGeminiDesc: "Google AI Studio / Gemini API direct access, coming soon.",
  providerOpenAi: "OpenAI API",
  providerOpenAiDesc: "Direct OpenAI API key and custom proxy endpoints, coming soon.",
  providerOpenCode: "OpenCode",
  providerOpenCodeDesc: "OpenCode Go subscription and gateway models integration.",
  opencodeCatalogUnavailable: "OpenCode is not in the Host model catalog yet. Configure its API key in provider settings, then reload. No model has been selected.",
  opencodeApiKey: "API Key",
  opencodeApiKeyPlaceholder: "Enter OpenCode Go API Key (opencode.ai)",
  opencodeBaseUrl: "Gateway URL",
  opencodeConfigured: "Configured",
  opencodeNotConfigured: "Not configured",
  opencodeSave: "Save Configuration",
  opencodeResetDefault: "Reset Default",
  opencodeModels: "Available Models",
  opencodeUsage: "Quota & Usage Monitoring",
  opencodeSaved: "Configuration saved",
  roadmapNotice: "This provider is on the roadmap and will be supported in an upcoming release.",
  contextWindow: "Context window",
  reload: "Reload",
  loading: "Loading models…",
  empty: "No model is available.",
  noEffort: "This model offers no reasoning effort.",
  noEffortShort: "No effort control",
  defaultEffort: "Provider default",
  unknownEffort: "Unknown: {effort}",
  selectModel: "Select {model}",
  missing: "No catalog entry for {provider} / {model}.",
  adjustEffort: "Adjust the reasoning effort of {model}",
  selectFailed: "Model selection failed: {message}",
  loadFailed: "Model loading failed: {message}",
  providerFailed: "{provider}: {message}",
  contextUnsupported: "Context-window selection is not supported by this runtime."
};
var zh = {
  ...studioZh,
  title: "模型与推理等级",
  trigger: "选择模型",
  effort: "推理等级",
  providerTitle: "选择提供方",
  providerTrigger: "提供方",
  providerEmpty: "没有可用的提供方。",
  accountsLoading: "正在加载订阅账号…",
  accountUnavailable: "账号切换不可用。",
  accountLoadFailed: "无法读取账号：{message}",
  accountSwitchFailed: "账号切换失败：{message}",
  accountCount: "{count} 个账号",
  accountSwitching: "正在切换…",
  accountActive: "使用中",
  accountCurrent: "当前",
  accountUse: "使用",
  weeklyQuota: "周 {value}%",
  quotaNoWeekly: "无周额度",
  readQuota: "读取额度",
  codexQuotaWindow5h: "5小时",
  codexQuotaWindowWeek: "周额度",
  codexQuotaWindowHours: "{hours}小时",
  codexQuotaWindowSeconds: "{seconds}秒",
  codexQuotaBadge: "配额",
  codexCreditsBadge: "Credits {balance}",
  codexLimitBadge: "上限剩余 {remaining}%",
  codexAdditionalLimits: "其他额度分组",
  codexCreditsLabel: "Credits",
  codexCreditsNotMoney: "非货币",
  codexCreditsUnlimited: "Credits 不限量",
  codexCreditsUnavailable: "Credits",
  codexIndividualLimit: "个人上限",
  codexIndividualLimitValue: "已用 {used} / {limit} · 剩余 {remaining}%",
  codexSpendLimitReached: "已达到个人消费上限",
  codexResetCreditsCount: "额度重置券",
  quotaReading: "读取中…",
  quotaFailedShort: "额度读取失败",
  quotaRestoreFailed: "未能切回原账号，当前活动账号可能已变更。",
  settingsNav: "提供商",
  providersIntro: "创建并管理本插件接入的模型提供方。",
  createProvider: "创建提供商",
  providerCloseCatalog: "收起",
  providerAntigravity: "Google Antigravity",
  providerCodex: "OpenAI Codex",
  providerDeepseekApi: "DeepSeek API",
  providerDeepseekAccount: "DeepSeek 账号",
  deepseekApiHint: "API 密钥通道：请在「设置 → 模型」中配置 DeepSeek API Key。登录 DSH 账号不会配置此通道。",
  deepseekAccountHint: "账号通道：请在「设置 → 账户」登录 DeepSeek 账号，再重新加载模型列表。此通道不使用 API Key。",
  providerInstalled: "已安装",
  providerNotInstalled: "未安装",
  providerError: "不可用",
  providerChecking: "正在检查…",
  providerWorking: "处理中…",
  providerRefresh: "刷新",
  providerConnect: "接入",
  antigravityCatalogHint: "使用 Google 账号登录 Antigravity，即可使用全部模型与工具能力。",
  codexCatalogHint: "使用 OpenAI 账号登录，通过 ChatGPT 订阅访问 Codex 模型。",
  antigravityInstallHint: "Antigravity 服务正在启动或不可用。",
  antigravityLoginState: "登录状态",
  antigravityProject: "项目",
  antigravityProjectReady: "可用",
  antigravityProjectUnavailable: "不可用",
  antigravityRiskState: "风险提示",
  antigravityRiskAccepted: "已确认",
  antigravityRiskPending: "未确认",
  antigravityRisk: "Antigravity 是非官方私有通道。登录即表示确认该提示；令牌不会到达本页面。",
  antigravitySignIn: "登录 Google 账号",
  antigravityOpenLink: "打开 Google 登录页",
  antigravitySignOut: "退出登录",
  antigravityModels: "该账号上报的模型",
  antigravityNoModels: "暂无模型目录，请先登录。",
  antigravityFetchModels: "重新获取模型列表",
  antigravityModelsRefreshing: "正在获取模型…",
  codexFetchModels: "重新获取模型列表",
  codexManageAccounts: "管理账号",
  codexManageSettings: "管理设置",
  codexVerbosity: "回答详略",
  codexVerbosityDefault: "默认",
  codexVerbosityLow: "简短",
  codexVerbosityMedium: "适中",
  codexVerbosityHigh: "详细",
  codexVerbositySaved: "回答详略已保存。",
  codexVerbosityHint: "控制回答详略，不限制字数；仅对支持的 Codex 模型生效。",
  codexVerbosityReadOnly: "当前宿主中，此设置为只读。",
  codexSpeed: "速度模式",
  codexSpeedStandard: "标准",
  codexSpeedFast: "Fast",
  codexSpeedSaved: "速度模式已保存。",
  codexSpeedUltrafast: "Ultrafast（测试版）",
  codexSpeedUltrafastUnavailable: "当前账号不支持已保存的 Ultrafast 档。支持恢复或手动更改前，请求按标准模式运行。",
  codexSpeedHint: "Fast 和 Ultrafast 可能加快额度消耗。仅当当前账号目录列出支持的模型时显示 Ultrafast；不改变推理等级。",
  codexSpeedUnsupported: "当前目录没有支持 Fast 的模型，请求仍按标准模式运行。",
  codexConnection: "Codex 连接方式",
  codexConnectionSse: "SSE（默认）",
  codexConnectionWebsocket: "WebSocket（实验）",
  codexConnectionSaved: "Codex 连接偏好已保存。",
  codexConnectionHint: "普通 Codex 回复可复用连接，仍发送完整上下文，不保证更快或节省用量。保存不打开连接，沿用现有代理。WebSocket 失败不悄悄退回 SSE；需要时请手动选 SSE。标题／摘要请求仍用 SSE。",
  codexConnectionCloudConflict: "WebSocket 与云端压缩不能同时启用。开启 WebSocket 前先选 DSH 压缩；开启云端压缩前先选 SSE。",
  codexCompaction: "云端上下文压缩",
  codexCompactionDsh: "DSH（默认）",
  codexCompactionCloud: "云端（实验）",
  codexCompactionSaved: "云端压缩偏好已保存。",
  codexCompactionHint: "云端在 Codex 回复请求内压缩，可能消耗订阅用量并损失细节；保存不发起请求。原始历史、手动 /compact 及 DSH 安全压缩仍保留。订阅端支持待验收，出错不会悄悄切换模式。",
  codexContext: "上下文长度",
  codexContextStandard: "标准",
  codexContextExtended: "扩展",
  codexContextCustom: "自定义",
  codexContextHint: "标准跟随模型默认值；扩展使用模型上限；自定义为统一值，超过各模型上限时按模型上限生效。数值越大，token 消耗可能越多。",
  codexContextCapacities: "各模型当前容量",
  codexContextNoModels: "暂无模型容量数据。",
  codexContextEffective: "当前统一值：{size}k · 各模型上限分别生效",
  codexContextSize: "统一大小",
  codexContextSave: "保存",
  codexContextSaved: "上下文长度已保存。",
  codexContextInvalid: "请输入 128–{maximum}k 范围内的整数。",
  codexSubtasks: "DSH 原生 Codex 子任务",
  codexSubtasksHint: "使用 Codex 订阅模型的新 DSH 子会话，复用父工作区与 DSH 委派权限。可修改允许的文件，并消耗订阅用量。不安装 CLI 组件，不替换已有子任务；开启不会自动运行任务。",
  codexSubtasksEnabled: "启用 Codex 委派",
  codexSubtasksParameters: "明确要求使用 codex_subtask，并提供自包含任务；可指定 model 和 reasoning_effort。子会话不读取父对话。run_in_background 返回作业 id，使用 job_output 读取或 job_kill 停止；取消不回滚修改。遵守 DSH 递归深度限制。",
  codexSubtasksUnavailable: "此配置没有可用的 DSH 新建子会话后端。",
  codexSubtasksSaved: "Codex 子任务设置已保存。",
  codexImageFeatures: "Codex 图片工具",
  codexImageFeaturesHint: "仅控制工具是否可用，不会自动生成图片；实际调用可能消耗订阅额度。",
  codexImageGeneration: "图片生成",
  codexImageGenerationHint: "允许在明确提出需求时生成图片。",
  codexImageEditing: "图片编辑",
  codexImageEditingHint: "允许编辑用户明确选中的图片。",
  codexImageFeaturesSaved: "图片设置已保存。",
  codexImageOutputQuality: "生图输出画质",
  codexImageOutputQualitySaved: "输出画质已保存。",
  codexImageOutputQualityHint: "用于生成和编辑的输出图片。单次请求指定画质时，以该次指定为准；输入图片精度不变。",
  codexImageQualityAuto: "自动",
  codexImageQualityLow: "低",
  codexImageQualityMedium: "中",
  codexImageQualityHigh: "高",
  codexOriginalTitle: "Codex 原图",
  codexOriginalDimensions: "{width} × {height}px",
  codexOriginalView: "查看原图",
  codexOriginalShown: "原图已显示",
  codexOriginalDownload: "下载 PNG",
  codexOriginalLoading: "正在读取原图…",
  codexOriginalPending: "正在处理图片…",
  codexOriginalUnavailable: "原图不可用",
  codexOriginalAlt: "Codex 原图",
  codexImageOutputAlt: "生成结果预览",
  codexAnnotationStart: "标注区域",
  codexAnnotationCancel: "完成标注",
  codexAnnotationCanvasAria: "图片；点击放置编号标记",
  codexAnnotationHint: "点击图片最多放置 20 个编号标记，再为每个区域填写修改说明。",
  codexAnnotationNote: "区域 {number}：x={x}%（归一化 {nx}，像素 {px}/{width}），y={y}%（归一化 {ny}，像素 {py}/{height}）；{note}",
  codexAnnotationNoteLabel: "区域 {number} · {x}%，{y}%",
  codexAnnotationNotePlaceholder: "描述此区域要做的修改",
  codexAnnotationUndo: "撤销上个标记",
  codexAnnotationClear: "清除标记",
  codexAnnotationUse: "继续编辑",
  codexAnnotationPrompt: "请根据第二张附件（codex-location-reference.png）中的编号位置编辑第一张干净源图（codex-clean-source.png）。保留未标注区域，并从成品中移除所有编号和标记。\n\n{notes}",
  codexAnnotationQuotaHint: "会将干净源图和编号参考图加入 Codex 输入框。检查图片和提示词后再发送；发送可能消耗订阅额度。",
  codexAnnotationPrepared: "编辑草稿已放入输入框。检查图片和提示词后再发送。",
  codexAnnotationComposerBusy: "请先发送或清除当前输入框中的图片草稿和引用，再准备此编辑。",
  codexAnnotationFeatureDisabled: "Codex 图片编辑或区域标注已在设置中关闭。",
  codexAnnotationRouteRequired: "请先在此会话选择 OpenAI Codex 模型。",
  codexAnnotationUnavailable: "当前会话无法使用图片编辑输入框。",
  codexAnnotationLimits: "图片超出当前附件限制，或当前不支持 PNG 定位参考图。",
  codexModels: "此账号目录中的模型",
  codexModelsScope: "开关只控制此账号的选择器显示，不代表获得模型使用权限。",
  codexModelsMissing: "已保存的以下选择不在当前目录中（偏好仍保留）：{models}",
  antigravityAccounts: "Google 账号列表",
  antigravityNoAccounts: "尚未连接任何 Google 账号，请登录以添加账号。",
  antigravityAddAccount: "添加 Google 账号",
  addAccount: "新增账户",
  renameAccount: "重命名",
  renameSave: "保存",
  renameCancel: "取消",
  accountTier: "订阅等级：{tier}",
  tierStandard: "标准套餐",
  quotaView: "查看余额",
  quotaHide: "收起余额",
  modelToggle: "在对话中启用",
  quotaBalance: "配额与额度监控",
  quotaGemini: "Gemini 模型组",
  quotaClaude: "Claude 模型组 (Non-Gemini)",
  quota5h: "5小时剩余 {value}%",
  quotaWeeklyFraction: "周额度剩余 {value}%",
  quotaResetAt: "{time} 重置",
  quotaNoData: "暂无配额上报数据",
  antigravityModelLive: "实时",
  antigravityModelSnapshot: "快照",
  antigravityModelUnavailable: "不可用",
  antigravityIdle: "未登录",
  antigravityPending: "等待浏览器完成",
  antigravitySuccess: "已登录",
  antigravityCancelled: "已取消",
  antigravityExpired: "已过期",
  antigravityPortConflict: "本地端口被占用",
  antigravityFailed: "失败",
  codexNoAccounts: "尚未连接任何 ChatGPT 账号，请登录以添加账号。",
  codexAddHint: "登录 OpenAI 账号后，即可直接使用 ChatGPT 订阅额度与模型。",
  codexSignIn: "登录 ChatGPT 账号",
  codexOpenLink: "打开 ChatGPT 登录页",
  accountRemove: "删除",
  confirmDelete: "确认删除？",
  confirmYes: "删除",
  confirmNo: "取消",
  weeklyQuotaTooltip: "周额度剩余 {value}%",
  fiveHourQuota: "5h {value}%",
  backToProviders: "返回全部提供商",
  providerManage: "管理配置",
  providerQuickView: "预览账号",
  providerHideQuickView: "收起",
  providerStatusConnected: "已连接",
  providerStatusIdle: "未登录",
  providerStatusRoadmap: "计划中",
  providerClaude: "Anthropic Claude",
  providerClaudeDesc: "通过官方 Claude Code CLI 使用您的 Claude 账号。",
  claudeCliHint: "登录和凭据由官方 Claude Code 管理，DSH 不读取或保存其 Token。请用自己的账号完成官方 CLI 登录。",
  claudeCliLogin: "打开官方 CLI 登录",
  claudeCliRefresh: "刷新登录状态",
  claudeCliLoginStarted: "已打开官方登录终端，请在终端完成登录，再刷新登录状态。",
  claudeCliLoginFallback: "无法打开登录，请在终端执行 claude auth login 后刷新。",
  claudeCliMissing: "未找到 Claude Code CLI，请先安装官方 CLI 并加入 PATH。",
  claudeCliFailed: "无法读取 Claude CLI 状态，请检查安装后刷新。",
  claudeCliCurrent: "官方 CLI 当前账号",
  claudeCliSignedOut: "官方 CLI 尚未登录。",
  claudeCliAuthMethod: "认证方式：{method}",
  claudeCliApiBilling: "当前 CLI 使用 API Key 或第三方渠道，而非 Claude 订阅；费用按该配置结算。",
  claudeCliQuotaUnavailable: "CLI 状态命令不提供订阅剩余额度百分比，可在官方 CLI 使用 /usage 查看；DSH 不提取 Token，也不会生成探测消息消耗额度。",
  claudeCliModels: "官方 CLI 模型别名",
  claudeCliModelsHint: "由 CLI 解析实际模型，这是参考目录，不保证套餐权限。开关只控制 DSH 选择器中的显示。",
  claudeCliLimits: "使用官方 CLI 当前账号，多账号切换仍在 CLI 完成。目前仅支持文本，历史以转录形式传入；temperature/maxTokens/stop 默认明确拒绝，需显式配置才忽略。",
  providerGemini: "Google Gemini API",
  providerGeminiDesc: "Google AI Studio / Gemini API 原生接入，即将推出。",
  providerOpenAi: "OpenAI API",
  providerOpenAiDesc: "OpenAI 官方 API Key 直连与自定义代理端点，即将推出。",
  providerOpenCode: "OpenCode",
  providerOpenCodeDesc: "OpenCode Go 订阅模型与多模型网关接入。",
  opencodeCatalogUnavailable: "宿主尚未加载 OpenCode 模型目录，请在提供商设置配置 API Key 后重新加载。目前未选择任何模型。",
  opencodeApiKey: "API Key 密钥",
  opencodeApiKeyPlaceholder: "请输入 OpenCode Go API 密钥（来自 opencode.ai）",
  opencodeBaseUrl: "网关地址",
  opencodeConfigured: "已配置",
  opencodeNotConfigured: "未配置",
  opencodeSave: "保存配置",
  opencodeResetDefault: "恢复默认",
  opencodeModels: "可用模型列表",
  opencodeUsage: "配额与额度监控",
  opencodeSaved: "配置已保存",
  roadmapNotice: "该提供商已列入后续接入计划，将在后续版本中支持直连与配置。",
  contextWindow: "上下文窗口",
  reload: "重新加载",
  loading: "正在加载模型…",
  empty: "没有可用的模型。",
  noEffort: "当前模型未提供推理等级。",
  noEffortShort: "无推理档位",
  defaultEffort: "提供方默认",
  unknownEffort: "未知：{effort}",
  selectModel: "选择 {model}",
  missing: "未在目录中找到 {provider} / {model}。",
  adjustEffort: "调整 {model} 的推理等级",
  selectFailed: "模型选择失败：{message}",
  loadFailed: "模型加载失败：{message}",
  providerFailed: "{provider}：{message}",
  contextUnsupported: "此运行时不支持选择上下文窗口。"
};

// src/client/account-rpc.ts
var endpointPattern = /^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/;
var accountRpcFallback = {
  async call(channel, endpoint, payload, signal) {
    if (channel !== "/api" || !endpointPattern.test(endpoint)) {
      throw new Error("Invalid account RPC target");
    }
    const rpcId = crypto.randomUUID();
    const response = await fetch(new URL(`${channel}/${endpoint}`, location.origin), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "client-request", rpcId, method: endpoint, payload }),
      ...signal === void 0 ? {} : { signal }
    });
    if (!response.ok) throw new Error(`Account RPC transport failed: HTTP ${response.status}`);
    const envelope = await response.json();
    if (!isRecord(envelope) || envelope.type !== "server-response" || envelope.rpcId !== rpcId) {
      throw new Error("Invalid account RPC response");
    }
    const result = envelope.result;
    if (!isRecord(result)) throw new Error("Invalid account RPC result");
    if (result.ok === true) return { ok: true, value: result.value };
    if (result.ok === false && isRecord(result.error) && typeof result.error.code === "string" && typeof result.error.message === "string" && isRecord(result.error.details)) {
      return { ok: false, error: {
        code: result.error.code,
        message: result.error.message,
        details: result.error.details
      } };
    }
    throw new Error("Invalid account RPC result");
  }
};
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// src/client/catalog-refresh.ts
function forceCatalogReload(resolver) {
  const catalog = resolver?.catalog;
  if (typeof catalog?.refresh === "function") catalog.refresh.call(catalog);
}

// src/client/usage/UsagePage.tsx
var import_react17 = require("react");

// src/client/usage/ProviderBalances.tsx
var import_jsx_runtime22 = require("react/jsx-runtime");
function ProviderBalances({ providers, t, locale, rpc, onReset }) {
  const number = (value) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  const status = {
    "signed-out": "quotaSignedOut",
    failed: "quotaFailed",
    unsupported: "quotaUnsupported",
    inactive: "quotaInactive",
    unavailable: "quotaUnavailable"
  };
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_jsx_runtime22.Fragment, { children: providers.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("section", { className: UsagePage_default.accountBalanceCard, "data-provider": provider.provider, "aria-label": `${provider.name} ${provider.label}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: UsagePage_default.accountHeading, children: [
      /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("h3", { children: provider.name }),
      provider.plan && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: UsagePage_default.accountBadge, children: provider.plan }),
      provider.active && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { className: UsagePage_default.accountBadge, children: t("activeAccount") })
    ] }),
    provider.accountId && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: UsagePage_default.accountLabel, children: provider.label }),
    Number.isFinite(provider.subscriptionUntil) && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { className: UsagePage_default.subscriptionLine, children: t("subscriptionUntil", { time: new Date(provider.subscriptionUntil).toLocaleString(locale) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("small", { children: t("checked", { time: new Date(provider.checkedAt).toLocaleString(locale) }) }),
    provider.status !== "ready" ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("p", { children: t(provider.provider === "anthropic-claude-cli" && provider.status === "unavailable" ? "quotaCliUnavailable" : status[provider.status]) }) : /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)(import_jsx_runtime22.Fragment, { children: [
      provider.windows.map((window2) => {
        const group = window2.group ? `${t(window2.group === "gemini" ? "quotaGemini" : "quotaNonGemini")} · ` : "";
        const name = `${group}${t({ "5h": "quota5h", weekly: "quotaWeekly", rolling: "quotaRolling", monthly: "quotaMonthly" }[window2.window])}`;
        return /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: UsagePage_default.quotaWindow, children: [
          /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: UsagePage_default.quotaHeading, children: [
            /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("span", { children: name }),
            /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("strong", { children: t(window2.kind === "remaining" ? "quotaRemaining" : "quotaReported", { percent: number(window2.percent) }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("progress", { max: 100, value: Math.min(100, window2.percent), "aria-label": `${provider.name} ${provider.label}: ${name}` }),
          window2.resetsAt !== null && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("small", { children: t("quotaResets", { time: new Date(window2.resetsAt).toLocaleString(locale, { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) }) }),
          window2.limited && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("small", { children: t("quotaLimited") })
        ] }, `${window2.group ?? ""}/${window2.window}`);
      }),
      (provider.credits !== null || provider.unlimitedCredits) && /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("p", { children: [
        t("quotaCredits"),
        ": ",
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("strong", { children: provider.unlimitedCredits ? t("quotaUnlimited") : provider.credits }),
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("small", { className: UsagePage_default.quotaNote, children: t("quotaCreditsHint") })
      ] }),
      provider.resetCredits !== null && (rpc && provider.provider === "openai-codex" && provider.accountId ? /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(CodexResetCredits, { rpc, accountId: provider.accountId, label: provider.label, availableCount: provider.resetCredits, t, locale, onReset }, provider.accountId) : /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("p", { children: [
        t("quotaResetCredits"),
        ": ",
        /* @__PURE__ */ (0, import_jsx_runtime22.jsx)("strong", { children: number(provider.resetCredits) })
      ] }))
    ] })
  ] }, `${provider.provider}/${provider.accountId ?? ""}`)) });
}

// src/client/usage/AccountCards.tsx
var import_react16 = require("react");
var import_jsx_runtime23 = require("react/jsx-runtime");
var CARD_LAYOUT_KEY = "dsh-provider-extension:usage-card-layout";
var defaults = () => ({ version: 1, order: [], hidden: [] });
function readCardLayout() {
  try {
    const raw = window.localStorage.getItem(CARD_LAYOUT_KEY);
    if (!raw || raw.length > 131072) return defaults();
    const value = JSON.parse(raw);
    const ids = (entry) => Array.isArray(entry) && entry.length <= 1e3 && entry.every((id) => typeof id === "string" && id.length > 0 && id.length <= 1024);
    if (value?.version === 1 && ids(value.order) && ids(value.hidden)) return { version: 1, order: [...new Set(value.order)], hidden: [...new Set(value.hidden)] };
  } catch {
  }
  return defaults();
}
function moveCard(order, source, target) {
  const from = order.indexOf(source), to = order.indexOf(target);
  if (from < 0 || to < 0 || from === to) return [...order];
  const next = order.filter((id) => id !== source);
  next.splice(to, 0, source);
  return next;
}
function AccountCards({ cards, t }) {
  const [layout, setLayout] = (0, import_react16.useState)(readCardLayout);
  const [storageError, setStorageError] = (0, import_react16.useState)(false);
  const [announcement, setAnnouncement] = (0, import_react16.useState)("");
  const [dragged, setDragged] = (0, import_react16.useState)(null);
  const [dropTarget, setDropTarget] = (0, import_react16.useState)(null);
  const source = (0, import_react16.useRef)(null);
  const summary = (0, import_react16.useRef)(null);
  const byId = new Map(cards.map((card) => [card.id, card]));
  const order = [...layout.order.filter((id) => byId.has(id)), ...cards.map((card) => card.id).filter((id) => !layout.order.includes(id))];
  const ordered = order.map((id) => byId.get(id));
  const visible = ordered.filter((card) => !layout.hidden.includes(card.id));
  const commit = (next) => {
    setLayout(next);
    try {
      window.localStorage.setItem(CARD_LAYOUT_KEY, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };
  const move = (id, target) => {
    if (id === target || !byId.has(id) || !byId.has(target)) return;
    const next = moveCard(order, id, target);
    commit({ ...layout, order: next });
    setAnnouncement(t("cardMoved", { name: byId.get(id)?.label ?? "", position: next.indexOf(id) + 1 }));
  };
  const visibility = (id, show) => commit({ ...layout, order, hidden: show ? layout.hidden.filter((key) => key !== id) : [.../* @__PURE__ */ new Set([...layout.hidden, id])] });
  const endDrag = () => {
    source.current = null;
    setDragged(null);
    setDropTarget(null);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(import_jsx_runtime23.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("details", { className: UsagePage_default.cardLayout, onKeyDown: (event) => {
      if (event.key === "Escape") {
        event.currentTarget.open = false;
        summary.current?.focus();
      }
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("summary", { ref: summary, children: [
        t("cardLayout"),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("span", { children: t("cardsVisible", { count: visible.length, total: cards.length }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: UsagePage_default.cardLayoutBody, children: [
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("p", { children: t("cardLayoutHint") }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: UsagePage_default.cardChoices, role: "group", "aria-label": t("cardLayout"), children: ordered.map((card, index) => /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: UsagePage_default.cardChoice, children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("label", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("input", { type: "checkbox", checked: !layout.hidden.includes(card.id), onChange: (event) => visibility(card.id, event.target.checked) }),
            card.label
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: UsagePage_default.cardChoiceMoves, children: [
            /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("button", { type: "button", disabled: index === 0, "aria-label": t("cardMoveUp", { name: card.label }), onClick: () => {
              move(card.id, order[index - 1]);
            }, children: "↑" }),
            /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("button", { type: "button", disabled: index === order.length - 1, "aria-label": t("cardMoveDown", { name: card.label }), onClick: () => {
              move(card.id, order[index + 1]);
            }, children: "↓" })
          ] })
        ] }, card.id)) }),
        /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("button", { type: "button", onClick: () => {
          commit(defaults());
          setAnnouncement(t("cardLayoutRestored"));
        }, children: t("cardLayoutReset") }),
        storageError && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("p", { role: "alert", children: t("cardLayoutSaveFailed") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("span", { className: UsagePage_default.layoutAnnouncement, role: "status", children: announcement }),
    visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("p", { className: UsagePage_default.noCards, children: t("cardsAllHidden") }) : /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { className: UsagePage_default.accountBalances, children: visible.map((card, index) => /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
      "div",
      {
        className: UsagePage_default.cardSlot,
        "data-card-id": card.id,
        "data-dragging": dragged === card.id,
        "data-drop-target": dropTarget === card.id,
        onDragOver: (event) => {
          if (source.current && source.current !== card.id) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            setDropTarget(card.id);
          }
        },
        onDrop: (event) => {
          if (source.current) {
            event.preventDefault();
            move(source.current, card.id);
          }
          endDrag();
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: UsagePage_default.cardTools, children: [
            /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
              "button",
              {
                type: "button",
                className: UsagePage_default.cardGrip,
                draggable: true,
                "aria-label": t("cardDrag", { name: card.label }),
                title: t("cardDragHint"),
                onDragStart: (event) => {
                  source.current = card.id;
                  setDragged(card.id);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", card.id);
                  event.dataTransfer.setDragImage(event.currentTarget.closest("[data-card-id]"), 24, 24);
                },
                onDragEnd: endDrag,
                onKeyDown: (event) => {
                  const offset = ["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : ["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : 0;
                  const target = visible[index + offset];
                  if (offset) {
                    event.preventDefault();
                    if (target) {
                      const handle = event.currentTarget;
                      move(card.id, target.id);
                      queueMicrotask(() => {
                        if (handle.isConnected) handle.focus();
                      });
                    }
                  }
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("svg", { width: "14", height: "16", viewBox: "0 0 14 16", fill: "currentColor", "aria-hidden": "true", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("circle", { cx: "4", cy: "3", r: "1.3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("circle", { cx: "10", cy: "3", r: "1.3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("circle", { cx: "4", cy: "8", r: "1.3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("circle", { cx: "10", cy: "8", r: "1.3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("circle", { cx: "4", cy: "13", r: "1.3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("circle", { cx: "10", cy: "13", r: "1.3" })
                ] })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("button", { type: "button", "aria-label": t("cardHide", { name: card.label }), title: t("cardHide", { name: card.label }), onClick: () => {
              visibility(card.id, false);
              summary.current?.focus();
            }, children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("path", { d: "m3 3 8 8M11 3l-8 8" }) }) })
          ] }),
          card.content
        ]
      },
      card.id
    )) })
  ] });
}

// src/client/usage/UsagePage.tsx
var import_jsx_runtime24 = require("react/jsx-runtime");
function formatTokenCount(value, locale = "zh-CN") {
  const unit = value >= 1e8 ? 1e8 : value >= 1e4 ? 1e4 : 1;
  const suffix = unit === 1e8 ? "亿" : unit === 1e4 ? "万" : "";
  return new Intl.NumberFormat(locale, { maximumFractionDigits: unit === 1 ? 1 : 2, useGrouping: unit === 1 }).format(value / unit) + suffix;
}
var deepseek = (provider) => /^deepseek(?:$|[-_/:.])/i.test(provider);
var ranges = [7, 30, 90, 365, 0];
var lastBalances = /* @__PURE__ */ new WeakMap();
async function call2(rpc, endpoint, payload, signal) {
  const result = await rpc.call("/api", endpoint, payload, signal);
  if (!result.ok) throw new Error(result.error.message);
  if (result.value === null || typeof result.value !== "object") throw new Error("Invalid usage response");
  return result.value;
}
function calendarDays(end, count) {
  const date = /* @__PURE__ */ new Date(`${end}T12:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(date);
    day.setUTCDate(day.getUTCDate() - count + 1 + i);
    return day.toISOString().slice(0, 10);
  });
}
function heatmapDayCount(width) {
  return Math.max(4, Math.min(52, Math.floor((width + 4) / 24))) * 7;
}
function dateInZone(time, timezone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(time);
  const value = (type) => parts.find((part) => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}
function UsagePage({ rpc, t, language }) {
  const locale = language() === "zh" ? "zh-CN" : "en-US";
  const number = (value) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  const tokenNumber = (value) => formatTokenCount(value, locale);
  const timezone = (0, import_react17.useMemo)(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);
  const [query, setQuery] = (0, import_react17.useState)({ days: 30, timezone, role: "all" });
  const [report, setReport] = (0, import_react17.useState)(null);
  const [options, setOptions] = (0, import_react17.useState)({ providers: [], models: [], workspaces: [] });
  const [error, setError] = (0, import_react17.useState)(false);
  const [pending, setPending] = (0, import_react17.useState)(false);
  const [revision, setRevision] = (0, import_react17.useState)(0);
  const [balanceRevision, setBalanceRevision] = (0, import_react17.useState)(0);
  const [balanceSnapshot, setBalanceSnapshot] = (0, import_react17.useState)(() => ({ rpc, value: lastBalances.get(rpc) }));
  const accountData = balanceSnapshot.rpc === rpc ? balanceSnapshot.value : lastBalances.get(rpc);
  const balance = accountData?.deepseek;
  const providerBalances = accountData?.providers ?? [];
  const [balancePending, setBalancePending] = (0, import_react17.useState)(false);
  const [balanceError, setBalanceError] = (0, import_react17.useState)(false);
  const [heatHover, setHeatHover] = (0, import_react17.useState)(null);
  const heatTooltipId = (0, import_react17.useId)();
  const heatCloseTimer = (0, import_react17.useRef)();
  const cancelHeatClose = () => {
    clearTimeout(heatCloseTimer.current);
    heatCloseTimer.current = void 0;
  };
  const closeHeat = () => {
    cancelHeatClose();
    setHeatHover(null);
  };
  const leaveHeat = () => {
    cancelHeatClose();
    heatCloseTimer.current = setTimeout(closeHeat, 100);
  };
  const showHeat = (date, cell) => {
    cancelHeatClose();
    const bounds = cell.getBoundingClientRect();
    const viewport = cell.closest(`.${UsagePage_default.page}`)?.getBoundingClientRect();
    const above = Math.min(window.innerHeight, viewport?.bottom || window.innerHeight) - bounds.bottom < 200 && bounds.top - Math.max(0, viewport?.top ?? 0) > 200;
    setHeatHover({ date, left: cell.offsetLeft + cell.offsetWidth / 2, top: cell.offsetTop + (above ? -8 : cell.offsetHeight + 8), above });
  };
  (0, import_react17.useEffect)(() => () => {
    clearTimeout(heatCloseTimer.current);
  }, []);
  const [rank, setRank] = (0, import_react17.useState)("providers");
  const [page, setPage] = (0, import_react17.useState)(0);
  const queryKey = JSON.stringify(query);
  const heatViewport = (0, import_react17.useRef)(null);
  const [heatCount, setHeatCount] = (0, import_react17.useState)(84);
  const hasReport = report !== null;
  (0, import_react17.useEffect)(() => {
    const element = heatViewport.current;
    if (!element) return;
    const resize = (width) => {
      if (width > 0) {
        closeHeat();
        setHeatCount(heatmapDayCount(width));
      }
    };
    resize(element.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) resize(entries[0].contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasReport]);
  (0, import_react17.useEffect)(() => {
    let disposed = false;
    let timer;
    let request;
    setReport(null);
    setError(false);
    setPage(0);
    closeHeat();
    const read = async () => {
      if (disposed || document.hidden) return;
      request?.abort();
      request = new AbortController();
      const current = request;
      setPending(true);
      let delay = 15e3;
      try {
        const value = await call2(rpc, "usage/report", query, current.signal);
        if (disposed || current.signal.aborted) return;
        if (!value.overview || !Array.isArray(value.daily) || !value.coverage || !value.options || !Array.isArray(value.sessions)) throw new Error("Invalid usage report");
        setReport(value);
        setOptions(value.options);
        setError(false);
        delay = value.coverage.loading ? 3e3 : 15e3;
      } catch {
        if (!disposed && !current.signal.aborted) setError(true);
      } finally {
        if (!disposed && !current.signal.aborted) {
          setPending(false);
          timer = setTimeout(() => {
            void read();
          }, delay);
        }
      }
    };
    const visibility = () => {
      clearTimeout(timer);
      request?.abort();
      if (document.hidden) setPending(false);
      else void read();
    };
    document.addEventListener("visibilitychange", visibility);
    void read();
    return () => {
      disposed = true;
      clearTimeout(timer);
      request?.abort();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [rpc, queryKey, revision]);
  (0, import_react17.useEffect)(() => {
    const request = new AbortController();
    let started = false;
    const read = async () => {
      if (started || document.hidden) return;
      started = true;
      setBalancePending(true);
      setBalanceError(false);
      try {
        const value = await call2(rpc, "usage/balances", {
          version: "dsh-provider-extension/0.22.3",
          locale: language() === "zh" ? "zh-CN" : "en-US",
          timezoneOffsetSeconds: -(/* @__PURE__ */ new Date()).getTimezoneOffset() * 60
        }, request.signal);
        if (!request.signal.aborted) {
          if (!value.deepseek || !Array.isArray(value.deepseek.wallets) || !Array.isArray(value.deepseek.bonusWallets) || !Array.isArray(value.providers)) throw new Error("Invalid balance response");
          lastBalances.set(rpc, value);
          setBalanceSnapshot({ rpc, value });
        }
      } catch {
        if (!request.signal.aborted) setBalanceError(true);
      } finally {
        if (!request.signal.aborted) setBalancePending(false);
      }
    };
    void read();
    document.addEventListener("visibilitychange", read);
    return () => {
      request.abort();
      document.removeEventListener("visibilitychange", read);
    };
  }, [rpc, balanceRevision]);
  const refresh = () => {
    setRevision((value) => value + 1);
    setBalanceRevision((value) => value + 1);
  };
  const filter = (key, value) => {
    setQuery((current) => {
      const next = { ...current };
      if (value) next[key] = value;
      else delete next[key];
      if (key === "provider") delete next.model;
      return next;
    });
  };
  const endDate = dateInZone(report?.generatedAt ?? Date.now(), timezone);
  const heatDays = calendarDays(endDate, heatCount);
  const days = calendarDays(endDate, query.days || 365);
  const daily = new Map(report?.daily.map((day) => [day.date, day]));
  const maximum = Math.max(1, ...heatDays.map((date) => daily.get(date)?.metrics.totalTokens ?? 0));
  const selected = heatHover ? daily.get(heatHover.date) : void 0;
  const metrics = report?.overview.period;
  const money = (metrics2) => metrics2?.costs.length ? metrics2.costs.map((cost) => `${cost.currency} ${new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(cost.amount)}`).join(" · ") : t("unknown");
  const average = (sum, count) => sum !== void 0 && count ? t("seconds", { value: number(sum / count / 1e3) }) : t("unknown");
  const rows = report?.[rank] ?? [];
  const pages = Math.max(1, Math.ceil(rows.length / 20));
  const safePage = Math.min(page, pages - 1);
  const wallet = (values) => values?.length ? values.map((value) => `${value.currency} ${Number.isFinite(Number(value.balance)) ? new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value.balance)) : value.balance}`).join(" · ") : t("unknown");
  const modelOptions = options.models.filter((model) => !query.provider || model.provider === query.provider);
  const balanceStatus = balanceError ? "balanceFailed" : balance?.status === "signed-out" ? "signedOut" : balance?.status === "failed" ? "balanceFailed" : "balanceUnavailable";
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.page, "aria-label": t("title"), onScroll: closeHeat, children: [
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("header", { className: UsagePage_default.header, children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h1", { children: t("title") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("intro") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", onClick: refresh, children: pending ? t("updating") : t("refresh") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.filters, children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("label", { children: [
        t("range"),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("select", { value: query.days, onChange: (event) => setQuery((current) => ({ ...current, days: Number(event.target.value) })), children: ranges.map((value) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value, children: t(value === 0 ? "all" : `days${value}`) }, value)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("label", { children: [
        t("provider"),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("select", { value: query.provider ?? "", onChange: (event) => filter("provider", event.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value: "", children: t("all") }),
          options.providers.map((value) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { children: value }, value))
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("label", { children: [
        t("model"),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("select", { value: query.model ?? "", onChange: (event) => filter("model", event.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value: "", children: t("all") }),
          [...new Set(modelOptions.map((value) => value.model))].map((value) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { children: value }, value))
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("label", { children: [
        t("workspace"),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("select", { value: query.workspace ?? "", onChange: (event) => filter("workspace", event.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value: "", children: t("all") }),
          options.workspaces.map((value) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value: value.path, children: value.title || value.path }, value.path))
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("label", { children: [
        t("role"),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("select", { value: query.role, onChange: (event) => setQuery((current) => ({ ...current, role: event.target.value })), children: ["all", "main", "subagent"].map((value) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value, children: t(value) }, value)) })
      ] })
    ] }),
    error && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.error, role: "alert", children: [
      t("loadFailed"),
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", onClick: () => setRevision((value) => value + 1), children: t("retry") })
    ] }),
    !report && !error && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t("loading") }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.cards, children: [
      ["today", "month", "allTime"].map((key, index) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.card, children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: t(["today", "month", "lifetime"][index]) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: report ? tokenNumber(report.overview[key].totalTokens) : t("unknown") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("tokens") })
      ] }, key)),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.card, title: t("stepsHint"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: t("steps") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: metrics ? number(metrics.requests) : t("unknown") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("stepsHint") })
      ] })
    ] }),
    report && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.warning, role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("reportedOnly", { missing: number(report.overview.allTime.missingUsage), partial: number(report.overview.allTime.partialUsage) }) }),
      report.coverage.loading && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("indexing", { done: number(report.coverage.processedSessions), total: number(report.coverage.totalSessions) }) }),
      report.coverage.failedSessions > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("failedArchives", { count: number(report.coverage.failedSessions) }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("accountBalances"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.sectionHeading, children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("accountBalances") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", disabled: balancePending, onClick: () => setBalanceRevision((value) => value + 1), children: t(balancePending ? "updating" : "refresh") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("accountBalancesHint") }),
      balancePending && accountData && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t("accountBalancesUpdating") }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(AccountCards, { t, cards: [
        { id: "deepseek", label: t("balance"), content: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.accountBalanceCard, "data-provider": "deepseek", "aria-label": t("balance"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.accountHeading, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h3", { children: t("balance") }) }),
          balance?.checkedAt ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("checked", { time: new Date(balance.checkedAt).toLocaleString(locale) }) }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.balance, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: t("recharge") }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: balance?.status === "ready" ? wallet(balance.wallets) : t("unknown") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: t("bonus") }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: balance?.status === "ready" ? wallet(balance.bonusWallets) : t("unknown") })
            ] })
          ] }),
          balancePending && !accountData ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t("balanceLoading") }) : balance?.status !== "ready" || balanceError ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t(balanceStatus) }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("balanceHint") })
        ] }) },
        ...providerBalances.map((provider) => ({
          id: `${provider.provider}/${provider.accountId ?? ""}`,
          label: provider.accountId ? `${provider.name} · ${provider.label}` : provider.name,
          content: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(ProviderBalances, { providers: [provider], t, locale, rpc, onReset: () => {
            setBalanceRevision((value) => value + 1);
            window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
          } })
        }))
      ] }),
      balanceError && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t("accountBalancesFailed") })
    ] }),
    report && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(import_jsx_runtime24.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("activity"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("activity") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.heatScroll, ref: heatViewport, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.heatCalendar, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.heatmap, style: { gridTemplateColumns: `repeat(${heatCount / 7}, 20px)` }, children: heatDays.map((date) => {
            const day = daily.get(date);
            const tokens = day?.metrics.totalTokens ?? 0;
            const level = tokens === 0 ? 0 : Math.max(1, Math.ceil(tokens / maximum * 4));
            const label = t("dayTitle", { date, tokens: tokenNumber(tokens), steps: number(day?.metrics.requests ?? 0) });
            return /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
              "button",
              {
                type: "button",
                className: UsagePage_default.heatCell,
                "data-level": level,
                "data-active": heatHover?.date === date,
                "aria-label": label,
                "aria-describedby": heatHover?.date === date ? heatTooltipId : void 0,
                onMouseEnter: (event) => showHeat(date, event.currentTarget),
                onMouseLeave: leaveHeat,
                onFocus: (event) => showHeat(date, event.currentTarget),
                onBlur: closeHeat,
                onKeyDown: (event) => {
                  if (event.key === "Escape") closeHeat();
                }
              },
              date
            );
          }) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.heatDates, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: heatDays[0] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: heatDays.at(-1) })
          ] }),
          heatHover && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(
            "div",
            {
              id: heatTooltipId,
              role: "tooltip",
              className: `${UsagePage_default.trendTooltip} ${UsagePage_default.heatTooltip}`,
              "data-above": heatHover.above,
              style: { left: `clamp(8px, ${heatHover.left - 110}px, max(8px, calc(100% - 228px)))`, top: heatHover.top },
              onMouseEnter: cancelHeatClose,
              onMouseLeave: leaveHeat,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: heatHover.date }),
                selected ? /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("dl", { children: [
                  [
                    ["tokens", selected.metrics.totalTokens],
                    ["steps", selected.metrics.requests],
                    ["input", selected.metrics.inputTokens],
                    ["output", selected.metrics.outputTokens]
                  ].map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dt", { children: t(key) }),
                    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dd", { title: number(value), children: key === "steps" ? number(value) : tokenNumber(value) })
                  ] }, key)),
                  /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dt", { children: t("cost") }),
                    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dd", { children: money(selected.metrics) })
                  ] })
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("dayUnknown") })
              ]
            }
          )
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.inlineMetrics, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { children: [
            t("activeDays"),
            ": ",
            number(report.overview.activeDays)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { children: [
            t("streak"),
            ": ",
            number(report.overview.streak)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { children: [
            t("longestStreak"),
            ": ",
            number(report.overview.longestStreak)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("trend"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("trend") }),
        query.days === 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("yearOnly") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Trend, { days, daily, t, number, tokenNumber }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.inlineMetrics, children: ["input", "output", "cacheRead", "cacheWrite", "reasoning"].map((key, i) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("span", { children: [
          t(key),
          ": ",
          tokenNumber([metrics.inputTokens, metrics.outputTokens, metrics.cacheReadTokens, metrics.cacheWriteTokens, metrics.reasoningTokens][i])
        ] }, key)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("performance"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("performance") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.metricGrid, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("average"), value: average(metrics?.elapsedMs, metrics?.timedRequests) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("ttft"), value: average(metrics?.ttftMs, metrics?.ttftRequests) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("speed"), value: metrics?.decodeMs && metrics.decodeTokens ? t("tokPerSecond", { value: number(metrics.decodeTokens / metrics.decodeMs * 1e3) }) : t("unknown") }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("failureRate"), value: metrics?.requests ? `${number(metrics.failed / metrics.requests * 100)}%` : t("unknown") }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("failures"), value: number(metrics.failed) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("retries"), value: number(metrics.retries) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(Metric, { label: t("cancelled"), value: number(metrics.cancelled) })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("estimates"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("estimates") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { className: UsagePage_default.cost, children: money(metrics) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("costHint") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("unpriced", { count: number(metrics.unpricedRequests) }) }),
        metrics.costs.map((cost) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("small", { children: [
          cost.currency,
          ": ",
          t("pricedSteps", { count: number(cost.requests) }),
          " "
        ] }, cost.currency))
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("ranks"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("ranks") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.tabs, children: ["providers", "models", "workspaces", "sessions"].map((value) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", "aria-pressed": rank === value, onClick: () => {
          setRank(value);
          setPage(0);
        }, children: t(value) }, value)) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.tableScroll, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("table", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("caption", { className: UsagePage_default.srOnly, children: t(rank) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("name") }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("tokens") }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", title: t("stepsHint"), children: t("steps") }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("cost") })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tbody", { children: [
            rows.slice(safePage * 20, safePage * 20 + 20).map((row) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("th", { scope: "row", title: row.id, children: [
                row.label || row.id,
                row.provider && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { className: UsagePage_default.rowDetail, children: row.provider })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { title: number(row.metrics.totalTokens), children: tokenNumber(row.metrics.totalTokens) }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { children: number(row.metrics.requests) }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { children: money(row.metrics) })
            ] }, row.id)),
            !rows.length && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { colSpan: 4, children: t("noRows") }) })
          ] })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.pagination, children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", disabled: safePage === 0, onClick: () => setPage(safePage - 1), children: t("previous") }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: t("page", { page: safePage + 1, pages }) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "button", disabled: safePage + 1 >= pages, onClick: () => setPage(safePage + 1), children: t("next") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("section", { className: UsagePage_default.panel, "aria-label": t("coverage"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("h2", { children: t("coverage") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t(report.coverage.loading ? "indexing" : "indexed", { done: number(report.coverage.processedSessions), total: number(report.coverage.totalSessions) }) }),
        report.coverage.loading && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("progress", { max: Math.max(1, report.coverage.totalSessions), value: report.coverage.processedSessions, "aria-label": t("coverage") }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("missing", { count: number(metrics.missingUsage) }) }),
        metrics.partialUsage > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("partial", { count: number(metrics.partialUsage) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("inherited", { count: number(report.coverage.inheritedEventsExcluded) }) }),
        report.coverage.from !== null && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("historyFrom", { date: new Date(report.coverage.from).toLocaleDateString(locale) }) }),
        report.coverage.failedSessions > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { className: UsagePage_default.warning, children: t("failedArchives", { count: number(report.coverage.failedSessions) }) }),
        report.coverage.errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("details", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("summary", { children: t("readErrors") }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.tableScroll, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("table", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("archive") }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("reason") })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("tbody", { children: report.coverage.errors.slice(0, 20).map((row) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { children: row.sessionId }),
              /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { children: row.reason })
            ] }, row.sessionId)) })
          ] }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("updated", { time: new Date(report.generatedAt).toLocaleString(locale) }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(PriceEditor, { report, rpc, t, onSaved: () => setRevision((value) => value + 1) })
    ] })
  ] });
}
function Metric({ label, value }) {
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("span", { children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: value })
  ] });
}
function Trend({ days, daily, t, number, tokenNumber }) {
  const id = (0, import_react17.useId)();
  const [active, setActive] = (0, import_react17.useState)(null);
  const max = Math.max(1, ...days.map((date2) => daily.get(date2)?.metrics.totalTokens ?? 0));
  const x = (i) => 40 + i * 720 / Math.max(1, days.length - 1);
  const y = (date2) => 190 - (daily.get(date2)?.metrics.totalTokens ?? 0) / max * 160;
  const points = days.map((date2, i) => `${x(i)},${y(date2)}`).join(" ");
  const index = active === null ? null : Math.min(active, days.length - 1);
  const date = index === null ? void 0 : days[index];
  const selected = date ? daily.get(date)?.metrics : void 0;
  const anchor = index === null ? 0 : x(index);
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { className: UsagePage_default.trendWrap, children: [
    /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(
      "svg",
      {
        className: UsagePage_default.trend,
        viewBox: "0 0 800 230",
        role: "img",
        tabIndex: 0,
        "aria-labelledby": `${id}-title ${id}-desc`,
        "aria-describedby": date ? `${id}-tooltip` : void 0,
        onMouseMove: (event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          const px = (event.clientX - bounds.left) * 800 / bounds.width;
          const py = (event.clientY - bounds.top) * 230 / bounds.height;
          if (px < 40 || px > 760 || py < 30 || py > 190) {
            setActive(null);
            return;
          }
          setActive(Math.max(0, Math.min(days.length - 1, Math.round((px - 40) / 720 * (days.length - 1)))));
        },
        onMouseLeave: () => setActive(null),
        onFocus: () => setActive(0),
        onBlur: () => setActive(null),
        onKeyDown: (event) => {
          if (event.key === "Escape") setActive(null);
          else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const next = event.key === "Home" ? 0 : event.key === "End" ? days.length - 1 : (index ?? 0) + (event.key === "ArrowRight" ? 1 : -1);
            setActive(Math.max(0, Math.min(days.length - 1, next)));
          }
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("title", { id: `${id}-title`, children: t("trend") }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("desc", { id: `${id}-desc`, children: [
            t("trendDescription", { from: days[0], to: days.at(-1) }),
            " ",
            t("trendHoverHint")
          ] }),
          [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("line", { className: UsagePage_default.gridLine, x1: "40", x2: "760", y1: 30 + i * 40, y2: 30 + i * 40 }, i)),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("polyline", { className: UsagePage_default.line, points, fill: "none" }),
          days.map((date2, i) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("circle", { cx: x(i), cy: y(date2), r: days.length <= 30 ? 3 : 1.5 }, date2)),
          date && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("g", { className: UsagePage_default.trendGuide, "aria-hidden": "true", children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("line", { className: UsagePage_default.crosshair, x1: anchor, x2: anchor, y1: "30", y2: "210", vectorEffect: "non-scaling-stroke" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("circle", { className: UsagePage_default.activePoint, cx: anchor, cy: y(date), r: "4.5", vectorEffect: "non-scaling-stroke" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("rect", { className: UsagePage_default.axisDate, x: anchor - 42, y: "207", width: "84", height: "19", rx: "4" }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("text", { x: anchor, y: "220", textAnchor: "middle", children: date })
          ] }),
          !date && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(import_jsx_runtime24.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("text", { x: "40", y: "220", children: days[0] }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("text", { x: "760", y: "220", textAnchor: "end", children: days.at(-1) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("text", { x: "40", y: "20", children: tokenNumber(max) })
        ]
      }
    ),
    date && /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { id: `${id}-tooltip`, role: "tooltip", className: UsagePage_default.trendTooltip, style: { left: `clamp(8px, calc(${anchor / 8}% ${anchor > 400 ? "- 232px" : "+ 12px"}), calc(100% - 228px))` }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("strong", { children: date }),
      selected && selected.requests > 0 ? /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)(import_jsx_runtime24.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dl", { children: [
          ["tokens", selected.totalTokens],
          ["steps", selected.requests],
          ["input", selected.inputTokens],
          ["output", selected.outputTokens],
          ["cacheRead", selected.cacheReadTokens],
          ["cacheWrite", selected.cacheWriteTokens],
          ["reasoning", selected.reasoningTokens]
        ].map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dt", { children: t(key) }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("dd", { title: number(value), children: key === "steps" ? number(value) : tokenNumber(value) })
        ] }, key)) }),
        selected.missingUsage > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("missing", { count: number(selected.missingUsage) }) }),
        selected.partialUsage > 0 && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("partial", { count: number(selected.partialUsage) }) })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { children: t("dayUnknown") })
    ] })
  ] });
}
function priceDrafts(report) {
  const models = new Map(report.options.models.filter((row) => deepseek(row.provider)).map((row) => [JSON.stringify([row.provider, row.model]), row]));
  report.prices.filter((row) => deepseek(row.provider)).forEach((row) => models.set(JSON.stringify([row.provider, row.model]), row));
  return [...models.values()].map((row) => {
    const price = report.prices.find((price2) => price2.provider === row.provider && price2.model === row.model);
    return { provider: row.provider, model: row.model, currency: price?.currency ?? "CNY", input: price ? String(price.input) : "", output: price ? String(price.output) : "", cacheRead: price?.cacheRead == null ? "" : String(price.cacheRead), cacheWrite: price?.cacheWrite == null ? "" : String(price.cacheWrite) };
  });
}
function parsePrices(drafts, existing) {
  const prices = existing.filter((price) => !deepseek(price.provider));
  const parse = (value) => {
    if (!value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0) throw new Error("Invalid rate");
    return Number(value);
  };
  for (const row of drafts) {
    if (!deepseek(row.provider)) continue;
    if (!row.input.trim() && !row.output.trim()) continue;
    prices.push({ provider: row.provider, model: row.model, currency: row.currency, input: parse(row.input), output: parse(row.output), cacheRead: row.cacheRead.trim() ? parse(row.cacheRead) : null, cacheWrite: row.cacheWrite.trim() ? parse(row.cacheWrite) : null });
  }
  return prices;
}
function PriceEditor({ report, rpc, t, onSaved }) {
  const [drafts, setDrafts] = (0, import_react17.useState)(() => priceDrafts(report));
  const [dirty, setDirty] = (0, import_react17.useState)(false);
  const [status, setStatus] = (0, import_react17.useState)("idle");
  const [request, setRequest] = (0, import_react17.useState)(null);
  const signature = JSON.stringify([report.options.models, report.prices]);
  (0, import_react17.useEffect)(() => {
    if (!dirty) setDrafts(priceDrafts(report));
  }, [signature, dirty]);
  (0, import_react17.useEffect)(() => () => {
    request?.abort();
  }, [request]);
  const save = async () => {
    if (!report.priceStorage || status === "saving") return;
    let prices;
    try {
      prices = parsePrices(drafts, report.prices);
    } catch {
      setStatus("invalid");
      return;
    }
    const controller = new AbortController();
    setRequest(controller);
    setStatus("saving");
    try {
      await call2(rpc, "usage/prices", { prices }, controller.signal);
      if (!controller.signal.aborted) {
        setDirty(false);
        setStatus("saved");
        onSaved();
      }
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("details", { className: UsagePage_default.panel, children: [
    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("summary", { children: t("prices") }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("pricesHint") }),
    /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("removeHint") }),
    !report.priceStorage && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { className: UsagePage_default.warning, children: t("priceStorage") }),
    !drafts.length ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: t("noPriceModels") }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("form", { onSubmit: (event) => {
      event.preventDefault();
      void save();
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: UsagePage_default.tableScroll, children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("table", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tr", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("model") }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t("currency") }),
          ["input", "output", "cacheRead", "cacheWrite"].map((key) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("th", { scope: "col", children: t(key) }, key))
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("tbody", { children: drafts.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("tr", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("th", { scope: "row", children: [
            row.model,
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("small", { className: UsagePage_default.rowDetail, children: row.provider })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime24.jsxs)("select", { "aria-label": t("priceInput", { provider: row.provider, model: row.model, field: t("currency") }), value: row.currency, disabled: !report.priceStorage || status === "saving", onChange: (event) => {
            setDirty(true);
            setStatus("idle");
            setDrafts((current) => current.map((row2, index) => index === i ? { ...row2, currency: event.target.value } : row2));
          }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value: "CNY", children: t("cny") }),
            /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("option", { value: "USD", children: t("usd") })
          ] }) }),
          ["input", "output", "cacheRead", "cacheWrite"].map((key) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("input", { type: "number", min: "0", step: "any", value: row[key], disabled: !report.priceStorage || status === "saving", "aria-label": t("priceInput", { provider: row.provider, model: row.model, field: t(key) }), onChange: (event) => {
            const value = event.target.value;
            setDirty(true);
            setStatus("idle");
            setDrafts((current) => current.map((row2, index) => index === i ? { ...row2, [key]: value } : row2));
          } }) }, key))
        ] }, JSON.stringify([row.provider, row.model]))) })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("button", { type: "submit", disabled: !report.priceStorage || status === "saving" || !dirty, children: t(status === "saving" ? "saving" : "save") }),
      status === "saved" && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "status", children: t("saved") }),
      (status === "invalid" || status === "failed") && /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { role: "alert", className: UsagePage_default.error, children: t(status === "invalid" ? "priceInvalid" : "priceFailed") })
    ] })
  ] });
}

// src/client/usage/locales.ts
var NS = "providerUsage";
var en2 = {
  title: "Usage statistics",
  intro: "All workspaces, conversations and subagents in this DSH profile.",
  refresh: "Refresh",
  retry: "Retry",
  loading: "Loading usage…",
  loadFailed: "Could not read usage. Retry to reconnect.",
  updating: "Updating…",
  today: "Today",
  month: "This month",
  lifetime: "All time",
  steps: "Model steps",
  stepsHint: "Counts model execution steps. Retries are listed separately; this is not a count of HTTP requests.",
  tokens: "Tokens",
  input: "Input",
  output: "Output",
  cacheRead: "Cache read",
  cacheWrite: "Cache write",
  reasoning: "Reasoning",
  reportedOnly: "Only reported tokens are totaled; {missing} steps are missing usage and {partial} contain partial usage.",
  unknown: "—",
  empty: "No recorded usage in this selection.",
  all: "All",
  days7: "7 days",
  days30: "30 days",
  days90: "90 days",
  days365: "365 days",
  range: "Time range",
  provider: "Channel",
  model: "Model",
  workspace: "Workspace",
  role: "Agent",
  main: "Main agents",
  subagent: "Subagents",
  accountBalances: "Account balances and quotas",
  accountBalancesHint: "Read from each registered channel’s provider; account-wide, independent of log filters. Subscription quotas and credits are not cash balances.",
  accountBalancesFailed: "Could not refresh account data. Previously checked values may be stale; retry.",
  accountBalancesUpdating: "Refreshing in the background; showing the last checked values until new results arrive.",
  cardLayout: "Choose visible cards",
  cardsVisible: "{count} / {total} shown",
  cardLayoutHint: "Choose cards to show. Drag a card’s grip to reorder, or use the arrows here. Layout is saved in this browser; account data is not stored.",
  cardLayoutReset: "Restore default layout",
  cardLayoutRestored: "Default layout restored.",
  cardLayoutSaveFailed: "Browser storage is unavailable. Layout changes work now but will not survive a reload.",
  cardsAllHidden: "All cards are hidden. Open “Choose visible cards” to show them again.",
  cardMoveUp: "Move {name} earlier",
  cardMoveDown: "Move {name} later",
  cardHide: "Hide {name}",
  cardDrag: "Reorder {name}",
  cardDragHint: "Drag to reorder; when focused, use arrow keys.",
  cardMoved: "{name} moved to position {position}.",
  activeAccount: "Current",
  quotaSignedOut: "No account is signed in.",
  quotaFailed: "Could not read this provider’s quota. Refresh to retry.",
  quotaUnsupported: "This channel has no supported balance/quota API.",
  quotaInactive: "This provider exposes live quota only for its current account; switch in channel settings to inspect this account.",
  quotaCliUnavailable: "The official CLI does not expose remaining quota percentages. Use /usage there; no token extraction or quota-probe model calls are performed.",
  quotaUnavailable: "The provider did not return recognized quota or credit data.",
  quota5h: "5h",
  quotaWeekly: "Weekly",
  quotaRolling: "Rolling",
  quotaMonthly: "Monthly",
  quotaGemini: "Gemini",
  quotaNonGemini: "Non-Gemini",
  quotaRemaining: "{percent}% remaining",
  quotaReported: "{percent}% reported",
  quotaResets: "Resets {time}",
  quotaLimited: "Provider reports rate limiting.",
  quotaCredits: "Credits",
  quotaUnlimited: "Unlimited",
  quotaResetCredits: "Available quota resets",
  resetShow: "View / use quota resets ({count})",
  resetForAccount: "Quota resets for {name}",
  resetSectionTitle: "Quota reset credits",
  resetExpand: "View credits",
  resetCollapse: "Collapse",
  resetEarliest: "Expires first",
  resetFullQuota: "Weekly + 5h quota",
  resetSelection: "Selected credit · {name}",
  resetExpiredCredit: "Expired",
  resetCreditName: "Reset credit {index}",
  resetExpires: "Expires {time}",
  resetExpiryUnknown: "Expiry not reported",
  resetUse: "Select",
  resetConfirmTitle: "Confirm quota reset",
  resetPending: "Reading / submitting…",
  resetWarning: "This may consume one reset credit for this account. It cannot be undone; only quota windows eligible at the provider will be reset.",
  resetAcknowledge: "I understand this may consume one reset credit.",
  resetWait: "Confirm in {seconds}s",
  resetConfirm: "Confirm use",
  resetCancel: "Back to credits",
  resetFailed: "Could not read or prepare reset details. Refresh and retry.",
  resetUncertain: "The result is uncertain. Do not start another reset; retry this same confirmation to check the same request.",
  resetConfirmationExpired: "Confirmation expired. Cancel and read the latest details before trying again.",
  resetSuccess: "Quota reset completed. Refreshing account data.",
  resetNothing: "No quota window needed a reset.",
  resetNoCredit: "No usable reset credit is available.",
  resetAlreadyUsed: "This reset credit was already used.",
  subscriptionUntil: "Subscription active until {time}",
  quotaCreditsHint: "Provider credits; no currency was reported, so they are not converted into money.",
  balance: "DeepSeek balance",
  recharge: "Recharge balance",
  bonus: "Bonus balance",
  balanceLoading: "Reading balance…",
  signedOut: "Sign in to DeepSeek in DSH account settings to read your balance.",
  balanceUnavailable: "Account balance is unavailable.",
  balanceFailed: "Could not read the account balance. Refresh to retry.",
  balanceHint: "Account-wide balance, including use outside this DSH profile. Not a usage bill.",
  checked: "Checked {time}",
  updated: "Updated {time}",
  activity: "Token activity",
  activityHint: "Last {days} calendar days, fitted to available width; current workspace, channel, model and agent filters apply.",
  less: "Less",
  more: "More",
  dayTitle: "{date}: {tokens} tokens · {steps} steps",
  selectedDay: "Selected day: {date}",
  closeDay: "Clear date",
  trendHoverHint: "Hover to snap to the nearest day. When focused, use Left/Right, Home/End to inspect dates; Escape hides details.",
  trend: "Daily token trend",
  trendDescription: "Recorded daily tokens, from {from} to {to}; no smoothed or inferred values.",
  yearOnly: "The chart shows the latest 365 days; totals and rankings include all recorded history.",
  dayUnknown: "No usage is recorded for this date.",
  activeDays: "Active days",
  streak: "Current streak",
  longestStreak: "Longest streak",
  performance: "Performance",
  average: "Average model time",
  ttft: "First-token latency",
  speed: "Decode speed",
  seconds: "{value} s",
  tokPerSecond: "{value} tok/s",
  failureRate: "Final step failure rate",
  failures: "Failed steps",
  retries: "Retries",
  cancelled: "Cancelled steps",
  estimates: "Estimated cost",
  costHint: "Uses current configured rates, not historical rates or actual account charges. Currencies remain separate.",
  unpriced: "{count} steps have no complete price.",
  pricedSteps: "{count} priced steps",
  ranks: "Usage rankings",
  providers: "Channels",
  models: "Models",
  workspaces: "Workspaces",
  sessions: "Conversations",
  name: "Name",
  cost: "Estimated cost",
  noRows: "No matching records.",
  previous: "Previous",
  next: "Next",
  page: "Page {page} / {pages}",
  coverage: "Data coverage",
  indexing: "History is being indexed in the background: {done} / {total} conversations.",
  indexed: "Indexed {done} / {total} conversations.",
  failedArchives: "{count} conversation archives could not be read; totals may be incomplete.",
  missing: "{count} steps did not report token usage; missing usage is not zero.",
  partial: "{count} steps contain partial usage.",
  inherited: "{count} inherited events excluded to avoid counting fork history twice.",
  historyFrom: "Available history starts {date}.",
  readErrors: "Unread archives",
  archive: "Conversation ID",
  reason: "Reason",
  prices: "DeepSeek rates",
  pricesHint: "Prices per million tokens, configured separately for each channel and model. Blank cache prices mean unknown, not free.",
  priceStorage: "Price storage is unavailable; saving is disabled.",
  noPriceModels: "No DeepSeek models have been recorded yet.",
  currency: "Currency",
  cny: "CNY",
  usd: "USD",
  save: "Save rates",
  saving: "Saving…",
  saved: "Rates saved.",
  priceInvalid: "Enter non-negative finite prices for input and output, or clear both to remove that rate. Cache prices can be blank.",
  priceFailed: "Could not save rates. Your edits are still here; retry.",
  removeHint: "Clear both input and output to remove a rate.",
  priceInput: "{model} / {provider}: {field} per million tokens"
};
var zh2 = {
  title: "使用统计",
  intro: "当前 DSH 配置内的全部工作区、对话及子代理。",
  refresh: "刷新",
  retry: "重试",
  loading: "正在读取统计…",
  loadFailed: "无法读取统计，请重试连接。",
  updating: "更新中…",
  today: "今天",
  month: "本月",
  lifetime: "累计",
  steps: "模型步骤",
  stepsHint: "按模型执行步骤计数，重试另列；不是网络请求次数。",
  tokens: "Token",
  input: "输入",
  output: "输出",
  cacheRead: "缓存读取",
  cacheWrite: "缓存写入",
  reasoning: "推理",
  reportedOnly: "仅合计已上报 Token；另有 {missing} 个步骤未上报、{partial} 个步骤用量不完整。",
  unknown: "—",
  empty: "当前筛选下没有已记录的用量。",
  all: "全部",
  days7: "近 7 天",
  days30: "近 30 天",
  days90: "近 90 天",
  days365: "近 365 天",
  range: "时间范围",
  provider: "渠道",
  model: "模型",
  workspace: "工作区",
  role: "代理",
  main: "主代理",
  subagent: "子代理",
  accountBalances: "账号余额与额度",
  accountBalancesHint: "直接读取各已注册渠道的提供商数据，属于账号总额度，不受日志筛选影响；订阅额度和 Credits 不等于现金余额。",
  accountBalancesFailed: "账号数据刷新失败，之前查询的数值可能已过期，请重试。",
  accountBalancesUpdating: "正在后台更新，暂时显示上次查询结果。",
  cardLayout: "选择显示卡片",
  cardsVisible: "显示 {count} / {total} 张",
  cardLayoutHint: "勾选要显示的卡片。拖动卡片把手可排序，也可使用这里的上下箭头。布局保存在本浏览器，不存储账号数据。",
  cardLayoutReset: "恢复默认布局",
  cardLayoutRestored: "已恢复默认布局。",
  cardLayoutSaveFailed: "浏览器存储不可用，当前布局可用，但整页重载后不会保留。",
  cardsAllHidden: "所有卡片均已隐藏，可展开“选择显示卡片”重新勾选。",
  cardMoveUp: "将 {name} 前移",
  cardMoveDown: "将 {name} 后移",
  cardHide: "隐藏 {name}",
  cardDrag: "调整 {name} 顺序",
  cardDragHint: "拖动可排序；聚焦后也可使用方向键。",
  cardMoved: "已将 {name} 移到第 {position} 位。",
  activeAccount: "当前",
  quotaSignedOut: "尚未登录账号。",
  quotaFailed: "此渠道额度读取失败，可刷新重试。",
  quotaUnsupported: "此渠道尚无可用的余额／额度读取接口。",
  quotaInactive: "此提供商仅支持当前账号的实时额度；可在渠道设置切换账号后查询。",
  quotaCliUnavailable: "官方 CLI 不提供剩余额度百分比，请在 CLI 使用 /usage 查看；不提取 Token，也不生成探测消息消耗额度。",
  quotaUnavailable: "提供商未返回可识别的额度或 Credits 数据。",
  quota5h: "5 小时",
  quotaWeekly: "每周",
  quotaRolling: "滚动窗口",
  quotaMonthly: "每月",
  quotaGemini: "Gemini",
  quotaNonGemini: "非 Gemini",
  quotaRemaining: "剩余 {percent}%",
  quotaReported: "上报 {percent}%",
  quotaResets: "重置于 {time}",
  quotaLimited: "提供商报告限流。",
  quotaCredits: "Credits",
  quotaUnlimited: "不限量",
  quotaResetCredits: "可用额度重置次数",
  resetShow: "查看／使用重置券（{count}）",
  resetForAccount: "{name} 的额度重置券",
  resetSectionTitle: "额度重置券",
  resetExpand: "查看详情",
  resetCollapse: "收起",
  resetEarliest: "最早到期",
  resetFullQuota: "每周＋5 小时额度",
  resetSelection: "已选重置券 · {name}",
  resetExpiredCredit: "已到期",
  resetCreditName: "重置券 {index}",
  resetExpires: "到期于 {time}",
  resetExpiryUnknown: "未提供到期时间",
  resetUse: "选择此券",
  resetConfirmTitle: "确认额度重置",
  resetPending: "正在读取／提交…",
  resetWarning: "此操作可能消耗该账号的 1 张重置券，无法撤销；具体重置哪些额度窗口，以提供商返回结果为准。",
  resetAcknowledge: "我已知悉此操作可能消耗 1 张重置券。",
  resetWait: "{seconds} 秒后可确认",
  resetConfirm: "确认重置",
  resetCancel: "返回券列表",
  resetFailed: "重置详情读取或准备失败，请刷新后重试。",
  resetUncertain: "操作结果尚未确认。请勿发起另一次重置；可重试当前确认，沿用同一请求核实结果。",
  resetConfirmationExpired: "确认已过期，请取消并重新读取最新详情。",
  resetSuccess: "额度重置完成，正在刷新账号数据。",
  resetNothing: "当前没有需要重置的额度窗口。",
  resetNoCredit: "暂无可用重置券。",
  resetAlreadyUsed: "这张重置券已使用。",
  subscriptionUntil: "订阅有效至 {time}",
  quotaCreditsHint: "提供商 Credits 未上报币种，不换算为金额。",
  balance: "DeepSeek 余额",
  recharge: "充值余额",
  bonus: "赠金余额",
  balanceLoading: "正在读取余额…",
  signedOut: "请先在 DSH 账号设置中登录 DeepSeek，再读取余额。",
  balanceUnavailable: "账号余额暂不可用。",
  balanceFailed: "余额读取失败，可点击刷新重试。",
  balanceHint: "账号总余额，包含本配置以外的使用；不是消费账单。",
  checked: "查询于 {time}",
  updated: "更新于 {time}",
  activity: "Token 活动",
  activityHint: "按可用宽度展示最近 {days} 个自然日，跟随当前工作区、渠道、模型和代理筛选。",
  less: "少",
  more: "多",
  dayTitle: "{date}：{tokens} Token · {steps} 个步骤",
  selectedDay: "所选日期：{date}",
  closeDay: "取消日期",
  trendHoverHint: "鼠标悬停吸附最近日期。聚焦后可用左右箭头、Home/End 查看日期，Esc 收起详情。",
  trend: "每日 Token 趋势",
  trendDescription: "{from} 至 {to} 的每日已记录 Token；不做平滑或推算。",
  yearOnly: "图表展示最近 365 天；累计和排行包含全部已记录历史。",
  dayUnknown: "该日期没有已记录的用量。",
  activeDays: "活跃天数",
  streak: "当前连续天数",
  longestStreak: "最长连续天数",
  performance: "性能",
  average: "平均模型耗时",
  ttft: "首字延迟",
  speed: "生成速度",
  seconds: "{value} 秒",
  tokPerSecond: "{value} tok/s",
  failureRate: "步骤最终失败率",
  failures: "失败步骤",
  retries: "重试次数",
  cancelled: "取消步骤",
  estimates: "预估费用",
  costHint: "采用当前配置费率，不是历史费率或账号实际扣费；币种分别展示。",
  unpriced: "{count} 个步骤缺少完整价格。",
  pricedSteps: "{count} 个已计价步骤",
  ranks: "用量排行",
  providers: "渠道",
  models: "模型",
  workspaces: "工作区",
  sessions: "对话",
  name: "名称",
  cost: "预估费用",
  noRows: "没有匹配的记录。",
  previous: "上一页",
  next: "下一页",
  page: "第 {page} / {pages} 页",
  coverage: "数据完整度",
  indexing: "后台正在补齐历史：{done} / {total} 个对话。",
  indexed: "已处理 {done} / {total} 个对话。",
  failedArchives: "{count} 个对话读档失败，统计可能不完整。",
  missing: "{count} 个步骤未报告 Token 用量；缺失不等于零。",
  partial: "{count} 个步骤包含部分用量。",
  inherited: "已排除 {count} 条继承事件，避免分叉历史重复计数。",
  historyFrom: "可用历史起于 {date}。",
  readErrors: "读档失败明细",
  archive: "对话 ID",
  reason: "原因",
  prices: "DeepSeek 费率",
  pricesHint: "按每百万 Token 填价，各渠道和模型分别设置；缓存价格留空表示未知，不表示免费。",
  priceStorage: "价格存储不可用，无法保存。",
  noPriceModels: "尚无已记录的 DeepSeek 模型。",
  currency: "币种",
  cny: "人民币 CNY",
  usd: "美元 USD",
  save: "保存费率",
  saving: "保存中…",
  saved: "费率已保存。",
  priceInvalid: "输入和输出价格须为非负有限数值，或同时留空删除该费率；缓存价格可留空。",
  priceFailed: "费率保存失败，编辑内容已保留，可重试。",
  removeHint: "输入和输出同时留空可删除该费率。",
  priceInput: "{model} / {provider}：每百万 Token 的{field}价格"
};

// src/client/usage/index.tsx
var import_jsx_runtime25 = require("react/jsx-runtime");
function UsageIcon({ size, active }) {
  return /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", style: { color: active ? "var(--dsw-alias-brand-primary)" : "var(--dsw-alias-label-secondary)" }, children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("path", { d: "M4 19V5M4 19h16M8 15v-4m5 4V7m5 8v-6", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round" }) });
}
function applyUsagePage(ctx, rpc) {
  ctx.effect(() => ctx.locale.register(NS, { en: en2, zh: zh2 }), "dsh-provider-extension: usage dictionaries");
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: "provider-usage",
    locale: NS,
    inject: () => ({ rpc, language: () => ctx.locale.getSnapshot().active })
  }, UsagePage));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: "provider-usage",
    order: 10,
    label: () => ctx.locale.bind(NS)("title")
  }, UsageIcon));
}

// src/client/index.ts
var NS2 = "providerExtension";
var inject = ["slots", "locale", "modelDirectories", "sessions", "remote", "remote.session", "conversation", "uiConversation"];
var DIRECTORY_LOAD_TIMEOUT_MS = 2e4;
function withTimeout(promise, label) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`${label} timed out after ${Math.round(DIRECTORY_LOAD_TIMEOUT_MS / 1e3)}s; reload to retry`)),
      DIRECTORY_LOAD_TIMEOUT_MS
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (cause) => {
        clearTimeout(timer);
        reject(cause instanceof Error ? cause : new Error(String(cause)));
      }
    );
  });
}
async function loadDirectoryBounded(directory) {
  try {
    return await withTimeout(directory.load(), "Model directory load");
  } catch (cause) {
    if (!(cause instanceof Error) || !cause.message.includes("timed out") || directory.catalog === void 0) throw cause;
    directory.catalog.invalidate();
    return withTimeout(directory.load(), "Model directory load");
  }
}
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS2, { zh, en }), "dsh-provider-extension: dictionaries");
  let connectionRpc;
  ctx.inject(["connection"], (scope) => {
    connectionRpc = scope.get("connection").rpc;
    return () => {
      connectionRpc = void 0;
    };
  });
  const rpc = {
    call: (...args) => {
      const activeRpc = connectionRpc ?? accountRpcFallback;
      return activeRpc.call(...args);
    }
  };
  applyUsagePage(ctx, rpc);
  const claude = new ClaudeController(rpc);
  const loadClaude = async () => {
    await claude.load();
  };
  const loginClaude = async () => {
    await claude.login();
  };
  const loadClaudeModels = async () => await claude.models();
  const codexAccounts = new CodexAccountsController(rpc);
  const antigravity = new AntigravityController(rpc);
  const opencode = new OpencodeController();
  opencode.setRpc(rpc);
  ctx.effect(() => () => {
    claude.dispose();
  }, "dsh-provider-extension: Claude CLI controller");
  ctx.effect(() => () => {
    codexAccounts.dispose();
  }, "dsh-provider-extension: Codex account controller");
  ctx.effect(() => () => {
    antigravity.dispose();
  }, "dsh-provider-extension: Antigravity controller");
  ctx.effect(() => () => {
    opencode.dispose();
  }, "dsh-provider-extension: OpenCode controller");
  ctx.effect(() => ctx.on("connection/reset", () => {
    codexAccounts.invalidate();
    antigravity.invalidate();
  }), "dsh-provider-extension: account resets");
  ctx.effect(() => {
    void codexAccounts.load().catch(() => {
    });
    void antigravity.load().catch(() => {
    });
    void claude.load().catch(() => {
    });
    return () => {
    };
  }, "dsh-provider-extension: startup self-check");
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = "dsh-provider-extension";
    tag.textContent = `${cssText}
${cssText2}
${cssText3}
${cssText4}`;
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, "dsh-provider-extension: styles");
  const readCodexQuota = async (id) => {
    await codexAccounts.readQuota(id);
    window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
  };
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "provider-extension",
    order: 16,
    label: () => ctx.locale.bind(NS2)("settingsNav"),
    locale: NS2,
    inject: () => ({
      hooks: { accounts: codexAccounts.store, antigravity: antigravity.store, claude: claude.store },
      loadClaude,
      loginClaude,
      loadClaudeModels,
      loadAccounts: async () => {
        await codexAccounts.load();
      },
      loadCodexModels: async (accountId) => await codexAccounts.readAccountModels(accountId),
      readQuota: readCodexQuota,
      loginCodex: async () => {
        await codexAccounts.login();
      },
      selectCodexAccount: async (id) => {
        await codexAccounts.select(id);
      },
      renameCodexAccount: async (id, label) => {
        await codexAccounts.renameAccount(id, label);
      },
      removeCodexAccount: async (id) => {
        await codexAccounts.removeAccount(id);
      },
      codexReset: { rpc, t: ctx.locale.bind("providerUsage"), locale: ctx.locale.getSnapshot().active === "zh" ? "zh-CN" : "en-US" },
      codexVerbosity: { rpc, subscribe: (listener) => ctx.remote.$on("settings/document-updated", () => listener()) },
      codexImageFeatures: { rpc, subscribe: (listener) => ctx.remote.$on("settings/document-updated", () => listener()) },
      codexSubtasks: { rpc, subscribe: (listener) => ctx.remote.$on("settings/document-updated", () => listener()) },
      codexCompaction: { rpc, subscribe: (listener) => ctx.remote.$on("settings/document-updated", () => listener()) },
      codexConnection: { rpc, subscribe: (listener) => ctx.remote.$on("settings/document-updated", () => listener()) },
      codexSpeed: { rpc, subscribe: (listener) => {
        const disposers = [ctx.remote.$on("settings/document-updated", () => listener()), ctx.remote.$on("llm/adapters-updated", () => listener())];
        return () => {
          disposers.forEach((dispose) => dispose());
        };
      } },
      codexContext: { rpc, subscribe: (listener) => {
        const disposers = [ctx.remote.$on("settings/document-updated", () => listener()), ctx.remote.$on("llm/adapters-updated", () => listener())];
        return () => {
          disposers.forEach((dispose) => dispose());
        };
      } },
      onCodexReset: async (id) => {
        await codexAccounts.readQuotaForAccount(id);
        window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
      },
      loadAntigravity: async () => {
        await antigravity.load();
      },
      refreshAntigravityModels: async () => {
        await antigravity.refreshModels();
        forceCatalogReload(ctx.modelDirectories);
      },
      loginAntigravity: async () => {
        await antigravity.login();
      },
      logoutAntigravity: async () => {
        await antigravity.logout();
      },
      selectAntigravityAccount: async (id) => {
        await antigravity.selectAccount(id);
      },
      updateAntigravityAccount: async (id, patch) => {
        await antigravity.updateAccount(id, patch);
      },
      renameAntigravityAccount: async (id, label) => {
        await antigravity.renameAccount(id, label);
      },
      removeAntigravityAccount: async (id) => {
        await antigravity.removeAccount(id);
      },
      readAntigravityQuota: async (id) => {
        await antigravity.readQuota(id);
      },
      useOpencode: (selector) => selector(opencode.store.getSnapshot()),
      saveOpencodeConfig: (apiKey, baseURL) => {
        opencode.saveConfig(apiKey, baseURL);
      },
      readOpencodeUsage: async () => {
        await opencode.readUsage();
      },
      refreshOpencodeModels: async () => {
        await opencode.refreshModels();
      }
    })
  }, ProviderSettings));
  ctx.slots.inject("conversation.input.model", () => ctx.slots.register({
    name: "conversation.input.model",
    priority: -20,
    locale: NS2,
    inject: (sessionId) => {
      const directory = ctx.modelDirectories.directoryFor(sessionId);
      return {
        available: ctx.sessions.subagentAddress?.(sessionId) === void 0,
        hooks: { directory: directory.store, accounts: codexAccounts.store, antigravity: antigravity.store, claude: claude.store },
        loadDirectory: async (force = false) => {
          if (force) {
            if (isCodexProvider(directory.store.getSnapshot().current?.provider)) await codexAccounts.refreshModels();
            forceCatalogReload(ctx.modelDirectories);
          }
          await loadDirectoryBounded(directory);
        },
        loadAccounts: async () => {
          await codexAccounts.load();
        },
        loadAntigravity: async () => {
          await antigravity.load();
        },
        selectAccount: async (id) => {
          await codexAccounts.select(id);
          window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
          await codexAccounts.refreshModels();
          forceCatalogReload(ctx.modelDirectories);
          await loadDirectoryBounded(directory);
        },
        selectAntigravityAccount: async (id) => {
          await antigravity.selectAccount(id);
          forceCatalogReload(ctx.modelDirectories);
          await loadDirectoryBounded(directory);
        },
        readQuota: async (id) => {
          await codexAccounts.readQuota(id);
          window.dispatchEvent(new Event("dsh-codex-subscription:refresh-quick-quota"));
        },
        readAntigravityQuota: async (id) => {
          await antigravity.readQuota(id);
        },
        useOpencode: (selector) => selector(opencode.store.getSnapshot()),
        readOpencodeUsage: async () => {
          await opencode.readUsage();
        },
        select: async (selection) => {
          assertSelectionSucceeded(await directory.select(selection));
        }
      };
    }
  }, ProviderPanel));
  const imageViewInject = (sessionId) => {
    const id = sessionId;
    const directory = ctx.modelDirectories.directoryFor(id);
    return {
      rpc,
      sessionId: id,
      conversation: imageConversation(ctx.get("conversation"), id),
      isCodexRoute: () => isCodexProvider(directory.store.getSnapshot().current?.provider)
    };
  };
  ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
    name: "conversation.input.left",
    id: "provider-extension-sketch",
    order: 30,
    locale: NS2,
    inject: imageViewInject
  }, CodexSketchDock));
  ctx.effect(() => ctx.uiConversation.events.register(codexImageConversationNode), "provider extension: Codex image chat results");
  ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
    name: "conversation.chat.node",
    key: "codex-image-output",
    locale: NS2,
    inject: imageViewInject
  }, CodexImageOutputChatNode));
  ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({
    name: "tool.call.toolview",
    key: "codex_image_generate",
    locale: NS2,
    inject: imageViewInject
  }, CodexOriginalImageToolView));
}
;return module.exports;}});
//# sourceMappingURL=client.js.map

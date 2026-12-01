import type { CodexVerbosityProps } from './CodexVerbositySettings.tsx';
import type { ProviderPanelKey } from './locales.ts';
export interface CodexSelectView {
    value: string;
    savedValue?: string;
    writable: boolean;
    note?: ProviderPanelKey;
    choices?: readonly string[];
}
interface Props extends CodexVerbosityProps {
    choices: readonly string[];
    initialChoices?: readonly string[];
    labels: readonly ProviderPanelKey[];
    title: ProviderPanelKey;
    hint: ProviderPanelKey;
    savedLabel: ProviderPanelKey;
    load: (rpc: CodexVerbosityProps['rpc'], value?: string, signal?: AbortSignal) => Promise<CodexSelectView>;
}
export declare function CodexSelectSetting({ rpc, subscribe, t, choices, initialChoices, labels, title, hint, savedLabel, load }: Props): import("react").JSX.Element;
export {};

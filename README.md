# Provider Extension for DeepSeek Harness

Switch Codex accounts from the composer, see how much quota is left, and work with generated images without leaving DSH Desktop. `dsh-provider-extension` is an unofficial community plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).

[Install](#install) · [User guide](docs/guide.md) · [Changelog](CHANGELOG.md) · [简体中文](README.zh-CN.md)

| Switch providers and accounts | Pick a model and reasoning level |
| :---: | :---: |
| <img src="docs/ui/02-provider-picker.png" width="360" alt="DSH provider picker with the Antigravity and Codex account lists collapsed"> | <img src="docs/ui/01-model-picker.png" width="360" alt="Codex model picker with per-model reasoning controls"> |

*These previews are based on DSH Desktop screenshots. Account names, email addresses, balances, quotas, dates, and usage are sample data. The UI may differ by DSH or plugin version.*

## What you can do

### Switch provider, account, or model from the composer

Pick a provider first, then choose a model and its supported reasoning level. Codex users can switch among saved accounts and check the active account’s quota. The picker uses DSH’s own model directory, so `/model` still works.

### See where your usage goes

Open **Usage Statistics** in the sidebar to compare requests and tokens across workspaces, sessions, models, and subagents in the current profile. See activity trends, latency and failures, or check reported account quotas without switching the active account. DeepSeek costs are estimates based on the rates you set; missing provider data is shown as unknown, not zero.

![Usage Statistics filters, Token totals, and model steps](docs/ui/03-usage-overview.png)

![Provider balance and quota cards with sample data](docs/ui/04-account-quota.png)

<details>
<summary>See the Token activity heatmap and daily trend</summary>

![Token activity heatmap and daily trend with sample data](docs/ui/05-token-activity.png)

</details>

### Generate, annotate, and edit images with Codex

Generated images appear below the answer. Open the original, download the PNG, or open the viewer to mark exactly what you want changed. You can also draw a reference in the sketch board. **Continue editing** prepares a draft for review before you send it. Image generation and editing have separate switches; output quality is configurable and image requests may use subscription quota.

![Illustrative Codex image viewer with a numbered note and a Continue editing button](docs/ui/image-workflow.svg)

*The image workflow above is an illustration.*

<details>
<summary>See provider settings and Codex account management</summary>

<img src="docs/ui/06-provider-settings.png" width="760" alt="DSH provider settings with two sample Codex accounts">

</details>

## Provider integrations

| Provider | What’s included |
| --- | --- |
| **OpenAI Codex** | ChatGPT subscription sign-in, saved accounts, reported quotas, response detail, context length, eligible speed tiers, and image tools. [Codex settings and experiments](docs/guide.md#codex-response-detail) |
| **OpenCode Go** | API key settings, gateway models, and reported usage windows. |
| **Anthropic Claude** | Text streaming and model aliases via the unmodified official Claude Code CLI. [Requirements and limitations](docs/guide.md#claude-subscription-via-the-official-cli) |
| **Antigravity** | Google sign-in, account models, and reported quotas. Review [Google’s Antigravity terms](https://antigravity.google/terms) before using this unofficial integration; access may be restricted or suspended. |

Codex features depend on what the active account and model support. The bundle includes its provider adapters; don’t enable a second adapter for the same route. OpenAI’s API and Google Gemini are not separate integrations shipped by this bundle.

## Install

You need DSH Desktop with an initialized `desktop` profile, Git, and Node.js 20 or newer. Start DSH once to initialize the profile if this is a fresh install.

```powershell
git clone https://github.com/forestbiankiii/dsh-provider-extension.git
cd dsh-provider-extension
node scripts/profile.mjs install
```

Then **quit DSH Desktop completely and restart it**. Look for the provider picker at the bottom of a conversation and **Usage Statistics** in the sidebar. The repository ships prebuilt files, so you don’t need `npm install` for the standard install.

The installer backs up the profile files it edits, migrates the old `dsh-model-panel` package automatically, and leaves the DSH application untouched. For a different data directory or profile:

```powershell
node scripts/profile.mjs install --dsh-home D:\path\to\.dsh --profile desktop
```

### Update or remove

Run these from the cloned repository. Restart DSH Desktop after either operation.

```powershell
git pull --ff-only
node scripts/profile.mjs install
```

To uninstall instead:

```powershell
node scripts/profile.mjs uninstall
```

DSH’s plugin interfaces can change between previews. If the plugin fails to load after a DSH upgrade, update the plugin first and include your DSH version when [reporting the issue](https://github.com/forestbiankiii/dsh-provider-extension/issues).

## Project and support

- [User guide](docs/guide.md): provider settings, quotas, image editing, and experimental Codex features.
- [Security and privacy](SECURITY.md): usage reports expose statistics and session metadata, not message bodies or credentials. No telemetry is added.
- [Contributing](CONTRIBUTING.md) and [upstream credits](THIRD-PARTY-NOTICES.md). For development, run `npm ci` followed by `npm run check`.

[MIT license](LICENSE). This community project is not affiliated with or endorsed by DeepSeek.

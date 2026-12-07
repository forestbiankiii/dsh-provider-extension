# DeepSeek Harness 提供商拓展

在输入框切换 Codex 账号，打开侧栏查看各渠道的用量，生成的图片可以直接标注再编辑。`dsh-provider-extension` 是面向 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 桌面版的非官方社区插件。

[安装](#安装) · [使用指南](docs/guide.zh-CN.md) · [更新记录](CHANGELOG.md) · [English](README.md)

| 切换提供商和账号 | 选择模型和推理档位 |
| :---: | :---: |
| <img src="docs/ui/02-provider-picker.png" width="360" alt="DSH 提供商选择器，Antigravity 和 Codex 的账号列表已折叠"> | <img src="docs/ui/01-model-picker.png" width="360" alt="Codex 模型列表及各模型的推理档位"> |

*预览以 DSH Desktop 截图为底稿，图中的账号、邮箱、余额、额度、日期和用量均为演示数据。界面可能随 DSH 或插件版本变化。*

## 装好之后可以做什么

### 在输入框切账号、模型和推理档位

先选提供商，再选模型和它支持的推理档位。Codex 可以在已保存的账号之间切换，顺手查看活动账号剩余额度。插件沿用 DSH 的模型目录，`/model` 仍然可用。

### 看看用量花在哪儿了

打开侧栏「使用统计」，可以按工作区、会话、模型和子代理查看请求数和 Token，也能看活动趋势、延迟和失败记录。查其他已保存账号的额度时不用切换当前账号。DeepSeek 费用按自己设置的费率估算；提供商没上报的数据会显示为未知，不会被算成零。

![使用统计的筛选项、Token 总量和模型步骤](docs/ui/03-usage-overview.png)

![各提供商的余额和额度卡片，使用演示数据](docs/ui/04-account-quota.png)

<details>
<summary>查看 Token 活动热力图和每日趋势</summary>

![Token 活动热力图和每日趋势，使用演示数据](docs/ui/05-token-activity.png)

</details>

### 在对话里生成图片，指出哪里要改

Codex 生成的图片直接显示在回答下方。你可以查看原图、下载 PNG，也可以打开大图，用编号标出想改的位置，或在画板上画一张参考草图。「继续编辑」只把参考图和说明放进输入框，检查后再由你发送。生图和编辑可分别开关，输出画质也能单独设置；实际请求可能消耗订阅额度。

![Codex 图片编辑界面示意：编号标出树的位置，右侧填写修改说明](docs/ui/image-workflow.svg)

*上图为图片编辑功能示意。*

<details>
<summary>查看提供商设置与 Codex 多账号管理</summary>

<img src="docs/ui/06-provider-settings.png" width="760" alt="DSH 提供商设置，展开后显示两个 Codex 演示账号">

</details>

## 已接入的提供商

| 提供商 | 可以使用的功能 |
| --- | --- |
| **OpenAI Codex** | ChatGPT 订阅登录、多账号切换、额度查询、回答详略、上下文长度、受支持的速度档位和图片工具。[Codex 设置与实验功能](docs/guide.zh-CN.md#codex-回答详略) |
| **OpenCode Go** | 配置 API Key、浏览网关模型、查看上报的用量窗口。 |
| **Anthropic Claude** | 通过未修改的官方 Claude Code CLI 接入文本流式响应和模型别名。[安装要求及限制](docs/guide.zh-CN.md#claude-订阅通过官方-cli-接入) |
| **Antigravity** | Google 登录、账号模型和上报额度。使用这个非官方接入前请查看 [Google Antigravity 条款](https://antigravity.google/terms)，访问权限可能受限或被暂停。 |

Codex 功能取决于当前账号和模型支持的能力。本插件已经包含上表的适配器，请勿重复启用占用同一路由的插件。OpenAI API 和 Google Gemini 并未作为独立渠道接入。

## 安装

需要 DSH Desktop、Git 和 Node.js 20 或更高版本。初次安装 DSH Desktop，请先启动一次，让它创建 `desktop` 配置。

```powershell
git clone https://github.com/forestbiankiii/dsh-provider-extension.git
cd dsh-provider-extension
node scripts/profile.mjs install
```

**完全退出并重新启动 DSH Desktop**。打开一个会话即可在输入框找到提供商选择器，侧栏会新增「使用统计」。仓库已经包含构建产物，按上述步骤安装无需运行 `npm install`。

安装器会备份它修改的配置文件，自动迁移旧版 `dsh-model-panel`，不会改动 DSH 应用本身。使用不同的数据目录或配置时：

```powershell
node scripts/profile.mjs install --dsh-home D:\path\to\.dsh --profile desktop
```

### 更新或卸载

在已克隆的仓库目录执行对应命令，操作后重启 DSH Desktop。

```powershell
git pull --ff-only
node scripts/profile.mjs install
```

如果要卸载，执行：

```powershell
node scripts/profile.mjs uninstall
```

DSH 预览版的插件接口可能变动。如果升级 DSH 后插件加载失败，先更新插件；[反馈问题](https://github.com/forestbiankiii/dsh-provider-extension/issues)时请附上 DSH 版本和报错，别贴账号凭据。

## 文档与反馈

- [使用指南](docs/guide.zh-CN.md)：账号和额度、图片编辑、各项 Codex 设置及实验功能。
- [安全与隐私](SECURITY.md)：统计报告只包含计量数据和会话元数据，不包含消息正文或凭据。插件不新增遥测。
- [贡献指南](CONTRIBUTING.md)及[上游项目与许可](THIRD-PARTY-NOTICES.md)。本地开发可运行 `npm ci`，再执行 `npm run check`。

[MIT 许可证](LICENSE)。本项目由社区维护，不隶属于 DeepSeek，也未获得 DeepSeek 官方背书。

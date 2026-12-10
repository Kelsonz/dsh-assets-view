# Conversation assets

DSH 会话视图插件：在会话顶部「对话 / 轨迹」旁增加一个 **产物 / Assets** 页签，汇总当前对话保存或交付的文件。最新的在最上面，每个文件只显示最新产物。每张卡片提供 **分享**（仅 macOS，原生分享面板含隔空投送）、**拷贝文件**（仅 macOS）、**在 Finder / 文件管理器中显示**、**预览** 和 **复制路径**。

A DSH conversation-view plugin: adds an **Assets** tab beside Chat and Trajectory. It lists the files this conversation saved or explicitly delivered, newest first, one card per current file. Each card offers platform-gated native Share (macOS, including AirDrop), Copy file (macOS), Show in Finder / file manager, Preview, and Copy path.

## 截图 / Screenshot

> 截图使用虚构演示数据，不包含真实账号、用量或会话内容。

<img src="assets/screenshot-demo.png" alt="Conversation Assets 演示" width="860">

## 界面 / What you get

- **当前对话的产物清单**：按最后一次保存时间倒序排列，最新的产物在最上面。
- **每个文件一张卡片**：只显示该文件的最新保存或交付，不展示版本历史。
- **类型与后缀筛选**：按文本、代码、文档、图片、压缩包、表格、演示文稿、音频、视频、数据等大类筛选；选中大类后，再按当前实际出现的后缀（如 `.md`、`.js`、`.zip`、`.png`）筛选。没有扩展名的文件归入「无后缀」。
- **筛选反馈**：显示当前筛选结果数量，并可一键清除筛选。
- **分享**：打开 macOS 原生分享面板（`NSSharingServicePicker`），可选择隔空投送、邮件、信息、备忘录、快捷指令等系统分享服务。
- **拷贝文件**：把文件本身写入系统剪贴板（macOS 上写入 `public.file-url`），可以直接在 Finder 中粘贴复制。
- **在 Finder / 文件管理器中显示**：macOS 在 Finder 中定位并选中当前文件；Windows 在 Explorer 中定位；Linux 图形会话打开文件所在目录。
- **预览**：在右侧边栏的当前会话文件预览中打开文件。
- **复制路径**：复制文件的完整路径；Clipboard API 不可用时使用兼容回退。
- **文件信息**：通过 DSH 文件资源读取当前文件大小；读取失败时明确提示。
- **加载更早对话**：会话历史尚未全部加载时，继续加载更早的回合，产物列表随之更新。
- **空状态**：说明怎样让 Agent 产生第一个产物。
- **跟随界面语言**：中文、English、日本語、Español、Français、Deutsch、Русский、Português (Brasil)。

## 语言 / Languages

界面文案和插件详情跟随 DSH 的界面语言。当前支持 DSH 内置的 8 种语言：

中文 · English · 日本語 · Español · Français · Deutsch · Русский · Português (Brasil)

插件详情页的标题与说明在 `locale/<lang>.json`；会话视图内文案在 `client.js` 的对应字典。缺失语言时回退到 English。

## 原生操作 / Native actions

浏览器本身不能把任意文件放进系统剪贴板，因此插件的 Host 半边提供一个很小的同源路由：

- `POST /dsh-assets/action`，body 为 `{ sessionId, path, action: "share" | "copy" | "reveal" }`；
- 请求先经过 DSH `connection` 的浏览器认证与 Host/Origin 信任栅栏；路由随后只接受 `POST`、`application/json` 和 16 KiB 以内的请求；
- 路径必须存在、是普通文件，并且位于该 Session 的工作目录内，或出现在该 Session 的保存/交付事件记录中；
- `GET /dsh-assets/capabilities` 返回 Host 平台与可用动作，Client 据此隐藏不在当前平台提供的能力；
- `share` 在 macOS 上通过 `osascript`/JXA 弹出原生 `NSSharingServicePicker`（含隔空投送）；`copy` 在 macOS 上写入文件引用；`reveal` 在 macOS 上用 `open -R`，Windows/Linux 使用各自的文件管理器；
- 通过 `execFile` 传参数，不经过 shell。

分享和拷贝文件目前**仅 macOS 支持**；文件管理器定位在 macOS / Windows / 有图形会话的 Linux 上有对应实现。

## 跨平台 / Cross-platform

| Host 平台 | 分享 | 拷贝文件 | 文件管理器定位 | 复制路径 |
| --- | --- | --- | --- | --- |
| macOS | 原生分享面板（含隔空投送） | 可用 | Finder | 可用 |
| Windows | 隐藏 | 隐藏 | Explorer 定位 | 可用 |
| Linux 图形会话 | 隐藏 | 隐藏 | 打开所在目录 | 可用 |
| Linux 无图形会话 | 隐藏 | 隐藏 | 隐藏 | 可用 |

- Client 通过 `GET /dsh-assets/capabilities` 获取 Host 所在平台和动作可用性；不支持的按钮直接隐藏，而不是点击后报错。
- 原生操作在 **运行 DSH Host 的机器**上执行，不是在浏览器所在机器上执行。Desktop 场景下二者是同一台机器。
- Windows / Linux 只做了代码路径审查，尚未实机验证；macOS Desktop 0.2.2-rc.5 是当前验证环境。
- 文件列表、类型/后缀筛选、预览在所有平台共用。

## 数据来源 / Data source

Client 直接读取当前会话的事件窗口，不额外复制文件内容，也不读取其他会话：

- 每次成功的 `write`、`edit`、`str_replace_editor` 结果取最新一次作为该文件的当前产物；
- `present` 交付会标记该文件为「已交付」并显示交付说明；如果文件没有保存记录（例如由 Bash 创建后直接交付），则直接使用交付事件；
- 同一路径只保留最新状态；不显示版本时间线，也不保存历史文件字节。

## 安装 / Install

本地目录安装：

1. DSH → 设置 → **插件** → **添加插件**（本地目录），选择本目录（含 `package.json`）。
2. 启用 **对话产物 Assets**。
3. 刷新页面（macOS ⌘R，其他平台 F5）。
4. 打开任意会话，点击顶部的 **产物 / Assets** 页签。

或者由 DSH 的 `plugin_manager` 安装本地 bundle：

```
install_bundle target=<本目录绝对路径>
```

## 已知限制 / Limits

- 只统计已加载的会话事件。使用页签底部的「加载更早的对话」可以补上更早的事件。
- 只显示每个文件的最新产物；旧保存和旧交付不再单独展示。预览、分享、拷贝和文件管理器定位都针对文件当前内容。
- 通过 Bash 等工具直接创建、且从未 `present`、也未被 `write` / `edit` 记录的文件，不会出现在这里。让 Agent 用 `present` 交付，或让文件经过文件写入工具。
- 已生成但之后被删除的文件仍保留其最新记录，文件大小可能显示为「大小未知」；原生操作会提示文件不存在或不可访问。
- 若事件窗口从某个工具调用之后开始，缺少对应 `tool/call` 的保存结果无法解析路径，不会出现在列表里。
- 文件预览依赖右侧边栏；去掉该面板的自定义组合中，预览按钮会禁用。
- 「分享」和「拷贝文件」依赖 macOS 原生能力；其他平台会自动隐藏这些按钮。
- 原生分享面板由 `NSSharingServicePicker` 提供，具体可用服务（含隔空投送）取决于 Host Mac 的系统设置与已安装扩展。
- Windows/Linux 的文件管理器定位尚未实机验证；Linux 无图形会话时定位按钮隐藏。
- 通过局域网/远端打开 DSH 时，原生按钮仍作用于 Host 机器；如果不需要这种行为，请在本机 Desktop 使用。

## 文件 / Files

```
index.js          Host 原生操作路由、平台能力与路径校验
client.js         产物页签、事件聚合、筛选、分享/拷贝/定位/预览按钮
cordis.patch.yml  插入一个 Host 插件行
locale/*.json     插件页标题与说明
icon.svg          插件图标
README.md         使用与跨平台说明
LICENSE           MIT
CHANGELOG.md      版本记录
SECURITY.md       安全与原生操作说明
scripts/check.mjs 发布前静态检查与路由边界测试
```

## 开发与检查 / Development

```sh
npm run check
```

包含 `node --check index.js`、`node --check client.js`，以及 `scripts/check.mjs` 的 manifest、locale、能力路由和动作边界检查。

## 卸载 / Uninstall

设置 → 插件 → 停用或移除 **对话产物 Assets**。插件不写入会话之外的文件，也不改变 DSH 登录状态。

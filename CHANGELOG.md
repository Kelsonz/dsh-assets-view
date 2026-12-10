# Changelog

## 0.4.0 — 2026-12-10

### 语言

- 跟随 DSH 的 8 种内置界面语言：中文、English、日本語、Español、Français、Deutsch、Русский、Português (Brasil)。
- 会话视图内的按钮、筛选、空状态、错误提示和文件类型名称均已翻译；插件详情标题与说明补充 `locale/ja.json`、`es`、`fr`、`de`、`ru`、`pt`。

### 质量

- `scripts/check.mjs` 增加全部语言字典的键一致性、占位符一致性和空值检查。

## 0.3.0 — 2026-12-08

发布前检视版本。

### 功能

- 会话顶部新增「产物 / Assets」页签，按最新保存时间列出当前对话保存或交付的文件。
- 每个文件只显示最新产物，不展示版本历史。
- 文本、代码、文档、图片、压缩包、表格、演示文稿、音频、视频、数据、其他等大类筛选；每个大类按实际后缀继续筛选，并显示数量。
- 每个文件支持分享、拷贝文件、在 Finder / 文件管理器中显示、右侧边栏预览和复制路径。
- 分享使用 macOS 原生 `NSSharingServicePicker`，包含隔空投送、邮件、信息、备忘录、快捷指令等系统服务。
- 同一路径的最新保存或交付事件才进入列表；`present` 会标记已交付并显示说明。

### 跨平台

- 新增 Host capabilities 路由：客户端根据 Host 所在平台决定显示原生分享、拷贝文件和文件管理器动作。
- macOS：分享、拷贝文件、Finder 显示可用。
- Windows：显示文件管理器定位，分享和拷贝文件隐藏。
- Linux（有图形会话）：显示文件管理器定位，分享和拷贝文件隐藏；无图形会话时隐藏定位。
- 复制路径增加 `navigator.clipboard` 失败时的兼容回退。
- 文件路径、扩展名、斜杠和资源地址已在 Windows 路径语义下审查；未在 Windows/Linux 实机验证。

### 修复

- 修复分享面板未弹出的问题：移除 JXA 桥不支持的 `window.orderFrontRegardless()`；分享 helper 现在会检测启动后短时间内的脚本错误并向页面返回失败。

### 质量

- 新增 `scripts/check.mjs`：校验 manifest、locale、平台 capability 路由与动作校验边界。
- 增加 MIT LICENSE、SECURITY 与发布包文档。

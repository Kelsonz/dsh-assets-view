# Security

Conversation Assets 是一个本地 DSH 插件，只读取当前会话的记录和当前文件元数据；不上传文件，不访问网络，不读取其他会话。

## 本地原生操作

- Client 通过同源 `POST /dsh-assets/action` 请求分享 / 拷贝 / 定位文件。
- 路由先经过 DSH `connection` 的认证与 Host/Origin 信任栅栏，再要求 `application/json`、16 KiB 以内、合法 action。
- 文件必须是普通文件，且位于当前 Session 的工作目录内，或出现在该 Session 的保存/交付事件中。
- 原生命令通过 `execFile` / `spawn` 逐参数传递，不经过 shell。
- macOS 使用 `osascript`/JXA 调 AppKit；Windows/Linux 使用 Explorer / `xdg-open`。分享与拷贝文件仅 macOS 实现。
- 路由不会返回文件内容、令牌或会话数据之外的路径。

## 权限范围

- 文件大小来自 DSH 已授权的会话文件资源。
- 原生动作只在运行 DSH Host 的机器上执行；通过远端浏览器访问时，Finder/分享面板会出现在 Host 机器上，而不是浏览器所在机器。
- 插件没有遥测、账号登录、API Key 或第三方服务。

## 报告安全问题

请不要公开披露未修复的漏洞。联系仓库维护者，并提供：

- 受影响版本；
- 复现步骤；
- 是否能读取任意文件、执行任意命令或泄露会话数据。

在修复发布前，请给予合理的处理时间。

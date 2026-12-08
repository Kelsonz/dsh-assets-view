/**
 * Client half of the Conversation Assets bundle.
 *
 * Registers one `conversation.view` entry beside Chat and Trajectory. The view
 * derives each current asset from the Session event window: the latest
 * successful write/edit save, enriched by a `present` delivery. One card per
 * file, newest first. Copy File and Show in Finder call a small Host route;
 * Preview opens the current file in the right Sidebar.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-assets-view',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-assets-view'
    const FILE_PREFIX = 'dsh-resource://file/session/'
    const ACTION_URL = 'dsh-assets/action'
    const CAPABILITIES_URL = 'dsh-assets/capabilities'
    const FALLBACK_CAPABILITIES = Object.freeze({
      platform: 'unknown',
      actions: Object.freeze({ share: false, copy: false, reveal: true }),
    })

    const ZH = {
      'view.label': '产物',
      'view.eyebrow': 'CONVERSATION ASSETS',
      'view.title': 'Assets',
      'view.subtitle': '当前对话保存或交付的文件。最新的在最上面；每个文件只显示最新产物，可按类型和后缀筛选。',
      'filter.type': '类型',
      'filter.extension': '后缀',
      'filter.all': '全部',
      'filter.other': '其他',
      'filter.summary': '显示 {shown} / {total} 个产物',
      'filter.clear': '清除筛选',
      'filter.emptyTitle': '没有符合筛选的产物',
      'filter.emptyHint': '换一个类型或后缀，或清除筛选。',
      'filter.noExtension': '无后缀',
      'preview': '预览',
      'previewPath': '在右侧边栏预览 {name}',
      'copyFile': '拷贝文件',
      'copyingFile': '拷贝中…',
      'copiedFile': '已拷贝',
      'copyFileFailed': '拷贝失败',
      'revealFile': '在 Finder 中打开',
      'revealFolder': '在文件管理器中显示',
      'revealingFile': '打开中…',
      'revealedFile': '已打开',
      'revealFileFailed': '打开失败',
      'share': '分享',
      'sharing': '正在打开分享…',
      'shared': '分享面板已打开',
      'shareFailed': '分享失败',
      'shareHint': '使用系统分享面板（含隔空投送）',
      'copyPath': '复制路径',
      'copied': '已复制',
      'copyFailed': '复制失败',
      'assetsCount': '个产物',
      'assetsCountOne': '个产物',
      'deliveredCount': '个已交付',
      'deliveredCountOne': '个已交付',
      'latestAt': '最近保存 {time}',
      'running': '对话进行中',
      'loading': '正在读取对话产物…',
      'loadError': '无法读取对话历史。',
      'openErrorHint': '重新打开这个会话后再试。',
      'emptyTitle': '还没有产物',
      'emptyHint': '让 Agent 创建或编辑文件，或用 present 交付文件；保存后会自动出现在这里。',
      'emptyRunning': '对话正在进行。Agent 保存或交付文件后，产物会出现在这里。',
      'loadOlder': '加载更早的对话产物',
      'loadingOlder': '正在加载更早的对话…',
      'loadOlderFailed': '加载更早的对话失败。',
      'retry': '重试',
      'delivered': '已交付',
      'inProgress': '进行中',
      'sizeUnknown': '大小未知',
      'sizeLoading': '读取文件信息…',
      'openUnavailable': '右侧边栏不可用',
      'olderNote': '每个产物只显示最新保存；预览、拷贝和在 Finder 中打开都针对当前文件。',
      'nativeError.copy-unsupported': '当前平台暂不支持拷贝文件。',
      'nativeError.share-unsupported': '当前平台不支持系统分享面板。',
      'nativeError.not-a-file': '文件不存在或不可访问。',
      'nativeError.unknown-session': '会话不可用。',
      'nativeError.forbidden': '操作被拒绝。',
      'nativeError.native-failed': '系统操作失败。',
      'nativeError.generic': '系统操作失败。',
      'fileKind.image': '图片',
      'fileKind.text': '文本',
      'fileKind.document': '文档',
      'fileKind.sheet': '表格',
      'fileKind.slides': '演示文稿',
      'fileKind.code': '代码',
      'fileKind.archive': '压缩包',
      'fileKind.audio': '音频',
      'fileKind.video': '视频',
      'fileKind.data': '数据',
      'fileKind.other': '文件',
    }

    const EN = {
      'view.label': 'Assets',
      'view.eyebrow': 'CONVERSATION ASSETS',
      'view.title': 'Assets',
      'view.subtitle': 'Files this conversation saved or delivered. Newest first; one latest artifact per file, filterable by type and extension.',
      'filter.type': 'Type',
      'filter.extension': 'Extension',
      'filter.all': 'All',
      'filter.other': 'Other',
      'filter.summary': 'Showing {shown} of {total}',
      'filter.clear': 'Clear filters',
      'filter.emptyTitle': 'No assets match',
      'filter.emptyHint': 'Choose another type or extension, or clear the filters.',
      'filter.noExtension': 'No extension',
      'preview': 'Preview',
      'previewPath': 'Preview {name} in the right Sidebar',
      'copyFile': 'Copy file',
      'copyingFile': 'Copying…',
      'copiedFile': 'Copied',
      'copyFileFailed': 'Copy failed',
      'revealFile': 'Show in Finder',
      'revealFolder': 'Show in folder',
      'revealingFile': 'Opening…',
      'revealedFile': 'Opened',
      'revealFileFailed': 'Open failed',
      'share': 'Share',
      'sharing': 'Opening share…',
      'shared': 'Share sheet opened',
      'shareFailed': 'Share failed',
      'shareHint': 'Open the system share sheet, including AirDrop',
      'copyPath': 'Copy path',
      'copied': 'Copied',
      'copyFailed': 'Copy failed',
      'assetsCount': 'assets',
      'assetsCountOne': 'asset',
      'deliveredCount': 'delivered',
      'deliveredCountOne': 'delivered',
      'latestAt': 'Last saved {time}',
      'running': 'Conversation running',
      'loading': 'Loading conversation assets…',
      'loadError': 'Could not load the conversation history.',
      'openErrorHint': 'Reopen this conversation and try again.',
      'emptyTitle': 'No assets yet',
      'emptyHint': 'Ask the agent to create or edit a file, or to deliver one with present. Saved assets appear here automatically.',
      'emptyRunning': 'The conversation is running. Assets appear here as files are saved or delivered.',
      'loadOlder': 'Load older conversation assets',
      'loadingOlder': 'Loading older conversation…',
      'loadOlderFailed': 'Could not load older conversation.',
      'retry': 'Retry',
      'delivered': 'Delivered',
      'inProgress': 'In progress',
      'sizeUnknown': 'Size unknown',
      'sizeLoading': 'Reading file info…',
      'openUnavailable': 'Right Sidebar unavailable',
      'olderNote': 'Each asset shows its latest save; Preview, Copy file, and Show in Finder target the current file.',
      'nativeError.copy-unsupported': 'Copying files is not supported on this platform.',
      'nativeError.share-unsupported': 'The system share sheet is not supported on this platform.',
      'nativeError.not-a-file': 'The file is missing or inaccessible.',
      'nativeError.unknown-session': 'The session is unavailable.',
      'nativeError.forbidden': 'The action was refused.',
      'nativeError.native-failed': 'The system action failed.',
      'nativeError.generic': 'The system action failed.',
      'fileKind.image': 'Image',
      'fileKind.text': 'Text',
      'fileKind.document': 'Document',
      'fileKind.sheet': 'Spreadsheet',
      'fileKind.slides': 'Slides',
      'fileKind.code': 'Code',
      'fileKind.archive': 'Archive',
      'fileKind.audio': 'Audio',
      'fileKind.video': 'Video',
      'fileKind.data': 'Data',
      'fileKind.other': 'File',
    }

    const CSS = `
      .dsh-assets-root {
        position: relative;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        height: 100%;
        min-height: 0;
        padding-bottom: calc(var(--dsh-composer-height, 152px) + 8px);
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: var(--dsh-content-font-size, 14px);
        line-height: 1.5;
      }
      .dsh-assets-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      .dsh-assets-inner {
        box-sizing: border-box;
        width: min(calc(100% - 32px), var(--dsh-chat-content-width, 920px));
        margin: 0 auto;
        padding: 28px 0 34px;
      }
      .dsh-assets-hero { margin-bottom: 20px; }
      .dsh-assets-eyebrowRow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .dsh-assets-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--dsw-alias-label-secondary);
        font-size: max(11px, .7em);
        font-weight: 600;
        letter-spacing: .13em;
        text-transform: uppercase;
      }
      .dsh-assets-eyebrowDot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--dsw-alias-brand-primary);
      }
      .dsh-assets-live {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--dsw-alias-label-secondary);
        font-size: max(11px, .74em);
      }
      .dsh-assets-title {
        margin: 10px 0 5px;
        font-size: max(22px, 1.68em);
        line-height: 1.2;
        font-weight: 650;
        letter-spacing: -.02em;
      }
      .dsh-assets-subtitle {
        max-width: 700px;
        margin: 0;
        color: var(--dsw-alias-label-secondary);
        font-size: max(12px, .9em);
      }
      .dsh-assets-summary {
        display: flex;
        align-items: center;
        gap: 9px;
        flex-wrap: wrap;
        margin-top: 13px;
        color: var(--dsw-alias-label-secondary);
        font-size: max(12px, .77em);
      }
      .dsh-assets-summary strong {
        color: var(--dsw-alias-label-primary);
        font-weight: 650;
        font-variant-numeric: tabular-nums;
      }
      .dsh-assets-summaryDot { opacity: .48; }
      .dsh-assets-summaryDelivered { color: var(--dsw-alias-state-success-primary); }
      .dsh-assets-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .dsh-assets-card {
        overflow: hidden;
        border: .5px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
      }
      .dsh-assets-card:hover { border-color: var(--dsw-alias-border-l2); }
      .dsh-assets-card.is-latest {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1));
      }
      .dsh-assets-cardHead {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px 16px 8px;
      }
      .dsh-assets-fileIcon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 36px;
        height: 36px;
        border: .5px solid var(--dsw-alias-border-l1);
        border-radius: 9px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-secondary);
      }
      .dsh-assets-fileIcon.is-image { color: var(--dsw-alias-state-success-primary); }
      .dsh-assets-fileIcon.is-text,
      .dsh-assets-fileIcon.is-document,
      .dsh-assets-fileIcon.is-code { color: var(--dsw-alias-brand-primary); }
      .dsh-assets-fileIcon.is-sheet,
      .dsh-assets-fileIcon.is-data { color: var(--dsw-alias-state-success-primary); }
      .dsh-assets-fileIcon.is-slides,
      .dsh-assets-fileIcon.is-archive { color: var(--dsw-alias-state-warn-primary); }
      .dsh-assets-headText {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
      }
      .dsh-assets-titleRow {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        min-width: 0;
      }
      .dsh-assets-name {
        margin: 0;
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        font-size: max(13px, 1.03em);
        font-weight: 650;
        letter-spacing: -.01em;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-assets-badge {
        display: inline-flex;
        align-items: center;
        height: 18px;
        padding: 0 7px;
        border: .5px solid transparent;
        border-radius: 999px;
        font-size: max(11px, .65em);
        font-weight: 600;
        white-space: nowrap;
      }
      .dsh-assets-badge.is-delivered {
        border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, transparent);
        background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent);
        color: var(--dsw-alias-state-success-primary);
      }
      .dsh-assets-badge.is-progress {
        border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
        background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
        color: var(--dsw-alias-state-warn-primary);
      }
      .dsh-assets-path {
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
        font-size: max(11px, .73em);
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-assets-description {
        display: -webkit-box;
        max-width: 100%;
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        font-size: max(12px, .78em);
        line-height: 1.45;
        overflow-wrap: anywhere;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }
      .dsh-assets-cardFoot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding: 10px 16px 12px;
      }
      .dsh-assets-meta {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        color: var(--dsw-alias-label-secondary);
        font-size: max(12px, .72em);
        font-variant-numeric: tabular-nums;
      }
      .dsh-assets-metaSep { opacity: .45; }
      .dsh-assets-metaWarn { color: var(--dsw-alias-state-warn-primary); }
      .dsh-assets-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        flex-wrap: wrap;
      }
      .dsh-assets-action {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 28px;
        padding: 0 9px;
        border: .5px solid var(--dsw-alias-border-l1);
        border-radius: 7px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: max(12px, .76em);
        white-space: nowrap;
        cursor: pointer;
      }
      .dsh-assets-action:hover { border-color: var(--dsw-alias-border-l2); }
      .dsh-assets-action:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
      }
      .dsh-assets-action[disabled],
      .dsh-assets-action[aria-disabled="true"] { cursor: default; opacity: .55; }
      .dsh-assets-action.is-success {
        border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 34%, transparent);
        color: var(--dsw-alias-state-success-primary);
      }
      .dsh-assets-action.is-error {
        border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, transparent);
        color: var(--dsw-alias-state-error-primary);
      }
      .dsh-assets-status {
        padding: 0 16px 12px;
        color: var(--dsw-alias-state-warn-primary);
        font-size: max(12px, .74em);
      }
      .dsh-assets-status.is-success { color: var(--dsw-alias-state-success-primary); }
      .dsh-assets-filters {
        display: flex;
        flex-direction: column;
        gap: 7px;
        margin: 0 0 14px;
      }
      .dsh-assets-filterRow {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .dsh-assets-filterRow.is-sub {
        padding-top: 2px;
      }
      .dsh-assets-filterLabel {
        flex: none;
        min-width: 32px;
        color: var(--dsw-alias-label-secondary);
        font-size: max(11px, .71em);
        font-weight: 500;
      }
      .dsh-assets-filterChip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 26px;
        padding: 0 9px;
        border: .5px solid var(--dsw-alias-border-l1);
        border-radius: 999px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: max(12px, .74em);
        white-space: nowrap;
        cursor: pointer;
      }
      .dsh-assets-filterChip:hover {
        border-color: var(--dsw-alias-border-l2);
        color: var(--dsw-alias-label-primary);
      }
      .dsh-assets-filterChip:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
      }
      .dsh-assets-filterChip.is-active {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 36%, transparent);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
        color: var(--dsw-alias-brand-primary);
      }
      .dsh-assets-filterChip.is-extension {
        border-radius: 7px;
        font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
        font-size: max(11px, .71em);
      }
      .dsh-assets-filterCount {
        color: var(--dsw-alias-label-secondary);
        font-family: inherit;
        font-size: .92em;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        opacity: .8;
      }
      .dsh-assets-filterChip.is-active .dsh-assets-filterCount {
        color: inherit;
        opacity: .9;
      }
      .dsh-assets-filterFoot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .dsh-assets-filterSummary {
        display: flex;
        align-items: center;
        gap: 9px;
        flex-wrap: wrap;
        color: var(--dsw-alias-label-secondary);
        font-size: max(12px, .73em);
      }
      .dsh-assets-filterClear {
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--dsw-alias-brand-primary);
        font: inherit;
        font-size: inherit;
        cursor: pointer;
      }
      .dsh-assets-filterClear:hover { text-decoration: underline; }
      .dsh-assets-filterClear[aria-disabled="true"] {
        color: var(--dsw-alias-label-secondary);
        cursor: default;
        opacity: .6;
        text-decoration: none;
      }
      .dsh-assets-filterClear[aria-disabled="true"]:hover { text-decoration: none; }
      .dsh-assets-filterClear:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
        border-radius: 4px;
      }
      .dsh-assets-filterEmpty {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 7px;
        padding: 24px 18px;
        border: .5px dashed var(--dsw-alias-border-l2);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
      }
      .dsh-assets-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 18px;
        color: var(--dsw-alias-label-secondary);
        font-size: max(12px, .74em);
      }
      .dsh-assets-footNote { max-width: 650px; }
      .dsh-assets-loadOlder {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 29px;
        padding: 0 11px;
        border: .5px solid var(--dsw-alias-border-l1);
        border-radius: 8px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: max(12px, .78em);
        cursor: pointer;
        white-space: nowrap;
      }
      .dsh-assets-loadOlder:hover { border-color: var(--dsw-alias-border-l2); }
      .dsh-assets-loadOlder[aria-disabled="true"] { cursor: default; opacity: .65; }
      .dsh-assets-loadOlder:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
      }
      .dsh-assets-state {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 7px;
        padding: 28px 20px;
        border: .5px dashed var(--dsw-alias-border-l2);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
      }
      .dsh-assets-stateTitle {
        margin: 4px 0 0;
        color: var(--dsw-alias-label-primary);
        font-size: max(14px, 1.02em);
        font-weight: 600;
      }
      .dsh-assets-stateText { margin: 0; max-width: 560px; font-size: max(12px, .82em); }
      .dsh-assets-stateActions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
      .dsh-assets-spinner {
        width: 17px;
        height: 17px;
        box-sizing: border-box;
        border: 2px solid var(--dsw-alias-border-l2);
        border-top-color: var(--dsw-alias-brand-primary);
        border-radius: 50%;
        animation: dsh-assets-spin .85s linear infinite;
      }
      @keyframes dsh-assets-spin { to { transform: rotate(360deg); } }
      @media (max-width: 640px) {
        .dsh-assets-inner { width: calc(100% - 28px); padding: 20px 0 28px; }
        .dsh-assets-filterRow {
          flex-wrap: nowrap;
          overflow-x: auto;
          padding-bottom: 2px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .dsh-assets-filterRow::-webkit-scrollbar { display: none; }
        .dsh-assets-filterChip { flex: none; }
        .dsh-assets-filterLabel { flex: none; }
        .dsh-assets-filterFoot { align-items: flex-start; }
        .dsh-assets-cardHead { gap: 10px; padding: 12px 13px 8px; }
        .dsh-assets-fileIcon { width: 32px; height: 32px; border-radius: 8px; }
        .dsh-assets-cardFoot { padding: 9px 13px 11px; }
        .dsh-assets-actions { justify-content: flex-start; }
        .dsh-assets-status { padding: 0 13px 11px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dsh-assets-spinner { animation: none; }
      }
    `

    function cx() {
      let value = ''
      for (let index = 0; index < arguments.length; index += 1) {
        const part = arguments[index]
        if (part) value += (value === '' ? '' : ' ') + part
      }
      return value
    }

    function countLabel(count, oneKey, manyKey, t, withCount = true) {
      if (count === 1) return t(oneKey)
      return withCount ? t(manyKey, { count }) : t(manyKey)
    }

    function encodeSegment(segment) {
      return encodeURIComponent(segment).replace(/%3A/gi, ':')
    }

    function fileAddress(sessionId, path) {
      const normalized = String(path).replace(/\\/g, '/').replace(/^(?:\.\/)+/, '')
      return FILE_PREFIX + encodeSegment(sessionId) + '/' + normalized.split('/').map(encodeSegment).join('/')
    }

    function basename(path) {
      const normalized = String(path).replace(/\\/g, '/')
      const at = normalized.lastIndexOf('/')
      return at === -1 ? normalized : normalized.slice(at + 1)
    }

    function extensionOf(name) {
      const lower = name.toLowerCase()
      for (const compound of ['tar.gz', 'tar.bz2', 'tar.xz', 'tar.zst']) {
        if (lower.endsWith(`.${compound}`)) return compound
      }
      const at = lower.lastIndexOf('.')
      return at > 0 ? lower.slice(at + 1) : ''
    }

    function displayPath(path, cwd) {
      const normalized = String(path).replace(/\\/g, '/')
      const root = typeof cwd === 'string' ? cwd.replace(/\\/g, '/').replace(/\/+$/, '') : ''
      if (root !== '' && normalized.startsWith(`${root}/`)) return normalized.slice(root.length + 1)
      return normalized
    }

    function formatBytes(bytes) {
      if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return null
      if (bytes < 1024) return `${bytes} B`
      const units = ['KB', 'MB', 'GB', 'TB']
      let value = bytes / 1024
      let unit = 0
      while (value >= 1024 && unit < units.length - 1) {
        value /= 1024
        unit += 1
      }
      return `${value >= 10 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`
    }

    function formatDateTime(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(value))
    }

    function fileKindOf(name) {
      const extension = extensionOf(name)
      if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp', 'heic', 'tiff'].includes(extension)) return 'image'
      if (['txt', 'text', 'md', 'markdown', 'mdx', 'log', 'rst', 'org', 'adoc', 'tex'].includes(extension)) return 'text'
      if (['pdf', 'doc', 'docx', 'rtf', 'odt', 'pages'].includes(extension)) return 'document'
      if (['xls', 'xlsx', 'csv', 'tsv', 'ods', 'numbers'].includes(extension)) return 'sheet'
      if (['ppt', 'pptx', 'key', 'odp'].includes(extension)) return 'slides'
      if (['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'swift', 'py', 'rb', 'go', 'rs', 'java', 'kt', 'c', 'h', 'cpp', 'hpp', 'cs', 'sh', 'zsh', 'bash', 'html', 'css', 'scss', 'vue', 'svelte'].includes(extension)) return 'code'
      if (['zip', 'tar', 'gz', 'tgz', 'bz2', 'xz', 'zst', '7z', 'rar', 'dmg', 'pkg', 'exe', 'tar.gz', 'tar.bz2', 'tar.xz', 'tar.zst'].includes(extension)) return 'archive'
      if (['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg', 'opus'].includes(extension)) return 'audio'
      if (['mp4', 'mov', 'm4v', 'webm', 'avi', 'mkv'].includes(extension)) return 'video'
      if (['json', 'jsonl', 'yaml', 'yml', 'xml', 'toml', 'sql', 'db', 'sqlite', 'parquet'].includes(extension)) return 'data'
      return 'other'
    }

    const ICONS = {
      file: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M5 2.5h6.2l3.8 3.8v11.2H5V2.5Z' }),
        h('path', { key: 'b', d: 'M11.2 2.5v3.8h3.8' }),
      ]),
      image: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('rect', { key: 'a', x: 2.5, y: 3.5, width: 15, height: 13, rx: 2 }),
        h('circle', { key: 'b', cx: 7.1, cy: 8.1, r: 1.35 }),
        h('path', { key: 'c', d: 'm4.2 14 4.1-4.3 2.9 2.8 2.4-2.2 2.2 2.2' }),
      ]),
      code: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'm7.1 6.1-3.6 3.9 3.6 3.9' }),
        h('path', { key: 'b', d: 'm12.9 6.1 3.6 3.9-3.6 3.9' }),
        h('path', { key: 'c', d: 'm11.3 3.8-2.6 12.4' }),
      ]),
      archive: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M3 6.1h14v10.4H3V6.1Z' }),
        h('path', { key: 'b', d: 'M2.2 3.5h15.6v2.6H2.2zM8 10h4' }),
      ]),
      sheet: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('rect', { key: 'a', x: 3.2, y: 2.8, width: 13.6, height: 14.4, rx: 1.6 }),
        h('path', { key: 'b', d: 'M3.2 7.4h13.6M3.2 12h13.6M8 7.4v9.8M12.2 7.4v9.8' }),
      ]),
      slides: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('rect', { key: 'a', x: 2.8, y: 3.4, width: 14.4, height: 10.2, rx: 1.8 }),
        h('path', { key: 'b', d: 'M10 13.6v3M7.2 16.6h5.6M8.2 7.1l3.1 1.9-3.1 1.9V7.1Z' }),
      ]),
      audio: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M4 8v4M7 5.5v9M10 7v6M13 4.5v11M16 7.5v5' })),
      video: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('rect', { key: 'a', x: 2.6, y: 4.2, width: 14.8, height: 11.6, rx: 2 }),
        h('path', { key: 'b', d: 'm8.2 7.2 4.5 2.8-4.5 2.8V7.2Z' }),
      ]),
      data: () => h('svg', {
        viewBox: '0 0 20 20', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M7 2.8c-1.7 0-2.2.8-2.2 2.5v2c0 1.5-.8 2.2-2 2.7 1.2.5 2 1.2 2 2.7v2c0 1.7.5 2.5 2.2 2.5' }),
        h('path', { key: 'b', d: 'M13 2.8c1.7 0 2.2.8 2.2 2.5v2c0 1.5.8 2.2 2 2.7-1.2.5-2 1.2-2 2.7v2c0 1.7-.5 2.5-2.2 2.5' }),
      ]),
      copyFile: () => h('svg', {
        viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M5.2 2.4h3.5l2.2 2.2v6.2H5.2V2.4Z' }),
        h('path', { key: 'b', d: 'M8.7 2.4v2.2H11M3.2 5.2v8.4h6.2' }),
      ]),
      share: () => h('svg', {
        viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M8 2.8v7.2' }),
        h('path', { key: 'b', d: 'm5.2 5.6 2.8-2.8 2.8 2.8' }),
        h('path', { key: 'c', d: 'M3.2 9.2v3.2h9.6V9.2' }),
      ]),
      copy: () => h('svg', {
        viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('rect', { key: 'a', x: 5.2, y: 5.2, width: 8, height: 8, rx: 1.2 }),
        h('path', { key: 'b', d: 'M10.8 5.2V3.9A1.1 1.1 0 0 0 9.7 2.8H3.9A1.1 1.1 0 0 0 2.8 3.9v5.8a1.1 1.1 0 0 0 1.1 1.1h1.3' }),
      ]),
      finder: () => h('svg', {
        viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M2.2 4.2h4l1.2 1.4h6.4v7.2H2.2V4.2Z' }),
        h('path', { key: 'b', d: 'M5.2 9.1h5.6' }),
      ]),
      preview: () => h('svg', {
        viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M9.2 3h3.8v3.8' }),
        h('path', { key: 'b', d: 'M12.2 3.8 7.5 8.5' }),
        h('path', { key: 'c', d: 'M12.2 9.2v2.6a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 11.8V5a1.2 1.2 0 0 1 1.2-1.2h2.6' }),
      ]),
      clock: () => h('svg', {
        viewBox: '0 0 16 16', width: 12, height: 12, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('circle', { key: 'a', cx: 8, cy: 8, r: 5.4 }),
        h('path', { key: 'b', d: 'M8 4.8V8l2.2 1.4' }),
      ]),
      empty: () => h('svg', {
        viewBox: '0 0 20 20', width: 20, height: 20, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, [
        h('path', { key: 'a', d: 'M3 6.1h14v10.4H3V6.1Z' }),
        h('path', { key: 'b', d: 'M2.2 3.5h15.6v2.6H2.2zM8 10h4' }),
      ]),
    }

    function fileIcon(kind) {
      switch (kind) {
        case 'image': return h(ICONS.image)
        case 'text': return h(ICONS.file)
        case 'code': return h(ICONS.code)
        case 'archive': return h(ICONS.archive)
        case 'sheet': return h(ICONS.sheet)
        case 'slides': return h(ICONS.slides)
        case 'audio': return h(ICONS.audio)
        case 'video': return h(ICONS.video)
        case 'data': return h(ICONS.data)
        default: return h(ICONS.file)
      }
    }

    const SAVE_TOOLS = new Set(['write', 'edit', 'str_replace_editor'])

    function parseArguments(raw) {
      if (typeof raw !== 'string' || raw === '') return null
      try {
        const value = JSON.parse(raw)
        return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : null
      } catch {
        return null
      }
    }

    function pathFromSaveCall(name, argumentsRaw) {
      const args = parseArguments(argumentsRaw)
      if (args === null) return null
      if (name === 'write' || name === 'edit') {
        const path = typeof args.file_path === 'string' ? args.file_path : args.path
        return typeof path === 'string' && path.trim() !== '' ? path : null
      }
      if (name === 'str_replace_editor') {
        if (typeof args.path !== 'string' || args.path.trim() === '') return null
        if (args.command === 'create') return typeof args.file_text === 'string' ? args.path : null
        if (args.command === 'str_replace') {
          return typeof args.old_str === 'string' && args.old_str !== ''
            && (args.new_str === undefined || typeof args.new_str === 'string')
            ? args.path : null
        }
        if (args.command === 'insert') {
          return Number.isInteger(args.insert_line) && args.insert_line >= 0
            && typeof args.new_str === 'string' ? args.path : null
        }
        return null
      }
      return null
    }

    function resultOf(event) {
      const data = event.data
      const callId = data?.message?.source?.callId
      const failed = data?.message?.isError === true
      const metaPath = typeof data?.meta?.path === 'string' && data.meta.path.trim() !== ''
        ? data.meta.path : null
      return {
        callId: typeof callId === 'string' && callId !== '' ? callId : null,
        failed,
        metaPath,
      }
    }

    function presentedFiles(event) {
      const files = event.data?.files
      if (!Array.isArray(files)) return []
      const seen = new Set()
      const result = []
      for (const file of files) {
        if (typeof file?.path !== 'string' || file.path.trim() === '' || seen.has(file.path)) continue
        seen.add(file.path)
        result.push({
          path: file.path,
          description: typeof file.description === 'string' && file.description.trim() !== ''
            ? file.description.trim() : null,
        })
      }
      return result
    }

    function isRelevantEntry(entry) {
      if (entry?.type !== 'event') return false
      const event = entry.event
      if (event.type === 'deliverables/presented' || event.type === 'turn/end') return true
      if (event.type === 'tool/result') return event.surfaceOp === 'append'
      return event.type === 'tool/call' && SAVE_TOOLS.has(event.data?.name)
    }

    function entrySignature(entries) {
      const parts = []
      const saveCalls = new Set()
      for (const entry of entries) {
        if (entry?.type !== 'event') continue
        const event = entry.event
        if (event.type === 'tool/call' && SAVE_TOOLS.has(event.data?.name)) {
          saveCalls.add(String(event.data.callId))
          parts.push(`${event.seq}:${event.type}`)
          continue
        }
        if (event.type === 'deliverables/presented' || event.type === 'turn/end') {
          parts.push(`${event.seq}:${event.type}`)
          continue
        }
        if (event.type === 'tool/result' && event.surfaceOp === 'append') {
          const callId = event.data?.message?.source?.callId
          if (typeof callId === 'string' && saveCalls.has(callId)) parts.push(`${event.seq}:${event.type}`)
        }
      }
      return parts.join('|')
    }

    /**
     * Build one latest-artifact row per path. Each successful save result
     * replaces the row; a `present` after that save annotates it, or becomes
     * the row when the file was created outside write/edit.
     */
    function buildAssets(entries) {
      const assets = new Map()
      const calls = new Map()
      const closedTurns = new Set()
      for (const entry of entries) {
        if (entry?.type !== 'event') continue
        const event = entry.event
        if (event.type === 'turn/end') {
          closedTurns.add(event.data.turn)
          continue
        }
        if (event.type === 'tool/call') {
          const name = event.data?.name
          if (!SAVE_TOOLS.has(name)) continue
          const path = pathFromSaveCall(name, event.data.arguments)
          if (path === null) continue
          calls.set(String(event.data.callId), {
            path,
            turn: event.data.turn,
            seq: event.seq,
          })
          continue
        }
        if (event.type === 'tool/result') {
          if (event.surfaceOp !== 'append') continue
          const result = resultOf(event)
          if (result.failed || result.callId === null) continue
          const call = calls.get(result.callId)
          if (call === undefined) continue
          const path = result.metaPath ?? call.path
          const previous = assets.get(path)
          if (previous === undefined || event.seq > previous.seq) {
            assets.set(path, {
              path,
              turn: call.turn,
              time: event.time,
              seq: event.seq,
              delivered: false,
              description: null,
            })
          }
          continue
        }
        if (event.type === 'deliverables/presented') {
          const turn = event.data?.turn
          if (!Number.isSafeInteger(turn) || turn < 1) continue
          for (const file of presentedFiles(event)) {
            const previous = assets.get(file.path)
            if (previous !== undefined && previous.turn === turn && previous.seq <= event.seq) {
              previous.delivered = true
              previous.description = file.description
              previous.time = event.time
              previous.seq = event.seq
            } else if (previous === undefined || previous.seq < event.seq) {
              assets.set(file.path, {
                path: file.path,
                turn,
                time: event.time,
                seq: event.seq,
                delivered: true,
                description: file.description,
              })
            }
          }
        }
      }
      const rows = [...assets.values()]
      for (const asset of rows) {
        asset.status = closedTurns.has(asset.turn) ? 'closed' : 'open'
        asset.kind = fileKindOf(basename(asset.path))
        asset.extension = extensionOf(basename(asset.path))
      }
      rows.sort((left, right) => {
        if (right.time !== left.time) return right.time - left.time
        if (right.seq !== left.seq) return right.seq - left.seq
        return left.path.localeCompare(right.path)
      })
      return rows
    }

    /** Rerender only when the event window gains an asset-relevant event. */
    function useEventRevision(eventSource) {
      const [revision, bump] = React.useReducer(value => value + 1, 0)
      const signature = React.useRef('')
      React.useEffect(() => {
        if (eventSource === undefined || eventSource === null) return undefined
        const update = () => {
          const snapshot = eventSource.getSnapshot()
          if (snapshot.change?.kind === 'settle-assistant') return
          if (snapshot.change?.kind === 'append'
            && !snapshot.change.entries.some(entry => isRelevantEntry(entry))) return
          const next = entrySignature(snapshot.entries)
          if (next === signature.current) return
          signature.current = next
          bump()
        }
        const unsubscribe = eventSource.subscribe(update)
        update()
        return unsubscribe
      }, [eventSource])
      return revision
    }

    function Badge({ tone, children }) {
      return h('span', { className: `dsh-assets-badge is-${tone}` }, children)
    }

    function EmptyState({ t, hasMore, loadingOlder, olderFailed, onLoadOlder, running }) {
      return h('div', { className: 'dsh-assets-state', role: olderFailed ? 'alert' : 'status' }, [
        h('span', { key: 'icon', className: 'dsh-assets-fileIcon' }, h(ICONS.empty)),
        h('h2', { key: 'title', className: 'dsh-assets-stateTitle' }, t('emptyTitle')),
        h('p', { key: 'hint', className: 'dsh-assets-stateText' }, running ? t('emptyRunning') : t('emptyHint')),
        olderFailed
          ? h('p', { key: 'error', className: 'dsh-assets-metaWarn' }, t('loadOlderFailed'))
          : null,
        hasMore
          ? h('div', { key: 'actions', className: 'dsh-assets-stateActions' },
            h('button', {
              type: 'button',
              className: 'dsh-assets-loadOlder',
              onClick: onLoadOlder,
              'aria-disabled': loadingOlder,
            }, loadingOlder ? t('loadingOlder') : olderFailed ? t('retry') : t('loadOlder')))
          : null,
      ])
    }

    const CATEGORY_ORDER = ['text', 'code', 'document', 'image', 'archive', 'sheet', 'slides', 'audio', 'video', 'data', 'other']

    function filterChip(key, label, count, active, onClick, sub = false) {
      return h('button', {
        key,
        type: 'button',
        className: cx('dsh-assets-filterChip', active && 'is-active', sub && 'is-extension'),
        'aria-pressed': active,
        'aria-label': `${label}, ${count}`,
        onClick,
      }, [
        h('span', { key: 'label' }, label),
        h('span', { key: 'count', className: 'dsh-assets-filterCount' }, String(count)),
      ])
    }

    function FilterBar({
      t, categories, category, categoryCounts, total, extensions, extension, extensionCounts, scopeTotal,
      filteredCount, onCategory, onExtension, onClear,
    }) {
      const active = category !== 'all' || extension !== null
      return h('div', { className: 'dsh-assets-filters' }, [
        h('div', { className: 'dsh-assets-filterRow', key: 'types', role: 'group', 'aria-label': t('filter.type') }, [
          h('span', { key: 'label', className: 'dsh-assets-filterLabel' }, t('filter.type')),
          filterChip('all', t('filter.all'), total, category === 'all', () => { onCategory('all') }),
          ...categories.map(kind => filterChip(
            kind,
            kind === 'other' ? t('filter.other') : t(`fileKind.${kind}`),
            categoryCounts.get(kind) ?? 0,
            category === kind,
            () => { onCategory(kind) },
          )),
        ]),
        extensions.length > 0
          ? h('div', { className: 'dsh-assets-filterRow is-sub', key: 'extensions', role: 'group', 'aria-label': t('filter.extension') }, [
            h('span', { key: 'label', className: 'dsh-assets-filterLabel' }, t('filter.extension')),
            filterChip('all-ext', t('filter.all'), scopeTotal, extension === null, () => { onExtension(null) }, true),
            ...extensions.map(item => filterChip(
              `ext-${item.key}`,
              item.label,
              extensionCounts.get(item.key) ?? 0,
              extension === item.key,
              () => { onExtension(extension === item.key ? null : item.key) },
              true,
            )),
          ])
          : null,
        h('div', { className: 'dsh-assets-filterFoot', key: 'foot' }, [
          h('span', {
            key: 'summary',
            className: 'dsh-assets-filterSummary',
            role: 'status',
            'aria-live': 'polite',
          }, active ? t('filter.summary', { shown: filteredCount, total }) : ''),
          h('button', {
            key: 'clear',
            type: 'button',
            className: 'dsh-assets-filterClear',
            onClick: active ? onClear : undefined,
            'aria-disabled': !active,
          }, t('filter.clear')),
        ]),
      ])
    }

    function FilterEmpty({ t }) {
      return h('div', { className: 'dsh-assets-filterEmpty', role: 'status' }, [
        h('h2', { key: 'title', className: 'dsh-assets-stateTitle' }, t('filter.emptyTitle')),
        h('p', { key: 'hint', className: 'dsh-assets-stateText' }, t('filter.emptyHint')),
      ])
    }

    function copyText(text) {
      const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined
      if (clipboard !== undefined && typeof clipboard.writeText === 'function') {
        return clipboard.writeText(text).catch(() => fallbackCopyText(text))
      }
      return Promise.resolve(fallbackCopyText(text))
    }

    /** execCommand fallback for non-secure HTTP origins where Clipboard API is absent. */
    function fallbackCopyText(text) {
      if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false
      const area = document.createElement('textarea')
      const active = document.activeElement
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.top = '0'
      area.style.left = '-9999px'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      let copied = false
      try {
        copied = document.execCommand('copy')
      } catch {
        copied = false
      } finally {
        area.remove()
        if (active !== null && typeof active.focus === 'function') active.focus()
      }
      return copied
    }

    function actionErrorText(code, t) {
      if (typeof code !== 'string' || code === '') return t('nativeError.generic')
      const key = `nativeError.${code}`
      const translated = t(key)
      return translated === key ? t('nativeError.generic') : translated
    }

    function AssetCard({ asset, index, latest, cwd, sessionId, useResource, canOpen, openAsset, capabilities, t }) {
      const [copyState, setCopyState] = React.useState('idle')
      const [revealState, setRevealState] = React.useState('idle')
      const [shareState, setShareState] = React.useState('idle')
      const [pathState, setPathState] = React.useState('idle')
      const [nativeError, setNativeError] = React.useState(null)
      const resource = useResource(fileAddress(sessionId, asset.path))
      const stat = resource.status === 'live' ? resource.value : undefined
      const missing = resource.status === 'failed'
      const size = stat?.bytes
      const name = basename(asset.path)
      const kind = asset.kind
      const actions = capabilities?.actions ?? FALLBACK_CAPABILITIES.actions
      const isMac = capabilities?.platform === 'darwin'
      const canShare = actions.share === true
      const canCopy = actions.copy === true
      const canReveal = actions.reveal === true
      const pathLabel = displayPath(asset.path, cwd)
      const titleId = `dsh-assets-title-${index}`
      const sizeLabel = size !== undefined ? formatBytes(size) : null

      React.useEffect(() => {
        if (copyState !== 'done' && copyState !== 'error') return undefined
        const timer = setTimeout(() => { setCopyState('idle') }, 2200)
        return () => { clearTimeout(timer) }
      }, [copyState])
      React.useEffect(() => {
        if (revealState !== 'done' && revealState !== 'error') return undefined
        const timer = setTimeout(() => { setRevealState('idle') }, 2200)
        return () => { clearTimeout(timer) }
      }, [revealState])
      React.useEffect(() => {
        if (shareState !== 'done' && shareState !== 'error') return undefined
        const timer = setTimeout(() => { setShareState('idle') }, 2200)
        return () => { clearTimeout(timer) }
      }, [shareState])
      React.useEffect(() => {
        if (pathState === 'idle') return undefined
        const timer = setTimeout(() => { setPathState('idle') }, 1600)
        return () => { clearTimeout(timer) }
      }, [pathState])
      React.useEffect(() => {
        setCopyState('idle')
        setRevealState('idle')
        setShareState('idle')
        setPathState('idle')
        setNativeError(null)
      }, [asset.seq])

      const runNativeAction = React.useCallback(async (action) => {
        if (action === 'copy' ? copyState === 'copying'
          : action === 'reveal' ? revealState === 'revealing'
            : shareState === 'sharing') return
        const setState = action === 'copy' ? setCopyState : action === 'reveal' ? setRevealState : setShareState
        setState(action === 'copy' ? 'copying' : action === 'reveal' ? 'revealing' : 'sharing')
        setNativeError(null)
        try {
          const response = await fetch(ACTION_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId, path: asset.path, action }),
          })
          let body = null
          try {
            body = await response.json()
          } catch {
            body = null
          }
          if (!response.ok || body?.ok !== true) {
            const statusCode = response.status === 401 || response.status === 403 ? 'forbidden' : 'native-failed'
            throw new Error(body?.error?.code ?? statusCode)
          }
          setState('done')
        } catch (error) {
          setState('error')
          setNativeError(actionErrorText(error instanceof Error ? error.message : '', t))
        }
      }, [asset.path, copyState, revealState, sessionId, shareState, t])

      const copyPath = React.useCallback(() => {
        void copyText(asset.path).then(
          copied => { setPathState(copied ? 'copied' : 'failed') },
          () => { setPathState('failed') },
        )
      }, [asset.path])

      const copyLabel = copyState === 'copying' ? t('copyingFile')
        : copyState === 'done' ? t('copiedFile')
          : copyState === 'error' ? t('copyFileFailed') : t('copyFile')
      const revealLabel = revealState === 'revealing' ? t('revealingFile')
        : revealState === 'done' ? t('revealedFile')
          : revealState === 'error' ? t('revealFileFailed')
            : isMac ? t('revealFile') : t('revealFolder')
      const copyPathLabel = pathState === 'copied' ? t('copied')
        : pathState === 'failed' ? t('copyFailed') : t('copyPath')
      const shareLabel = shareState === 'sharing' ? t('sharing')
        : shareState === 'done' ? t('shared')
          : shareState === 'error' ? t('shareFailed') : t('share')
      const announcement = nativeError !== null
        ? { tone: 'error', text: nativeError }
        : copyState === 'done' ? { tone: 'success', text: t('copiedFile') }
          : revealState === 'done' ? { tone: 'success', text: t('revealedFile') }
            : shareState === 'done' ? { tone: 'success', text: t('shared') }
              : pathState === 'copied' ? { tone: 'success', text: t('copied') }
                : pathState === 'failed' ? { tone: 'error', text: t('copyFailed') }
                  : null
      const meta = [t(`fileKind.${kind}`)]
      if (sizeLabel !== null) meta.push(sizeLabel)
      else if (missing) meta.push(t('sizeUnknown'))
      else if (resource.status === 'loading') meta.push(t('sizeLoading'))
      return h('article', {
        className: cx('dsh-assets-card', latest && 'is-latest'),
        'aria-labelledby': titleId,
      }, [
        h('div', { className: 'dsh-assets-cardHead', key: 'head' }, [
          h('span', {
            key: 'icon',
            className: `dsh-assets-fileIcon is-${kind}`,
            'aria-hidden': true,
            title: t(`fileKind.${kind}`),
          }, fileIcon(kind)),
          h('div', { className: 'dsh-assets-headText', key: 'text' }, [
            h('div', { className: 'dsh-assets-titleRow', key: 'titleRow' }, [
              h('h2', { key: 'name', id: titleId, className: 'dsh-assets-name', title: asset.path }, name),
              asset.delivered ? h(Badge, { key: 'delivered', tone: 'delivered' }, t('delivered')) : null,
              asset.status === 'open'
                ? h(Badge, { key: 'progress', tone: 'progress' }, t('inProgress'))
                : null,
            ]),
            pathLabel !== name
              ? h('span', { key: 'path', className: 'dsh-assets-path', title: asset.path }, pathLabel)
              : null,
            asset.description !== null
              ? h('span', { key: 'description', className: 'dsh-assets-description' }, asset.description)
              : null,
          ]),
        ]),
        h('div', { className: 'dsh-assets-cardFoot', key: 'foot' }, [
          h('div', { className: 'dsh-assets-meta', key: 'meta' }, [
            h(ICONS.clock, { key: 'clock' }),
            h('time', {
              key: 'time',
              dateTime: Number.isFinite(asset.time) ? new Date(asset.time).toISOString() : undefined,
            }, formatDateTime(asset.time)),
            ...meta.map((part, metaIndex) => h(React.Fragment, { key: `m-${metaIndex}` }, [
              h('span', { key: 'sep', className: 'dsh-assets-metaSep' }, '·'),
              h('span', { key: 'part' }, part),
            ])),
          ]),
          h('div', { className: 'dsh-assets-actions', key: 'actions' }, [
            canShare ? h('button', {
              key: 'share',
              type: 'button',
              className: cx('dsh-assets-action',
                shareState === 'done' && 'is-success',
                shareState === 'error' && 'is-error'),
              onClick: () => { void runNativeAction('share') },
              'aria-disabled': shareState === 'sharing',
              'aria-busy': shareState === 'sharing',
              title: t('shareHint'),
            }, [h(ICONS.share, { key: 'icon' }), h('span', { key: 'label' }, shareLabel)]) : null,
            canCopy ? h('button', {
              key: 'copyFile',
              type: 'button',
              className: cx('dsh-assets-action',
                copyState === 'done' && 'is-success',
                copyState === 'error' && 'is-error'),
              onClick: () => { void runNativeAction('copy') },
              'aria-disabled': copyState === 'copying',
              'aria-busy': copyState === 'copying',
              title: copyLabel,
            }, [h(ICONS.copyFile, { key: 'icon' }), h('span', { key: 'label' }, copyLabel)]) : null,
            canReveal ? h('button', {
              key: 'reveal',
              type: 'button',
              className: cx('dsh-assets-action',
                revealState === 'done' && 'is-success',
                revealState === 'error' && 'is-error'),
              onClick: () => { void runNativeAction('reveal') },
              'aria-disabled': revealState === 'revealing',
              'aria-busy': revealState === 'revealing',
              title: revealLabel,
            }, [h(ICONS.finder, { key: 'icon' }), h('span', { key: 'label' }, revealLabel)]) : null,
            h('button', {
              key: 'preview',
              type: 'button',
              className: 'dsh-assets-action',
              onClick: () => {
                if (openAsset(asset.path) === false) setNativeError(t('openUnavailable'))
              },
              disabled: !canOpen,
              title: canOpen ? t('previewPath', { name }) : t('openUnavailable'),
              'aria-label': t('previewPath', { name }),
            }, [h(ICONS.preview, { key: 'icon' }), h('span', { key: 'label' }, t('preview'))]),
            h('button', {
              key: 'copyPath',
              type: 'button',
              className: 'dsh-assets-action',
              onClick: copyPath,
              title: copyPathLabel,
            }, [h(ICONS.copy, { key: 'icon' }), h('span', { key: 'label' }, copyPathLabel)]),
          ]),
        ]),
        announcement !== null
          ? h('div', {
            className: cx('dsh-assets-status', announcement.tone === 'success' && 'is-success'),
            key: 'status',
            role: 'status',
            'aria-live': 'polite',
          }, announcement.text)
          : null,
      ])
    }

    function AssetsView(props) {
      const {
        t, useSession, useSessions, useResource, sessionId, openAsset, canOpen, loadOlder,
        getEventSource,
      } = props
      const running = useSession(snapshot => snapshot.running)
      const openState = useSession(snapshot => snapshot.openState)
      const openError = useSession(snapshot => snapshot.openError)
      const hasMore = useSession(snapshot => snapshot.hasMore)
      const loadingOlder = useSession(snapshot => snapshot.loadingOlder)
      const historyLoadStatus = useSession(snapshot => snapshot.historyLoadStatus)
      const cwd = useSessions(snapshot => snapshot.byId[sessionId]?.cwd)
      const eventSource = typeof getEventSource === 'function' ? getEventSource() : undefined
      const revision = useEventRevision(eventSource)
      const assets = React.useMemo(
        () => buildAssets(eventSource ? eventSource.getSnapshot().entries : []),
        [eventSource, revision],
      )
      const [loadFailed, setLoadFailed] = React.useState(false)
      const [capabilities, setCapabilities] = React.useState(null)
      React.useEffect(() => {
        let active = true
        void fetch(CAPABILITIES_URL, {
          headers: { accept: 'application/json' },
          cache: 'no-store',
        }).then(async response => {
          let body = null
          try {
            body = await response.json()
          } catch {
            body = null
          }
          return response.ok && body?.ok === true && body?.actions !== undefined ? body : FALLBACK_CAPABILITIES
        }).then(value => {
          if (active) setCapabilities(value)
        }).catch(() => {
          if (active) setCapabilities(FALLBACK_CAPABILITIES)
        })
        return () => { active = false }
      }, [])
      const olderFailed = historyLoadStatus === 'error' || loadFailed
      const deliveredCount = assets.filter(asset => asset.delivered).length
      const latestTime = assets.length > 0 ? assets[0].time : null
      const [category, setCategory] = React.useState('all')
      const [extension, setExtension] = React.useState(null)
      const categoryCounts = new Map()
      for (const asset of assets) categoryCounts.set(asset.kind, (categoryCounts.get(asset.kind) ?? 0) + 1)
      const categories = CATEGORY_ORDER.filter(kind => categoryCounts.has(kind))
      const scopeAssets = category === 'all' ? assets : assets.filter(asset => asset.kind === category)
      const extensionCounts = new Map()
      for (const asset of scopeAssets) {
        const key = asset.extension === '' ? '' : asset.extension
        extensionCounts.set(key, (extensionCounts.get(key) ?? 0) + 1)
      }
      const extensions = [...extensionCounts.entries()]
        .map(([key, count]) => ({ key, count, label: key === '' ? t('filter.noExtension') : `.${key}` }))
        .sort((left, right) => {
          if (right.count !== left.count) return right.count - left.count
          if (left.key === '') return 1
          if (right.key === '') return -1
          return left.key.localeCompare(right.key)
        })
      const filteredAssets = assets.filter(asset => (
        (category === 'all' || asset.kind === category)
        && (extension === null || asset.extension === extension)
      ))
      React.useEffect(() => {
        if (category !== 'all' && !categories.includes(category)) setCategory('all')
      }, [category, categories])
      React.useEffect(() => {
        if (extension !== null && !extensions.some(item => item.key === extension)) setExtension(null)
      }, [extension, extensions])
      const chooseCategory = (next) => {
        if (next === category) return
        setCategory(next)
        setExtension(null)
      }
      const clearFilters = () => {
        setCategory('all')
        setExtension(null)
      }
      const requestOlder = React.useCallback(() => {
        if (loadingOlder) return
        setLoadFailed(false)
        void Promise.resolve().then(() => loadOlder()).catch(() => { setLoadFailed(true) })
      }, [loadOlder, loadingOlder])

      let content
      if (openState === 'loading' && assets.length === 0) {
        content = h('div', { className: 'dsh-assets-state', role: 'status' }, [
          h('div', { className: 'dsh-assets-spinner', key: 'spinner', 'aria-hidden': true }),
          h('p', { className: 'dsh-assets-stateText', key: 'text' }, t('loading')),
        ])
      } else if (openState === 'error' && assets.length === 0) {
        content = h('div', { className: 'dsh-assets-state', role: 'alert' }, [
          h('p', { className: 'dsh-assets-stateTitle', key: 'title' }, t('loadError')),
          typeof openError?.message === 'string' && openError.message !== ''
            ? h('p', { className: 'dsh-assets-stateText', key: 'message' }, openError.message)
            : null,
          h('p', { className: 'dsh-assets-stateText', key: 'hint' }, t('openErrorHint')),
        ])
      } else if (assets.length === 0) {
        content = h(EmptyState, {
          t,
          hasMore,
          loadingOlder,
          olderFailed,
          onLoadOlder: requestOlder,
          running,
        })
      } else if (filteredAssets.length === 0) {
        content = h(FilterEmpty, { t })
      } else {
        content = h('div', { className: 'dsh-assets-list' },
          filteredAssets.map((asset, index) => h(AssetCard, {
            key: asset.path,
            asset,
            index,
            latest: asset === assets[0],
            cwd,
            sessionId,
            useResource,
            canOpen,
            openAsset,
            capabilities,
            t,
          })))
      }

      return h('div', {
        className: 'dsh-assets-root',
        'data-conversation-composer-overlay': '',
      }, h('div', {
        className: 'dsh-assets-scroll',
        role: 'region',
        'aria-label': t('view.title'),
        tabIndex: 0,
      }, h('div', { className: 'dsh-assets-inner' }, [
        h('header', { className: 'dsh-assets-hero', key: 'hero' }, [
          h('div', { className: 'dsh-assets-eyebrowRow', key: 'top' }, [
            h('div', { className: 'dsh-assets-eyebrow', key: 'eyebrow' }, [
              h('span', { key: 'dot', className: 'dsh-assets-eyebrowDot' }),
              h('span', { key: 'label' }, t('view.eyebrow')),
            ]),
            running
              ? h('span', { className: 'dsh-assets-live', key: 'running' }, [
                h('span', { key: 'spinner', className: 'dsh-assets-spinner', 'aria-hidden': true }),
                h('span', { key: 'label' }, t('running')),
              ])
              : null,
          ]),
          h('h1', { className: 'dsh-assets-title', key: 'title' }, t('view.title')),
          h('p', { className: 'dsh-assets-subtitle', key: 'subtitle' }, t('view.subtitle')),
          h('div', { className: 'dsh-assets-summary', key: 'summary' }, [
            h('span', { key: 'assets' }, [
              h('strong', { key: 'n' }, String(assets.length)),
              ` ${countLabel(assets.length, 'assetsCountOne', 'assetsCount', t, false)}`,
            ]),
            deliveredCount > 0
              ? h(React.Fragment, { key: 'delivered' }, [
                h('span', { key: 'sep', className: 'dsh-assets-summaryDot' }, '·'),
                h('span', { key: 'count', className: 'dsh-assets-summaryDelivered' },
                  `${deliveredCount} ${countLabel(deliveredCount, 'deliveredCountOne', 'deliveredCount', t, false)}`),
              ])
              : null,
            latestTime !== null
              ? h(React.Fragment, { key: 'latest' }, [
                h('span', { key: 'sep', className: 'dsh-assets-summaryDot' }, '·'),
                h('span', { key: 'time' }, t('latestAt', { time: formatDateTime(latestTime) })),
              ])
              : null,
          ]),
        ]),
        assets.length > 0
          ? h(FilterBar, {
            key: 'filters',
            t,
            categories,
            category,
            categoryCounts,
            total: assets.length,
            extensions,
            extension,
            extensionCounts,
            scopeTotal: scopeAssets.length,
            filteredCount: filteredAssets.length,
            onCategory: chooseCategory,
            onExtension: setExtension,
            onClear: clearFilters,
          })
          : null,
        content,
        h('footer', { className: 'dsh-assets-footer', key: 'footer' }, [
          h('span', { key: 'note', className: 'dsh-assets-footNote' }, t('olderNote')),
          assets.length > 0 && (hasMore || olderFailed)
            ? h('div', { key: 'older', className: 'dsh-assets-stateActions' }, [
              olderFailed ? h('span', { key: 'error', className: 'dsh-assets-metaWarn' }, t('loadOlderFailed')) : null,
              h('button', {
                key: 'button',
                type: 'button',
                className: 'dsh-assets-loadOlder',
                onClick: requestOlder,
                'aria-disabled': loadingOlder,
              }, loadingOlder ? t('loadingOlder') : olderFailed ? t('retry') : t('loadOlder')),
            ])
            : null,
        ]),
      ])))
    }

    return {
      inject: ['slots', 'locale', 'sessions'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.plugin = 'dsh-assets-view'
          style.textContent = CSS
          document.head.appendChild(style)
          return () => style.remove()
        }, 'dsh-assets-view: styles')

        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dsh-assets-view: dictionaries')
        const t = ctx.locale.bind(NS)
        const sidebarRight = ctx.get('sidebarRight')

        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'assets',
          order: 20,
          locale: NS,
          label: () => t('view.label'),
          inject: (sessionId) => {
            return {
              getEventSource: () => ctx.sessions.binding(sessionId)?.eventSource,
              canOpen: sidebarRight !== undefined && typeof sidebarRight.openResource === 'function',
              openAsset: (path) => {
                if (sidebarRight === undefined || typeof sidebarRight.openResource !== 'function') return false
                try {
                  sidebarRight.openResource(fileAddress(sessionId, path))
                  return true
                } catch {
                  // No registered tab type claims this address; leave the
                  // page usable and let the card report it.
                  return false
                }
              },
              loadOlder: () => {
                const current = ctx.sessions.binding(sessionId)
                if (current === undefined) return Promise.resolve()
                return current.session.loadOlder()
              },
            }
          },
        }, AssetsView))
      },
    }
  },
})

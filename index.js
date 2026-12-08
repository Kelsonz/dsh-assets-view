/**
 * Host half of the Conversation Assets bundle.
 *
 * Provides one small native-action route for the Assets view: copy the file to
 * the macOS pasteboard as a file reference, or reveal it in Finder (or the
 * platform file manager). Every request is loopback-only, same-origin,
 * JSON-media-typed, bounded, and validated against the Session's own recorded
 * asset paths before any native command runs.
 */

import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import { realpath, stat } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve } from 'node:path'

export const name = 'dsh-assets-view'
export const inject = ['webServer', 'sessions', 'connection']

const ACTION_PATH = '/dsh-assets/action'
const CAPABILITIES_PATH = '/dsh-assets/capabilities'
const MAX_BODY_BYTES = 16 * 1024
const COMMAND_TIMEOUT_MS = 10_000
const execFileAsync = promisify(execFile)
const SAVE_TOOLS = new Set(['write', 'edit', 'str_replace_editor'])

/** JXA displays the macOS native share sheet (including AirDrop) at the cursor. */
const SHARE_SCRIPT = `ObjC.import('AppKit')
ObjC.import('Foundation')
function run(argv) {
  if (!argv || argv.length === 0) throw new Error('missing path')
  const app = $.NSApplication.sharedApplication
  app.setActivationPolicy($.NSApplicationActivationPolicyAccessory)
  const mouse = $.NSEvent.mouseLocation
  const window = $.NSWindow.alloc.initWithContentRectStyleMaskBackingDefer(
    $.NSMakeRect(mouse.x, mouse.y, 1, 1),
    $.NSWindowStyleMaskBorderless,
    $.NSBackingStoreBuffered,
    false)
  window.setOpaque(false)
  window.setBackgroundColor($.NSColor.clearColor)
  window.setLevel($.NSFloatingWindowLevel)
  window.makeKeyAndOrderFront(null)
  window.setIgnoresMouseEvents(true)
  const picker = $.NSSharingServicePicker.alloc.initWithItems($([$.NSURL.fileURLWithPath($(argv[0]))]))
  app.activateIgnoringOtherApps(true)
  picker.showRelativeToRectOfViewPreferredEdge($.NSMakeRect(0, 0, 1, 1), window.contentView, $.NSRectEdgeMaxY)
  $.NSTimer.scheduledTimerWithTimeIntervalRepeatsBlock(120, false, function () { app.terminate(null) })
  app.run()
}`

/** JXA writes an actual file reference (public.file-url) so Finder can paste a copy. */
const COPY_SCRIPT = `ObjC.import('AppKit')
function run(argv) {
  if (!argv || argv.length === 0) throw new Error('missing path')
  const pasteboard = $.NSPasteboard.generalPasteboard
  pasteboard.clearContents
  const url = $.NSURL.fileURLWithPath($(argv[0]))
  if (!pasteboard.writeObjects($([url]))) throw new Error('pasteboard write failed')
  return 'ok'
}`

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ACTION_PATH,
    handler: async (request, response) => {
      const rejection = ctx.connection.requestRejection(request)
      if (rejection !== undefined) {
        response.statusCode = rejection
        response.end()
        return
      }
      if ((request.method || 'GET').toUpperCase() !== 'POST') {
        response.setHeader('allow', 'POST')
        return sendJson(response, 405, failureBody('method-not-allowed'))
      }
      if (!isJson(request)) return sendJson(response, 415, failureBody('unsupported-media-type'))

      const text = await readBody(request)
      if (text === null) return sendJson(response, 413, failureBody('payload-too-large'))
      const body = parseBody(text)
      if (body === null) return sendJson(response, 400, failureBody('bad-request'))
      if (body.action !== 'copy' && body.action !== 'reveal' && body.action !== 'share') {
        return sendJson(response, 400, failureBody('bad-request'))
      }

      const session = ctx.sessions.get(body.sessionId)
      if (session === undefined) return sendJson(response, 404, failureBody('unknown-session'))

      const checked = await assetPath(session, body.path)
      if (checked === null) return sendJson(response, 404, failureBody('not-a-file'))

      try {
        if (body.action === 'copy') {
          await copyFile(checked)
        } else if (body.action === 'share') {
          await shareFile(checked)
        } else {
          await revealFile(checked)
        }
        return sendJson(response, 200, { ok: true, action: body.action })
      } catch (error) {
        const code = error instanceof Error && error.message === 'copy-unsupported'
          ? 'copy-unsupported'
          : error instanceof Error && error.message === 'share-unsupported'
            ? 'share-unsupported'
            : 'native-failed'
        return sendJson(response, code === 'native-failed' ? 500 : 501, failureBody(code))
      }
    },
  }), 'dsh-assets-view: native file actions')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: CAPABILITIES_PATH,
    handler: async (request, response) => {
      const rejection = ctx.connection.requestRejection(request)
      if (rejection !== undefined) {
        response.statusCode = rejection
        response.end()
        return
      }
      if ((request.method || 'GET').toUpperCase() !== 'GET') {
        response.setHeader('allow', 'GET')
        return sendJson(response, 405, failureBody('method-not-allowed'))
      }
      const platform = process.platform
      const reveal = platform === 'darwin' || platform === 'win32'
        || (platform === 'linux' && (process.env.DISPLAY !== undefined || process.env.WAYLAND_DISPLAY !== undefined))
      sendJson(response, 200, {
        ok: true,
        platform,
        actions: {
          share: platform === 'darwin',
          copy: platform === 'darwin',
          reveal,
        },
      })
    },
  }), 'dsh-assets-view: native capabilities')
}

function isJson(request) {
  const type = request.headers['content-type']
  if (typeof type !== 'string') return false
  return type.split(';', 1)[0]?.trim().toLowerCase() === 'application/json'
}

async function readBody(request) {
  const length = Number(request.headers['content-length'])
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) return null
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += bytes.byteLength
    if (size > MAX_BODY_BYTES) {
      request.resume()
      return null
    }
    chunks.push(bytes)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

function parseBody(text) {
  let value
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const { sessionId, path, action } = value
  if (typeof sessionId !== 'string' || sessionId === '') return null
  if (typeof path !== 'string' || !isAbsolute(path)) return null
  if (typeof action !== 'string') return null
  return { sessionId, path, action }
}

/** Resolve one file path and prove it belongs to this Session before native use. */
async function assetPath(session, requested) {
  let absolute
  let real
  try {
    absolute = resolve(requested)
    real = await realpath(absolute)
    if (!(await stat(real)).isFile()) return null
  } catch {
    return null
  }
  const cwd = session.header.cwd
  if (typeof cwd === 'string' && cwd !== '') {
    try {
      const root = resolve(cwd)
      const realRoot = await realpath(root)
      if (within(root, absolute) && within(realRoot, real)) return real
    } catch {
      // A missing workspace cannot authorize a path; fall through to events.
    }
  }
  // A presented declaration may point outside the workspace. Scan only then,
  // and accept only append-surface results of save calls (never a read result).
  const saveCalls = new Set()
  for (const event of session.snapshotEvents()) {
    if (event.type === 'tool/call' && SAVE_TOOLS.has(event.data?.name)) {
      saveCalls.add(String(event.data.callId))
      continue
    }
    if (event.type === 'deliverables/presented') {
      for (const file of Array.isArray(event.data.files) ? event.data.files : []) {
        if (typeof file?.path === 'string' && resolve(file.path) === absolute) return real
      }
      continue
    }
    if (event.type === 'tool/result' && event.surfaceOp === 'append'
      && typeof event.data?.meta?.path === 'string'
      && saveCalls.has(String(event.data.message?.source?.callId))
      && resolve(event.data.meta.path) === absolute) return real
  }
  return null
}

function within(root, target) {
  const rel = relative(root, target)
  return rel === '' || (!rel.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`)
    && rel !== '..' && !isAbsolute(rel))
}

async function copyFile(file) {
  if (process.platform !== 'darwin') throw new Error('copy-unsupported')
  await execFileAsync('osascript', ['-l', 'JavaScript', '-e', COPY_SCRIPT, '--', file], {
    timeout: COMMAND_TIMEOUT_MS,
    maxBuffer: 1024 * 1024,
  })
}

async function shareFile(file) {
  if (process.platform !== 'darwin') throw new Error('share-unsupported')
  await new Promise((resolve, reject) => {
    const child = spawn('osascript', ['-l', 'JavaScript', '-e', SHARE_SCRIPT, '--', file], {
      detached: true,
      stdio: 'ignore',
    })
    let settled = false
    const settle = error => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (error === undefined) {
        child.unref()
        resolve()
      } else {
        reject(error)
      }
    }
    let timer
    child.once('error', error => { settle(error) })
    child.once('exit', code => {
      if (code === 0) settle()
      else settle(new Error('native-failed'))
    })
    child.once('spawn', () => {
      // A normal helper lives until the picker closes; an immediate script
      // error exits during this short watch and reaches the route as a failure.
      timer = setTimeout(() => { settle() }, 500)
      timer.unref?.()
    })
  })
}

async function revealFile(file) {
  if (process.platform === 'darwin') {
    await execFileAsync('open', ['-R', file], { timeout: COMMAND_TIMEOUT_MS, maxBuffer: 1024 * 1024 })
    return
  }
  if (process.platform === 'win32') {
    try {
      await execFileAsync('explorer.exe', [`/select,${file}`], {
        timeout: COMMAND_TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
      })
    } catch (error) {
      // Explorer can exit 1 after handing the request to the desktop process.
      if (!(error instanceof Error) || !('code' in error) || error.code !== 1) throw error
    }
    return
  }
  await execFileAsync('xdg-open', [dirname(file)], {
    timeout: COMMAND_TIMEOUT_MS,
    maxBuffer: 1024 * 1024,
  })
}

function sendJson(response, status, body) {
  response.statusCode = status
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(body))
}

function failureBody(code) {
  return { ok: false, error: { code } }
}

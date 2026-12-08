#!/usr/bin/env node
/**
 * Release preflight for the Conversation Assets bundle. No dependencies.
 * Run with: node scripts/check.mjs
 */
import assert from 'node:assert/strict'
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { apply } from '../index.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))

assert.equal(manifest.name, '@local/dsh-assets-view')
assert.equal(manifest.version, '0.3.0')
assert.equal(manifest.type, 'module')
assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(manifest.dsh.client.platform, 'web')
assert.ok(manifest.files.includes('README.md'))
assert.ok(manifest.files.includes('LICENSE'))
assert.ok(manifest.files.includes('CHANGELOG.md'))
assert.ok(manifest.files.includes('SECURITY.md'))
assert.ok(manifest.files.includes('scripts'))

for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE', 'CHANGELOG.md', 'SECURITY.md']) {
  assert.ok(existsSync(join(root, file)), `missing ${file}`)
}
for (const locale of ['zh', 'en']) {
  const data = JSON.parse(await readFile(join(root, 'locale', `${locale}.json`), 'utf8'))
  assert.ok(data.meta.title, `${locale} title`)
  assert.ok(data.meta.description, `${locale} description`)
}

const client = await readFile(join(root, 'client.js'), 'utf8')
assert.match(client, /conversation\.view/)
assert.match(client, /dsh-resource:\/\/file\/session\//)
assert.match(client, /dsh-assets\/capabilities/)
assert.match(client, /fallbackCopyText/)
assert.doesNotMatch(client, /\/Users\/kelsonz/)
assert.doesNotMatch(client, /node_modules/)
assert.doesNotMatch(client, /VersionRow|versionTimeline|latestVersion/)

const host = await readFile(join(root, 'index.js'), 'utf8')
assert.match(host, /dsh-assets\/action/)
assert.match(host, /dsh-assets\/capabilities/)
assert.match(host, /connection\.requestRejection/)
assert.match(host, /execFile/)
assert.match(host, /SHARE_SCRIPT/)
assert.doesNotMatch(host, /orderFrontRegardless/)
assert.doesNotMatch(host, /child_process\.exec\(/)

// Exercise the two routes without any native action.
const routes = new Map()
const temp = await mkdtemp(join(tmpdir(), 'dsh-assets-check-'))
const file = join(temp, 'sample.md')
await writeFile(file, '# sample\n')
const session = { header: { cwd: temp }, snapshotEvents: () => [] }
apply({
  effect(fn) { fn() },
  connection: { requestRejection() { return undefined } },
  sessions: { get(id) { return id === 'session-check' ? session : undefined } },
  webServer: { register(definition) { routes.set(definition.path, definition.handler) } },
})
assert.ok(routes.has('/dsh-assets/action'))
assert.ok(routes.has('/dsh-assets/capabilities'))

function request({ method = 'GET', body = '', headers = {} } = {}) {
  return {
    method,
    headers: {
      host: '127.0.0.1:62017',
      origin: 'http://127.0.0.1:62017',
      'content-type': 'application/json',
      ...headers,
    },
    resume() {},
    async *[Symbol.asyncIterator]() { if (body !== '') yield Buffer.from(body) },
  }
}
function response() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) { this.headers[key] = value },
    end(body = '') { this.body = body },
  }
}
async function call(path, options) {
  const res = response()
  await routes.get(path)(request(options), res)
  let json = null
  try { json = JSON.parse(res.body) } catch {}
  return { status: res.statusCode, json, headers: res.headers }
}

assert.equal((await call('/dsh-assets/capabilities', { method: 'POST' })).status, 405)
assert.equal((await call('/dsh-assets/action', { method: 'GET' })).status, 405)
assert.equal((await call('/dsh-assets/action', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' })).status, 415)
assert.equal((await call('/dsh-assets/action', { method: 'POST', body: '{}' })).status, 400)

const originalPlatform = Object.getOwnPropertyDescriptor(process, 'platform')
const originalDisplay = process.env.DISPLAY
async function withPlatform(platform, display, fn) {
  Object.defineProperty(process, 'platform', { value: platform, configurable: true })
  if (display === undefined) delete process.env.DISPLAY
  else process.env.DISPLAY = display
  try { await fn() } finally {
    Object.defineProperty(process, 'platform', originalPlatform)
    if (originalDisplay === undefined) delete process.env.DISPLAY
    else process.env.DISPLAY = originalDisplay
  }
}

await withPlatform('darwin', undefined, async () => {
  const result = await call('/dsh-assets/capabilities', { method: 'GET' })
  assert.equal(result.status, 200)
  assert.deepEqual(result.json.actions, { share: true, copy: true, reveal: true })
})
await withPlatform('win32', undefined, async () => {
  const result = await call('/dsh-assets/capabilities', { method: 'GET' })
  assert.deepEqual(result.json.actions, { share: false, copy: false, reveal: true })
})
await withPlatform('linux', undefined, async () => {
  const result = await call('/dsh-assets/capabilities', { method: 'GET' })
  assert.deepEqual(result.json.actions, { share: false, copy: false, reveal: false })
})
await withPlatform('linux', ':0', async () => {
  const result = await call('/dsh-assets/capabilities', { method: 'GET' })
  assert.deepEqual(result.json.actions, { share: false, copy: false, reveal: true })
})

await withPlatform('linux', ':0', async () => {
  const valid = JSON.stringify({ sessionId: 'session-check', path: file, action: 'copy' })
  const unsupported = await call('/dsh-assets/action', { method: 'POST', body: valid })
  assert.equal(unsupported.status, 501)
  assert.equal(unsupported.json.error.code, 'copy-unsupported')
  const outside = JSON.stringify({ sessionId: 'session-check', path: '/etc/hosts', action: 'reveal' })
  const missing = await call('/dsh-assets/action', { method: 'POST', body: outside })
  assert.equal(missing.status, 404)
  assert.equal(missing.json.error.code, 'not-a-file')
})

await rm(temp, { recursive: true, force: true })
console.log('assets-view preflight: ok')

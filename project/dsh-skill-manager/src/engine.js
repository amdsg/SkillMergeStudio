import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const STARTUP_TIMEOUT_MS = 30_000
const MAX_REQUEST_BYTES = 5 * 1024 * 1024
const MAX_RESPONSE_BYTES = 100 * 1024 * 1024
const moduleDirectory = path.dirname(fileURLToPath(import.meta.url))

function resolveDshHome() {
  const configured = process.env.DSH_HOME
  return configured?.trim() ? configured.trim() : path.join(os.homedir(), '.dsh')
}

function resolveEngineRoot() {
  const packaged = path.join(moduleDirectory, '..', '.engine-bundle')
  if (fs.existsSync(path.join(packaged, 'skillmerge', '__main__.py'))) return packaged

  const vendored = path.join(moduleDirectory, '..', 'engine-source')
  if (fs.existsSync(path.join(vendored, 'skillmerge', '__main__.py'))) return vendored

  const checkout = path.resolve(moduleDirectory, '..', '..')
  if (fs.existsSync(path.join(checkout, 'skillmerge', '__main__.py'))) return checkout
  throw new Error('SkillMergeStudio engine files are missing; install the packaged DSH plugin build')
}

function readPort(dataDirectory) {
  let contents
  try {
    contents = fs.readFileSync(path.join(dataDirectory, 'port.txt'), 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return 0
    throw error
  }
  const value = contents.match(/^port=(\d+)$/m)?.[1]
  const port = Number(value)
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : 0
}

async function readRequestBody(request) {
  const declaredLength = Number(request.headers?.['content-length'] ?? 0)
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    throw Object.assign(new Error('Request body exceeds the 5 MiB limit'), { status: 413 })
  }
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += bytes.length
    if (size > MAX_REQUEST_BYTES) {
      throw Object.assign(new Error('Request body exceeds the 5 MiB limit'), { status: 413 })
    }
    chunks.push(bytes)
  }
  return Buffer.concat(chunks)
}

function sendJson(response, status, data) {
  const body = Buffer.from(JSON.stringify(data))
  response.writeHead(status, {
    'cache-control': 'no-store',
    'content-length': body.length,
    'content-type': 'application/json; charset=utf-8',
  })
  response.end(body)
}

export class SkillMergeEngine {
  #logger
  #dataDirectory
  #pythonPath
  #engineRoot
  #child
  #startPromise
  #baseUrl
  #cookie
  #ownedProcess = false
  #output = ''

  constructor({ logger = console, dataDirectory = path.join(resolveDshHome(), 'data', 'skillmerge-studio'), pythonPath, engineRoot } = {}) {
    this.#logger = logger
    this.#dataDirectory = path.resolve(dataDirectory)
    this.#pythonPath = pythonPath || process.env.SKILLMERGE_PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
    this.#engineRoot = engineRoot
  }

  async #connect(port) {
    const baseUrl = `http://127.0.0.1:${port}`
    const response = await fetch(`${baseUrl}/`, { redirect: 'error', signal: AbortSignal.timeout(1500) })
    if (!response.ok) throw new Error(`Engine bootstrap failed with HTTP ${response.status}`)
    const cookie = response.headers.get('set-cookie')?.split(';', 1)[0]
    if (!cookie) throw new Error('Engine did not issue its local session cookie')
    this.#baseUrl = baseUrl
    this.#cookie = cookie
  }

  async #start() {
    fs.mkdirSync(this.#dataDirectory, { recursive: true, mode: 0o700 })
    const previousPort = readPort(this.#dataDirectory)
    if (previousPort) {
      try {
        await this.#connect(previousPort)
        this.#logger.info?.('dsh-skill-manager: attached to the existing SkillMergeStudio engine')
        return
      } catch {
        this.#baseUrl = undefined
        this.#cookie = undefined
      }
    }

    const engineRoot = this.#engineRoot ?? resolveEngineRoot()
    const args = [
      '-m', 'skillmerge', 'serve',
      '--host', '127.0.0.1',
      '--port', '0',
      '--data-dir', this.#dataDirectory,
    ]
    const child = spawn(this.#pythonPath, args, {
      cwd: engineRoot,
      env: { ...process.env, PYTHONUNBUFFERED: '1', SKILLMERGE_DATA_DIR: this.#dataDirectory },
      stdio: ['ignore', 'ignore', 'pipe'],
      windowsHide: true,
    })
    this.#child = child
    this.#ownedProcess = true
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', chunk => {
      this.#output = `${this.#output}${chunk}`.slice(-8000)
    })
    child.on('error', error => {
      this.#logger.error?.('dsh-skill-manager: Python engine process failed', error)
    })
    child.on('exit', (code, signal) => {
      if (code === 0) this.#ownedProcess = false
      if (this.#child === child) {
        this.#child = undefined
        this.#baseUrl = undefined
        this.#cookie = undefined
      }
      if (code !== 0 && signal !== 'SIGTERM') {
        this.#logger.error?.(`dsh-skill-manager: Python engine exited (${code ?? signal ?? 'unknown'}): ${this.#output}`)
      }
    })

    const deadline = Date.now() + STARTUP_TIMEOUT_MS
    let lastError
    while (Date.now() < deadline) {
      if (child.exitCode !== null) {
        if (child.exitCode === 0) {
          const port = readPort(this.#dataDirectory)
          if (port) {
            try {
              await this.#connect(port)
              this.#logger.info?.('dsh-skill-manager: attached to the existing SkillMergeStudio engine')
              return
            } catch (error) {
              lastError = error
            }
          }
        }
        throw new Error(`SkillMergeStudio engine exited before becoming ready. ${this.#output.trim()}`)
      }
      const port = readPort(this.#dataDirectory)
      if (port) {
        try {
          await this.#connect(port)
          this.#logger.info?.('dsh-skill-manager: SkillMergeStudio engine is ready')
          return
        } catch (error) {
          lastError = error
        }
      }
      await delay(120)
    }
    throw new Error(`Timed out starting SkillMergeStudio engine${lastError ? `: ${lastError.message}` : ''}`)
  }

  async ensureReady() {
    if (this.#baseUrl && this.#cookie) return
    if (!this.#startPromise) {
      this.#startPromise = this.#start().catch(error => {
        this.#startPromise = undefined
        if (this.#ownedProcess) void this.close()
        throw error
      })
    }
    return this.#startPromise
  }

  async proxy(request, response, pathname) {
    const url = new URL(request.url ?? '/', 'http://localhost')
    const enginePath = pathname.replace(/^\/engine/, '') || '/'
    if (!/^\/api\/(?:health|skills(?:\/[^/]+)?|categories|platforms|scan|preview|merge|export|jobs(?:\/[^/]+)?|history|artifacts\/[^/]+\/download)$/.test(enginePath)) {
      return sendJson(response, 404, { error: 'SkillMergeStudio API route not found' })
    }
    const method = String(request.method ?? 'GET').toUpperCase()
    if (!['GET', 'POST'].includes(method)) return sendJson(response, 405, { error: 'Method not allowed' })

    try {
      await this.ensureReady()
      const body = method === 'POST' ? await readRequestBody(request) : undefined
      const upstreamUrl = new URL(enginePath + url.search, this.#baseUrl)
      const headers = {
        cookie: this.#cookie,
        origin: this.#baseUrl,
        'x-skillmerge': '1',
      }
      if (body !== undefined) {
        headers['content-type'] = 'application/json'
        headers['content-length'] = String(body.length)
      }
      const upstream = await fetch(upstreamUrl, {
        method,
        headers,
        ...(body === undefined ? {} : { body }),
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(120_000),
      })
      const bytes = Buffer.from(await upstream.arrayBuffer())
      if (bytes.length > MAX_RESPONSE_BYTES) {
        return sendJson(response, 502, { error: 'SkillMergeStudio response exceeds the 100 MiB limit' })
      }
      const responseHeaders = {
        'cache-control': 'no-store',
        'content-length': bytes.length,
      }
      const contentType = upstream.headers.get('content-type')
      const disposition = upstream.headers.get('content-disposition')
      if (contentType) responseHeaders['content-type'] = contentType
      if (disposition) responseHeaders['content-disposition'] = disposition
      response.writeHead(upstream.status, responseHeaders)
      response.end(bytes)
    } catch (error) {
      this.#logger.error?.('dsh-skill-manager: engine request failed', error)
      sendJson(response, error.status ?? 503, {
        error: error.status ? error.message : 'SkillMergeStudio engine is unavailable. Check that Python 3.9+ is installed.',
      })
    }
  }

  async close() {
    const child = this.#child
    this.#child = undefined
    this.#baseUrl = undefined
    this.#cookie = undefined
    this.#startPromise = undefined
    if (!child || !this.#ownedProcess || child.exitCode !== null) return
    this.#ownedProcess = false
    child.kill('SIGTERM')
    await Promise.race([
      new Promise(resolve => child.once('exit', resolve)),
      delay(3000).then(() => {
        if (child.exitCode === null) child.kill('SIGKILL')
      }),
    ])
  }
}

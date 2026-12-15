import { InvalidInputError, NotFoundError } from './store.js'

const PREFIX = '/api/dsh-skill-manager'
const MAX_BODY_BYTES = 2 * 1024 * 1024

function send(res, status, payload) {
  const body = payload === undefined ? '' : JSON.stringify(payload)
  const headers = {
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  }
  if (payload !== undefined) headers['content-type'] = 'application/json; charset=utf-8'
  res.writeHead(status, headers)
  res.end(body)
}

async function readJson(req) {
  const declaredLength = Number(req.headers?.['content-length'] ?? 0)
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw Object.assign(new InvalidInputError('request body is too large'), { status: 413 })
  }
  const chunks = []
  let length = 0
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    length += bytes.length
    if (length > MAX_BODY_BYTES) {
      throw Object.assign(new InvalidInputError('request body is too large'), { status: 413 })
    }
    chunks.push(bytes)
  }
  if (length === 0) throw new InvalidInputError('request body is required')
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new InvalidInputError('request body must be valid JSON')
  }
}

function routeParts(url) {
  const marker = url.pathname.indexOf(PREFIX)
  const pathname = marker >= 0 ? url.pathname.slice(marker + PREFIX.length) : url.pathname
  try {
    return pathname.split('/').filter(Boolean).map(part => decodeURIComponent(part))
  } catch {
    throw new InvalidInputError('invalid URL path')
  }
}

export function createApiHandler({ store, engine, logger = console }) {
  return async function handle(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const method = String(req.method ?? 'GET').toUpperCase()
      const marker = url.pathname.indexOf(PREFIX)
      const pathname = marker >= 0 ? url.pathname.slice(marker + PREFIX.length) : url.pathname
      if (pathname.startsWith('/engine/')) {
        return await engine.proxy(req, res, pathname)
      }
      const parts = routeParts(url)

      if (parts.length === 1 && parts[0] === 'catalog' && method === 'GET') {
        return send(res, 200, await store.snapshot())
      }
      if (parts.length === 1 && parts[0] === 'import' && method === 'POST') {
        return send(res, 200, await store.importRecords(await readJson(req)))
      }

      if (parts.length === 1 && parts[0] === 'skills' && method === 'POST') {
        return send(res, 201, { skill: await store.createSkill(await readJson(req)) })
      }
      if (parts.length === 2 && parts[0] === 'skills' && method === 'PUT') {
        return send(res, 200, { skill: await store.updateSkill(parts[1], await readJson(req)) })
      }
      if (parts.length === 2 && parts[0] === 'skills' && method === 'DELETE') {
        await store.deleteSkill(parts[1])
        return send(res, 200, { ok: true })
      }

      if (parts.length === 1 && parts[0] === 'plugins' && method === 'POST') {
        return send(res, 201, { plugin: await store.createPlugin(await readJson(req)) })
      }
      if (parts.length === 2 && parts[0] === 'plugins' && method === 'PUT') {
        return send(res, 200, { plugin: await store.updatePlugin(parts[1], await readJson(req)) })
      }
      if (parts.length === 2 && parts[0] === 'plugins' && method === 'DELETE') {
        await store.deletePlugin(parts[1])
        return send(res, 200, { ok: true })
      }

      return send(res, 404, { error: 'route not found' })
    } catch (error) {
      if (error instanceof InvalidInputError) {
        return send(res, error.status ?? 400, { error: error.message })
      }
      if (error instanceof NotFoundError) return send(res, 404, { error: error.message })
      logger.error?.('dsh-skill-manager request failed', error)
      return send(res, 500, { error: 'Skill Manager could not complete the request' })
    }
  }
}

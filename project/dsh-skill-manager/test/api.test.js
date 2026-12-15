import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import { createApiHandler } from '../src/api.js'
import { CatalogStore } from '../src/store.js'

function setup(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-manager-api-'))
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))
  const store = new CatalogStore({ directory })
  const handler = createApiHandler({ store, logger: { error() {} } })
  return async (method, url, body = undefined) => {
    const request = Readable.from(body === undefined ? [] : [Buffer.from(body)])
    request.method = method
    request.url = url
    request.headers = {}
    let status
    let responseBody
    const response = {
      writeHead(value) { status = value },
      end(value) { responseBody = value },
    }
    await handler(request, response)
    return { status, body: responseBody ? JSON.parse(responseBody) : undefined }
  }
}

test('exposes authenticated host routes for catalog CRUD', async t => {
  const request = setup(t)
  const created = await request('POST', '/api/dsh-skill-manager/skills', JSON.stringify({
    name: 'Summarize',
    content: '# Summarize',
  }))

  assert.equal(created.status, 201)
  assert.equal(created.body.skill.name, 'Summarize')

  const catalog = await request('GET', '/api/dsh-skill-manager/catalog')
  assert.equal(catalog.status, 200)
  assert.equal(catalog.body.skills.length, 1)

  const deleted = await request('DELETE', `/api/dsh-skill-manager/skills/${created.body.skill.id}`)
  assert.equal(deleted.status, 200)
  assert.equal(deleted.body.ok, true)
})

test('returns client errors for malformed JSON and unknown routes', async t => {
  const request = setup(t)
  const malformed = await request('POST', '/api/dsh-skill-manager/skills', '{')
  const missing = await request('GET', '/api/dsh-skill-manager/missing')

  assert.equal(malformed.status, 400)
  assert.equal(missing.status, 404)
})

test('imports backups atomically', async t => {
  const request = setup(t)
  const invalid = await request('POST', '/api/dsh-skill-manager/import', JSON.stringify({
    formatVersion: 1,
    skills: [{ name: 'Valid skill', content: '# Valid' }],
    plugins: [{ name: 'Invalid plugin', source: 'javascript:alert(1)' }],
  }))
  const afterFailure = await request('GET', '/api/dsh-skill-manager/catalog')

  assert.equal(invalid.status, 400)
  assert.equal(afterFailure.body.skills.length, 0)

  const imported = await request('POST', '/api/dsh-skill-manager/import', JSON.stringify({
    formatVersion: 1,
    skills: [{ name: 'Valid skill', content: '# Valid' }],
    plugins: [],
  }))
  assert.equal(imported.status, 200)
  assert.equal(imported.body.skills.length, 1)
})

test('routes SkillMergeStudio API requests through the supervised engine', async t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-manager-api-'))
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))
  const calls = []
  const engine = {
    async proxy(request, response, pathname) {
      calls.push({ method: request.method, pathname })
      response.writeHead(200)
      response.end('engine response')
    },
  }
  const handler = createApiHandler({
    store: new CatalogStore({ directory }),
    engine,
    logger: { error() {} },
  })
  const request = Readable.from([])
  request.method = 'GET'
  request.url = '/api/dsh-skill-manager/engine/api/health'
  request.headers = {}
  let responseBody
  await handler(request, { writeHead() {}, end(value) { responseBody = value } })

  assert.equal(responseBody, 'engine response')
  assert.deepEqual(calls, [{ method: 'GET', pathname: '/engine/api/health' }])
})

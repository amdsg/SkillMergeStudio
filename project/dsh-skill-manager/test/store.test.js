import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { CatalogStore, InvalidInputError, NotFoundError, resolveDataDirectory } from '../src/store.js'

function temporaryStore(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-manager-'))
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))
  return new CatalogStore({ directory })
}

test('stores and updates skills and plugin references', async t => {
  const store = temporaryStore(t)
  const skill = await store.createSkill({
    name: 'Review code',
    summary: 'A focused review checklist',
    content: '# Review',
    tags: ['review', 'code'],
  })
  const updated = await store.updateSkill(skill.id, { ...skill, enabled: false })
  const plugin = await store.createPlugin({
    name: 'Example plugin',
    source: 'https://example.com/plugin',
    status: 'review',
  })

  assert.equal(updated.enabled, false)
  assert.equal((await store.snapshot()).skills[0].name, 'Review code')
  assert.equal((await store.snapshot()).plugins[0].id, plugin.id)
  await store.deleteSkill(skill.id)
  assert.equal((await store.snapshot()).skills.length, 0)
})

test('rejects invalid input and missing records', async t => {
  const store = temporaryStore(t)

  await assert.rejects(() => store.createSkill({ name: '', content: '' }), InvalidInputError)
  await assert.rejects(() => store.createPlugin({ name: 'Bad URL', source: 'file:///tmp/x' }), InvalidInputError)
  await assert.rejects(() => store.deletePlugin('missing'), NotFoundError)
})

test('uses DSH_HOME when resolving the dedicated data directory', () => {
  assert.equal(
    resolveDataDirectory({ DSH_HOME: '/tmp/dsh-home' }, '/home/user'),
    path.join('/tmp/dsh-home', 'data', 'dsh-skill-manager'),
  )
})

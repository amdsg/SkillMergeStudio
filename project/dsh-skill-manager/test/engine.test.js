import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { SkillMergeEngine } from '../src/engine.js'

async function request(engine, method, pathname, payload = undefined) {
  const body = payload === undefined ? undefined : Buffer.from(JSON.stringify(payload))
  const req = Readable.from(body === undefined ? [] : [body])
  req.method = method
  req.url = `/api/dsh-skill-manager/engine${pathname}`
  req.headers = body === undefined ? {} : { 'content-length': String(body.length) }
  let status
  let responseBody
  await engine.proxy(req, {
    writeHead(code) { status = code },
    end(value) { responseBody = value },
  }, `/engine${new URL(pathname, 'http://localhost').pathname}`)
  return {
    status,
    body: Buffer.isBuffer(responseBody) ? responseBody : Buffer.from(responseBody ?? ''),
  }
}

async function waitForJob(engine, id) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const response = await request(engine, 'GET', `/api/jobs/${id}`)
    assert.equal(response.status, 200)
    const job = JSON.parse(response.body).data
    if (job.status === 'succeeded') return job.result
    if (job.status === 'failed') throw new Error(JSON.stringify(job.error))
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error('SkillMergeStudio job timed out')
}

test('runs the SkillMergeStudio scan-to-DeepSeek-export flow inside the DSH plugin', async t => {
  const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-merge-engine-'))
  const skillsDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-merge-fixture-'))
  const pluginRoot = fileURLToPath(new URL('..', import.meta.url))
  const vendoredEngineRoot = path.join(pluginRoot, 'engine-source')
  const engineRoot = fs.existsSync(path.join(vendoredEngineRoot, 'skillmerge', '__main__.py'))
    ? vendoredEngineRoot
    : path.resolve(pluginRoot, '..')
  const engine = new SkillMergeEngine({
    dataDirectory,
    engineRoot,
  })
  t.after(async () => {
    await engine.close()
    fs.rmSync(dataDirectory, { recursive: true, force: true })
    fs.rmSync(skillsDirectory, { recursive: true, force: true })
  })

  for (const [directory, title, body] of [
    ['skill-a', 'Planning', 'Turn goals into an ordered checklist.'],
    ['skill-b', 'Research', 'Gather evidence and summarize findings.'],
  ]) {
    const skillDirectory = path.join(skillsDirectory, directory)
    fs.mkdirSync(skillDirectory, { recursive: true })
    fs.writeFileSync(
      path.join(skillDirectory, 'SKILL.md'),
      `---\nname: ${directory}\ndescription: Test skill for ${directory}\n---\n\n# ${title}\n\n${body}\n`,
    )
  }

  const healthResponse = await request(engine, 'GET', '/api/health')
  assert.equal(healthResponse.status, 200)
  const payload = JSON.parse(healthResponse.body)
  assert.equal(payload.ok, true)
  assert.equal(payload.data.db, 'ok')

  const scanResponse = await request(engine, 'POST', '/api/scan', { roots: [skillsDirectory], depth: 10 })
  assert.equal(scanResponse.status, 202)
  const scanJob = JSON.parse(scanResponse.body).data
  await waitForJob(engine, scanJob.job_id)

  const listResponse = await request(engine, 'GET', '/api/skills?limit=20')
  assert.equal(listResponse.status, 200, listResponse.body.toString())
  const skills = JSON.parse(listResponse.body).data?.items
  assert.ok(Array.isArray(skills), listResponse.body.toString())
  assert.equal(skills.length, 2)

  const mergeInput = {
    sources: skills.map(skill => skill.id),
    name: 'dsh-combined-skills',
    strategy: 'keep-all',
    platform: 'generic',
  }
  const previewResponse = await request(engine, 'POST', '/api/preview', mergeInput)
  assert.equal(previewResponse.status, 200)
  assert.equal(JSON.parse(previewResponse.body).data.plan_summary.sources_count, 2)

  const mergeResponse = await request(engine, 'POST', '/api/merge', mergeInput)
  assert.equal(mergeResponse.status, 202)
  const mergeResult = await waitForJob(engine, JSON.parse(mergeResponse.body).data.job_id)
  assert.ok(mergeResult.artifact_id)

  const exportResponse = await request(engine, 'POST', '/api/export', {
    artifact_id: mergeResult.artifact_id,
    platform: 'prompt-only',
    mode: 'download',
    profile: 'deepseek',
    length_mode: 'compact',
  })
  assert.equal(exportResponse.status, 202)
  const exportResult = await waitForJob(engine, JSON.parse(exportResponse.body).data.job_id)
  assert.equal(exportResult.platform, 'prompt-only')
  assert.equal(exportResult.profile, 'deepseek')

  const download = await request(engine, 'GET', `/api/artifacts/${exportResult.artifact_id}/download`)
  assert.equal(download.status, 200)
  assert.equal(download.body.subarray(0, 2).toString('ascii'), 'PK')
})

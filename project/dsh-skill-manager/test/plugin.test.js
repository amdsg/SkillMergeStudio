import assert from 'node:assert/strict'
import test from 'node:test'
import { apply, name, version } from '../index.js'

test('registers the authenticated DSH route and closes the engine on unload', () => {
  const registrations = []
  let cleanup
  const webServer = {
    register(route) {
      registrations.push(route)
      return () => {}
    },
  }
  const ctx = {
    logger: { info() {}, error() {} },
    inject(services, callback) {
      assert.deepEqual(services, ['webServer'])
      callback({
        webServer,
        effect(effect) { effect() },
      })
    },
    effect(effect) {
      cleanup = effect()
    },
  }

  apply(ctx, { pythonPath: 'python3' })

  assert.equal(name, 'dsh-skill-manager')
  assert.match(version, /^\d+\.\d+\.\d+$/)
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].path, '/api/dsh-skill-manager')
  assert.equal(registrations[0].auth, 'required')
  assert.equal(typeof registrations[0].handler, 'function')
  assert.equal(typeof cleanup, 'function')
  cleanup()
})

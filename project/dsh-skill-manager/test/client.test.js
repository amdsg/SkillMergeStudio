import assert from 'node:assert/strict'
import test from 'node:test'

test('registers a DSH settings section using the host client loader', async () => {
  let descriptor
  const registrations = []
  const React = {
    Fragment: Symbol('Fragment'),
    createElement: (type, props, ...children) => ({ type, props, children }),
  }
  globalThis.window = {
    __ModuleLoader__: {
      load(value) {
        descriptor = value
      },
    },
  }
  globalThis.document = {
    createElement: () => ({ setAttribute() {}, remove() {} }),
    head: { appendChild() {} },
  }

  await import(`../client.js?test=${Date.now()}`)
  const extension = descriptor.factory(name => {
    assert.equal(name, 'react')
    return React
  })
  const ctx = {
    locale: {
      bind: () => key => key,
      register: () => {},
    },
    effect: effect => effect(),
    slots: {
      inject(name, register) {
        assert.equal(name, 'settings.section')
        register()
      },
      register(definition, render) {
        registrations.push({ definition, render })
        return () => {}
      },
    },
  }

  extension.apply(ctx)

  assert.equal(extension.name, 'dsh-skill-manager')
  assert.deepEqual(extension.inject, ['slots', 'locale'])
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].definition.id, 'dsh-skill-manager')
  assert.equal(registrations[0].definition.label(), 'nav')
  assert.ok(registrations[0].render())
})

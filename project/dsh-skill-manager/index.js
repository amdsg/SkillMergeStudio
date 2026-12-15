import { createApiHandler } from './src/api.js'
import { SkillMergeEngine } from './src/engine.js'
import { CatalogStore } from './src/store.js'

export const name = 'dsh-skill-manager'
export const version = '0.1.0'
export const inject = []

export function apply(ctx, config) {
  const logger = ctx.logger ?? console
  const store = new CatalogStore()
  const engine = new SkillMergeEngine({ logger, pythonPath: config?.pythonPath })
  const handler = createApiHandler({ store, engine, logger })

  ctx.inject(['webServer'], scoped => {
    scoped.effect(
      () => scoped.webServer.register({
        kind: 'prefix',
        path: '/api/dsh-skill-manager',
        auth: 'required',
        handler,
      }),
      'dsh-skill-manager: catalog API',
    )
    logger.info?.('dsh-skill-manager: catalog API mounted')
  })
  ctx.effect(() => () => engine.close(), 'dsh-skill-manager: SkillMergeStudio engine')
}

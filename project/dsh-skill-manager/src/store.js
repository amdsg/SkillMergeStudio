import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const FORMAT_VERSION = 1
const MAX_FILE_BYTES = 2 * 1024 * 1024
const MAX_SKILLS = 1000
const MAX_PLUGINS = 1000
const MAX_NAME = 120
const MAX_SUMMARY = 500
const MAX_CONTENT = 100 * 1024
const MAX_TAGS = 12

export class InvalidInputError extends Error {}
export class NotFoundError extends Error {}

export function resolveDataDirectory(env = process.env, homeDirectory = os.homedir()) {
  const configuredHome = typeof env.DSH_HOME === 'string' && env.DSH_HOME.trim() !== ''
    ? env.DSH_HOME.trim()
    : path.join(homeDirectory, '.dsh')
  return path.join(configuredHome, 'data', 'dsh-skill-manager')
}

function requiredText(value, label, maxLength) {
  if (typeof value !== 'string') throw new InvalidInputError(`${label} must be text`)
  const normalized = value.trim()
  if (normalized.length === 0) throw new InvalidInputError(`${label} is required`)
  if (normalized.length > maxLength) throw new InvalidInputError(`${label} is too long`)
  return normalized
}

function optionalText(value, label, maxLength) {
  if (value === undefined) return ''
  if (typeof value !== 'string') throw new InvalidInputError(`${label} must be text`)
  const normalized = value.trim()
  if (normalized.length > maxLength) throw new InvalidInputError(`${label} is too long`)
  return normalized
}

function normalizeTags(value) {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > MAX_TAGS) {
    throw new InvalidInputError(`tags must be an array of at most ${MAX_TAGS} items`)
  }
  const tags = value.map(tag => requiredText(tag, 'tag', 32))
  return [...new Set(tags)]
}

function normalizeSkill(input, previous = undefined) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new InvalidInputError('skill must be an object')
  }
  const merged = { ...previous, ...input }
  if (typeof merged.content !== 'string' || merged.content.trim() === '') {
    throw new InvalidInputError('skill content is required')
  }
  const content = merged.content
  if (content.length > MAX_CONTENT) throw new InvalidInputError('skill content is too long')
  if (merged.enabled !== undefined && typeof merged.enabled !== 'boolean') {
    throw new InvalidInputError('enabled must be a boolean')
  }
  return {
    id: previous?.id ?? randomUUID(),
    name: requiredText(merged.name, 'name', MAX_NAME),
    summary: optionalText(merged.summary, 'summary', MAX_SUMMARY),
    content,
    tags: normalizeTags(merged.tags),
    enabled: merged.enabled === undefined ? true : merged.enabled === true,
    updatedAt: Date.now(),
  }
}

function normalizePlugin(input, previous = undefined) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new InvalidInputError('plugin must be an object')
  }
  const merged = { ...previous, ...input }
  const source = optionalText(merged.source, 'source', 2048)
  if (source !== '') {
    let url
    try {
      url = new URL(source)
    } catch {
      throw new InvalidInputError('source must be an http or https URL')
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new InvalidInputError('source must be an http or https URL')
    }
  }
  const status = merged.status ?? 'saved'
  if (!['saved', 'review'].includes(status)) {
    throw new InvalidInputError('plugin status must be saved or review')
  }
  return {
    id: previous?.id ?? randomUUID(),
    name: requiredText(merged.name, 'name', MAX_NAME),
    summary: optionalText(merged.summary, 'summary', MAX_SUMMARY),
    source,
    status,
    tags: normalizeTags(merged.tags),
    updatedAt: Date.now(),
  }
}

function emptyCatalog() {
  return { formatVersion: FORMAT_VERSION, skills: [], plugins: [] }
}

function assertCatalog(value) {
  if (
    value === null
    || typeof value !== 'object'
    || value.formatVersion !== FORMAT_VERSION
    || !Array.isArray(value.skills)
    || !Array.isArray(value.plugins)
    || value.skills.length > MAX_SKILLS
    || value.plugins.length > MAX_PLUGINS
  ) {
    throw new Error('Skill Manager catalog has an unsupported or invalid format')
  }
  return value
}

export class CatalogStore {
  #directory
  #file
  #queue = Promise.resolve()

  constructor({ directory = resolveDataDirectory() } = {}) {
    this.#directory = path.resolve(directory)
    this.#file = path.join(this.#directory, 'catalog.json')
  }

  #exclusive(task) {
    const result = this.#queue.then(task, task)
    this.#queue = result.catch(() => {})
    return result
  }

  #read() {
    let contents
    try {
      const stat = fs.statSync(this.#file)
      if (stat.size > MAX_FILE_BYTES) throw new Error('Skill Manager catalog exceeds the size limit')
      contents = fs.readFileSync(this.#file, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') return emptyCatalog()
      throw error
    }
    let value
    try {
      value = JSON.parse(contents)
    } catch {
      throw new Error('Skill Manager catalog contains invalid JSON')
    }
    return assertCatalog(value)
  }

  #write(catalog) {
    const contents = JSON.stringify(catalog, null, 2)
    if (Buffer.byteLength(contents) > MAX_FILE_BYTES) {
      throw new InvalidInputError('catalog size limit reached')
    }
    fs.mkdirSync(this.#directory, { recursive: true, mode: 0o700 })
    const temporary = path.join(this.#directory, `.catalog-${process.pid}-${randomUUID()}.tmp`)
    try {
      fs.writeFileSync(temporary, contents, {
        encoding: 'utf8',
        flag: 'wx',
        mode: 0o600,
      })
      fs.renameSync(temporary, this.#file)
    } finally {
      if (fs.existsSync(temporary)) fs.unlinkSync(temporary)
    }
  }

  snapshot() {
    return this.#exclusive(() => this.#read())
  }

  importRecords(input) {
    return this.#exclusive(() => {
      if (
        input === null
        || typeof input !== 'object'
        || input.formatVersion !== FORMAT_VERSION
        || !Array.isArray(input.skills)
        || !Array.isArray(input.plugins)
      ) {
        throw new InvalidInputError('backup has an unsupported or invalid format')
      }
      const catalog = this.#read()
      if (catalog.skills.length + input.skills.length > MAX_SKILLS) {
        throw new InvalidInputError('skill limit reached')
      }
      if (catalog.plugins.length + input.plugins.length > MAX_PLUGINS) {
        throw new InvalidInputError('plugin limit reached')
      }
      const skills = input.skills.map(item => normalizeSkill(item))
      const plugins = input.plugins.map(item => normalizePlugin(item))
      catalog.skills.unshift(...skills)
      catalog.plugins.unshift(...plugins)
      this.#write(catalog)
      return { skills, plugins }
    })
  }

  createSkill(input) {
    return this.#exclusive(() => {
      const catalog = this.#read()
      if (catalog.skills.length >= MAX_SKILLS) throw new InvalidInputError('skill limit reached')
      const skill = normalizeSkill(input)
      catalog.skills.unshift(skill)
      this.#write(catalog)
      return skill
    })
  }

  updateSkill(id, input) {
    return this.#exclusive(() => {
      const catalog = this.#read()
      const index = catalog.skills.findIndex(item => item.id === id)
      if (index < 0) throw new NotFoundError('skill not found')
      const skill = normalizeSkill(input, catalog.skills[index])
      catalog.skills[index] = skill
      this.#write(catalog)
      return skill
    })
  }

  deleteSkill(id) {
    return this.#exclusive(() => {
      const catalog = this.#read()
      const index = catalog.skills.findIndex(item => item.id === id)
      if (index < 0) throw new NotFoundError('skill not found')
      catalog.skills.splice(index, 1)
      this.#write(catalog)
    })
  }

  createPlugin(input) {
    return this.#exclusive(() => {
      const catalog = this.#read()
      if (catalog.plugins.length >= MAX_PLUGINS) throw new InvalidInputError('plugin limit reached')
      const plugin = normalizePlugin(input)
      catalog.plugins.unshift(plugin)
      this.#write(catalog)
      return plugin
    })
  }

  updatePlugin(id, input) {
    return this.#exclusive(() => {
      const catalog = this.#read()
      const index = catalog.plugins.findIndex(item => item.id === id)
      if (index < 0) throw new NotFoundError('plugin not found')
      const plugin = normalizePlugin(input, catalog.plugins[index])
      catalog.plugins[index] = plugin
      this.#write(catalog)
      return plugin
    })
  }

  deletePlugin(id) {
    return this.#exclusive(() => {
      const catalog = this.#read()
      const index = catalog.plugins.findIndex(item => item.id === id)
      if (index < 0) throw new NotFoundError('plugin not found')
      catalog.plugins.splice(index, 1)
      this.#write(catalog)
    })
  }

}

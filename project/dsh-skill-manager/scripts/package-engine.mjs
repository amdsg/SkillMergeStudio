import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const pluginRoot = fileURLToPath(new URL('../', import.meta.url))
const projectRoot = path.resolve(pluginRoot, '..')
const vendoredEngineRoot = path.join(pluginRoot, 'engine-source')
const sourceRoot = fs.existsSync(path.join(vendoredEngineRoot, 'skillmerge', '__main__.py'))
  ? vendoredEngineRoot
  : projectRoot
const bundleRoot = path.join(pluginRoot, '.engine-bundle')
const sourcePaths = ['skillmerge', 'web', 'platforms']

fs.rmSync(bundleRoot, { recursive: true, force: true })
fs.mkdirSync(bundleRoot, { recursive: true })

for (const relativePath of sourcePaths) {
  const source = path.join(sourceRoot, relativePath)
  const destination = path.join(bundleRoot, relativePath)
  if (!fs.existsSync(source)) throw new Error(`Missing SkillMergeStudio engine source: ${relativePath}`)
  fs.cpSync(source, destination, {
    recursive: true,
    filter: sourcePath => !sourcePath.split(path.sep).some(part => part === '__pycache__' || part === 'data')
      && !sourcePath.endsWith('.pyc'),
  })
}

console.log(`Prepared SkillMergeStudio Python engine at ${path.relative(pluginRoot, bundleRoot)}`)

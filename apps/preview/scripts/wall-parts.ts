// Writes src/front-page/wall-loaders.ts: for every component of the catalogue,
// the script that draws it on the wall of the front page. That is its showcase,
// which can be played with. A component without one shows its card picture.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const source = join(import.meta.dirname, '..', 'src')
const examples = join(source, 'examples')
const showcases = new Map<string, { folder: string; exported: string }>()

for (const folder of readdirSync(examples, { withFileTypes: true })) {
  if (folder.isDirectory() == false) {
    continue
  }

  for (const file of readdirSync(join(examples, folder.name))) {
    if (file.endsWith('-showcase.tsx') == false) {
      continue
    }

    const name = file.slice(0, -'-showcase.tsx'.length)
    const written = readFileSync(join(examples, folder.name, file), 'utf8')
    const afterExport = written.split('export function ')[1]

    if (afterExport == null) {
      continue
    }

    const [exported = ''] = afterExport.split('(')

    if (exported.endsWith('Showcase')) {
      showcases.set(name, { folder: folder.name, exported })
    }
  }
}

const lines = [...showcases]
  .sort(function byName([first], [second]) {
    return first.localeCompare(second)
  })
  .map(function writeLoader([name, { folder, exported }]) {
    return [
      `  async '/components/${name}'() {`,
      `    return (await import('@/examples/${folder}/${name}-showcase'))`,
      `      .${exported}`,
      '  },',
    ].join('\n')
  })

const written = [
  '// Written by scripts/wall-parts.ts. Run it after adding a showcase.',
  "import type { ComponentType } from 'react'",
  '',
  'export const showcaseLoaders: Record<string, () => Promise<ComponentType>> = {',
  ...lines,
  '}',
  '',
].join('\n')

writeFileSync(join(source, 'front-page', 'wall-loaders.ts'), written)
console.log(`${showcases.size} showcases`)

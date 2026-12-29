import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

import { writeAssistantFacts } from './assistant-facts.mjs'

const publicFile = new URL('../public/assistant-facts.json', import.meta.url)

// Node can't open these files by itself, because they import without endings.
async function importFromWebsite(path) {
  const file = fileURLToPath(new URL(`../src/${path}`, import.meta.url))
  const { module } = await runnerImport(file, { configFile: false })

  return module
}

const { componentDocsGroups } = await importFromWebsite('docs/docs-groups.ts')

const facts = writeAssistantFacts(componentDocsGroups)

writeFileSync(publicFile, JSON.stringify(facts))

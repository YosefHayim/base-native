import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

import { writeAssistantFacts } from './assistant-facts.mjs'

const publicFile = new URL('../public/assistant-facts.json', import.meta.url)
const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

// Node can't open these files by itself, because they import without endings.
async function importFromWebsite(path) {
  const { module } = await runnerImport(`${websiteFolder}/${path}`, {
    configFile: false,
    resolve: { alias: { '@': websiteFolder } },
  })

  return module
}

const { componentDocsGroups } = await importFromWebsite(
  'docs/shell/docs-groups.ts',
)

const facts = writeAssistantFacts(componentDocsGroups)

writeFileSync(publicFile, JSON.stringify(facts))

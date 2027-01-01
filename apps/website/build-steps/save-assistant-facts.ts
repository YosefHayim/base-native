import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

import type * as docsGroupsFile from '../src/docs/shell/docs-groups.ts'
import { writeAssistantFacts } from './assistant-facts.ts'

const publicFile = new URL('../public/assistant-facts.json', import.meta.url)
const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

// Node can't open these files by itself, because they import without endings.
async function importFromWebsite<WebsiteModule>(path: string) {
  const { module } = await runnerImport<WebsiteModule>(
    `${websiteFolder}/${path}`,
    {
      configFile: false,
      resolve: { alias: { '@': websiteFolder } },
    },
  )

  return module
}

const { componentDocsGroups } = await importFromWebsite<typeof docsGroupsFile>(
  'docs/shell/docs-groups.ts',
)

const facts = writeAssistantFacts(componentDocsGroups)

writeFileSync(publicFile, JSON.stringify(facts))

import { rmSync, writeFileSync } from 'node:fs'

import {
  listComponentNames,
  listLeftoverPages,
  writeCatalogueFiles,
} from './catalogue-files.mjs'

const componentNames = listComponentNames()

for (const { file, code } of writeCatalogueFiles(componentNames)) {
  writeFileSync(file, code)
}

for (const pageFile of listLeftoverPages(componentNames)) {
  rmSync(pageFile)
}

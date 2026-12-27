import { writeFileSync } from 'node:fs'

import { factsFile, writeComponentFacts } from './component-facts.mjs'

const facts = writeComponentFacts()

writeFileSync(factsFile, facts)

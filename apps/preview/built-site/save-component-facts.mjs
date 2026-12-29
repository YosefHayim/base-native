import { writeFileSync } from 'node:fs'

import { factsFile, writeComponentFacts } from './component-facts.mjs'
import { marksFile, writeWebsiteMarks } from './website-marks.mjs'

const facts = writeComponentFacts()
const marks = writeWebsiteMarks()

writeFileSync(factsFile, facts)
writeFileSync(marksFile, marks)

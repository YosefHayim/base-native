import { writeFileSync } from 'node:fs'

import { factsFile, writeComponentFacts } from './component-facts.mjs'
import { componentListFile, writeComponentList } from './component-list.mjs'
import { readmeFile, writeReadme } from './readme.mjs'
import { marksFile, writeWebsiteMarks } from './website-marks.mjs'

const facts = writeComponentFacts()
const marks = writeWebsiteMarks()
const componentList = writeComponentList()

writeFileSync(factsFile, facts)
writeFileSync(marksFile, marks)
writeFileSync(componentListFile, componentList)

// Written last, because its numbers come from the facts.
writeFileSync(readmeFile, writeReadme())

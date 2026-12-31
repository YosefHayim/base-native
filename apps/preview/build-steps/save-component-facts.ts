import { writeFileSync } from 'node:fs'

import { factsFile, writeComponentFacts } from './component-facts.ts'
import { componentListFile, writeComponentList } from './component-list.ts'
import { readmeFile, writeReadme } from './readme.ts'
import { marksFile, writeWebsiteMarks } from './website-marks.ts'

const facts = writeComponentFacts()
const marks = writeWebsiteMarks()
const componentList = writeComponentList()

writeFileSync(factsFile, facts)
writeFileSync(marksFile, marks)
writeFileSync(componentListFile, componentList)

// Written last, because its numbers come from the facts.
writeFileSync(readmeFile, writeReadme())

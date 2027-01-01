import { writeFileSync } from 'node:fs'

import { factsFile, writeComponentFacts } from './component-facts.ts'
import { componentListFile, writeComponentList } from './component-list.ts'
import { copiedButtonFile, writeCopiedButton } from './copied-button.ts'
import { readmeFile, writeReadme } from './readme.ts'
import { signInLogosFile, writeSignInLogos } from './sign-in-logos.ts'
import { marksFile, writeWebsiteMarks } from './website-marks.ts'

// Written first, because the facts count the files of the kit.
writeFileSync(signInLogosFile, writeSignInLogos())

const facts = writeComponentFacts()
const marks = writeWebsiteMarks()
const componentList = writeComponentList()

writeFileSync(factsFile, facts)
writeFileSync(marksFile, marks)
writeFileSync(componentListFile, componentList)
writeFileSync(copiedButtonFile, writeCopiedButton())

// Written last, because its numbers come from the facts.
writeFileSync(readmeFile, writeReadme())

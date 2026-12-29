// What people see before anything is written: --dry-run, --diff and --view.
import { readFileSync } from 'node:fs'
import { styleText } from 'node:util'

import { compareLines, listChangedBlocks } from './line-differences.mjs'
import { isSameCode } from './same-code.mjs'

function pickCopies(copies, copyState) {
  return copies.filter(function hasState(copy) {
    return copy.copyState == copyState
  })
}

function printPlaces(title, copies) {
  if (copies.length == 0) {
    return
  }

  console.log(`\n${title} (${copies.length}):`)
  copies.forEach(function printPlace({ destination }) {
    console.log(destination)
  })
}

export function printPlan({ copies, isReplacing }) {
  const newCopies = pickCopies(copies, 'missing')
  const changedCopies = pickCopies(copies, 'changed')
  const sameCopies = pickCopies(copies, 'same')

  console.log('This only shows what would happen. Nothing was written.')
  printPlaces('New files', newCopies)

  if (isReplacing) {
    printPlaces('Replaced, with every line you changed', changedCopies)
  } else {
    printPlaces('Kept, because they are different', changedCopies)
  }

  if (sameCopies.length > 0) {
    console.log(`\nAlready the same: ${sameCopies.length}`)
  }

  if (changedCopies.length > 0) {
    console.log('\nTo see what is different, use --diff instead of --dry-run.')
  }
}

// Compares the files of the app with this version, and writes nothing.
export function printDifferences(copies) {
  const changedCopies = pickCopies(copies, 'changed')
  const newCopies = pickCopies(copies, 'missing')
  const formattedCopies = changedCopies.filter(isOnlyFormatted)
  const editedCopies = changedCopies.filter(function isEdited(copy) {
    return formattedCopies.includes(copy) == false
  })

  if (editedCopies.length > 0) {
    console.log('- is your line, + is the line of this version.')
  }

  editedCopies.forEach(printChangedFile)
  printPlaces('Only the formatting is different', formattedCopies)
  printPlaces('You do not have these files yet', newCopies)

  if (changedCopies.length == 0 && newCopies.length == 0) {
    console.log('Your files are the same as this version.')
    return
  }

  console.log('\nNothing was written.')
}

function isOnlyFormatted({ original, destination }) {
  const kitCode = readFileSync(original, 'utf8')
  const appCode = readFileSync(destination, 'utf8')

  return isSameCode(appCode, kitCode)
}

function printChangedFile({ original, destination }) {
  const kitCode = readFileSync(original, 'utf8')
  const appCode = readFileSync(destination, 'utf8')
  const lines = compareLines(appCode, kitCode)

  console.log(`\n${styleText('bold', destination)}`)

  for (const block of listChangedBlocks(lines)) {
    console.log(styleText('cyan', `from line ${block.firstLine}`))
    block.lines.forEach(printLine)
  }
}

function printLine({ change, text }) {
  if (change == 'removed') {
    console.log(styleText('red', `- ${text}`))
  } else if (change == 'added') {
    console.log(styleText('green', `+ ${text}`))
  } else {
    console.log(`  ${text}`)
  }
}

export function printCode(copies) {
  for (const { path, original } of copies) {
    console.log(`// ${path}`)
    console.log(readFileSync(original, 'utf8'))
  }
}

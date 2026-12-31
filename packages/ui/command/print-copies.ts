// What people see before anything is written: --dry-run, --diff and --view.
import { readFileSync } from 'node:fs'
import { styleText } from 'node:util'
import type { ComponentCopy, CopyState } from './component-copies.ts'
import type { ComparedLine } from './line-differences.ts'
import { compareLines, listChangedBlocks } from './line-differences.ts'
import { isSameCode } from './same-code.ts'

type TextStyle = Parameters<typeof styleText>[0]

interface ChangeLook {
  sign: string
  line: TextStyle
  word: TextStyle
}

function pickCopies(copies: readonly ComponentCopy[], copyState: CopyState) {
  return copies.filter(function hasState(copy) {
    return copy.copyState == copyState
  })
}

interface ListedCopies {
  title: string
  copies: readonly ComponentCopy[]
  color: TextStyle
}

function printPlaces({ title, copies, color }: ListedCopies) {
  if (copies.length == 0) {
    return
  }

  console.log(`\n${title} (${copies.length}):`)
  copies.forEach(function printPlace({ destination }) {
    console.log(styleText(color, destination))
  })
}

interface PlanToPrint {
  copies: readonly ComponentCopy[]
  isReplacing: boolean
}

export function printPlan({ copies, isReplacing }: PlanToPrint) {
  const newCopies = pickCopies(copies, 'missing')
  const changedCopies = pickCopies(copies, 'changed')
  const sameCopies = pickCopies(copies, 'same')

  console.log('This only shows what would happen. Nothing was written.')
  printPlaces({ title: 'New files', copies: newCopies, color: 'green' })

  if (isReplacing) {
    printPlaces({
      title: 'Replaced, with every line you changed',
      copies: changedCopies,
      color: 'red',
    })
  } else {
    printPlaces({
      title: 'Kept, because they are different',
      copies: changedCopies,
      color: 'yellow',
    })
  }

  if (sameCopies.length > 0) {
    console.log(`\nAlready the same: ${sameCopies.length}`)
  }

  if (changedCopies.length > 0) {
    console.log('\nTo see what is different, use --diff instead of --dry-run.')
  }
}

// Compares the files of the app with this version, and writes nothing.
export function printDifferences(copies: readonly ComponentCopy[]) {
  const changedCopies = pickCopies(copies, 'changed')
  const newCopies = pickCopies(copies, 'missing')
  const formattedCopies = changedCopies.filter(isOnlyFormatted)
  const editedCopies = changedCopies.filter(function isEdited(copy) {
    return formattedCopies.includes(copy) == false
  })

  if (editedCopies.length > 0) {
    const yourLine = styleText('red', '- is your line')
    const newLine = styleText('green', '+ is the line of this version')

    console.log(`${yourLine}, ${newLine}.`)
  }

  editedCopies.forEach(printChangedFile)
  printPlaces({
    title: 'Only spaces, quotes, commas or semicolons are different',
    copies: formattedCopies,
    color: 'yellow',
  })
  printPlaces({
    title: 'You do not have these files yet',
    copies: newCopies,
    color: 'green',
  })

  if (changedCopies.length == 0 && newCopies.length == 0) {
    console.log('Your files are the same as this version.')
    return
  }

  console.log('\nNothing was written.')
}

function isOnlyFormatted({ content, destination }: ComponentCopy) {
  const appCode = readFileSync(destination, 'utf8')

  return isSameCode(appCode, content)
}

function printChangedFile({ content, destination }: ComponentCopy) {
  const appCode = readFileSync(destination, 'utf8')
  const lines = compareLines(appCode, content)

  console.log(`\n${styleText('bold', destination)}`)

  for (const block of listChangedBlocks(lines)) {
    console.log(styleText('cyan', `from line ${block.firstLine}`))
    block.lines.forEach(printLine)
  }
}

const LOOKS_OF_CHANGES: { removed: ChangeLook; added: ChangeLook } = {
  removed: {
    sign: '-',
    line: 'red',
    word: ['bold', 'whiteBright', 'bgRed'],
  },
  added: {
    sign: '+',
    line: 'green',
    word: ['bold', 'black', 'bgGreen'],
  },
}

// A changed line is red or green, and the words that changed in it are stronger.
// The sign says the same without any color.
function printLine({ change, text, parts }: ComparedLine) {
  if (change == 'same') {
    console.log(`  ${text}`)
    return
  }

  const looks = LOOKS_OF_CHANGES[change]
  const sign = styleText(looks.line, `${looks.sign} `)
  const words = parts.map(function paintPart(part) {
    if (part.isChanged) {
      return styleText(looks.word, part.text)
    }

    return styleText(looks.line, part.text)
  })

  console.log(`${sign}${words.join('')}`)
}

export function printCode(copies: readonly ComponentCopy[]) {
  for (const { path, content } of copies) {
    console.log(`// ${path}`)
    console.log(content)
  }
}

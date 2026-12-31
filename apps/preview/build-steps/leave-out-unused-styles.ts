import { readFile, writeFile } from 'node:fs/promises'

import { listBuiltPages } from './built-pages.ts'
import { builtFolder } from './open-built-site.ts'

const SHEET_START = '<style id="react-native-stylesheet">'
const SHEET_END = '</style>'
const CLASS_LIST_START = ' class="'

// React Native for Web writes each rule on a line of its own. The rules with
// this start are for one class. All others are for every page.
const RULE_OF_A_CLASS = '.r-'

// What follows the name of the class in a rule: .r-1abc{color:red;},
// .r-1abc:focus{…} or .r-1abc>*{…}
const SIGNS_AFTER_CLASS = [':', '>', '{']

// Expo writes the styles of all pages into each of them, so a visitor waited
// for six times what a page needs before it was drawn. When somebody goes on to
// another page, React Native for Web adds the styles that are missing.
export async function leaveOutUnusedStyles() {
  const builtPages = await listBuiltPages()

  for (const { fileName } of builtPages) {
    const html = await readFile(`${builtFolder}/${fileName}`, 'utf8')

    await writeFile(`${builtFolder}/${fileName}`, keepUsedRules(html))
  }
}

function keepUsedRules(html: string) {
  const sheetPlace = html.indexOf(SHEET_START)

  // A page that only leads to another one has no styles.
  if (sheetPlace == -1) {
    return html
  }

  const firstRulePlace = sheetPlace + SHEET_START.length
  const endPlace = html.indexOf(SHEET_END, firstRulePlace)
  const rules = html.slice(firstRulePlace, endPlace).split('\n')
  const usedClasses = listUsedClasses(html)

  const usedRules = rules.filter(function isUsed(rule) {
    if (rule.startsWith(RULE_OF_A_CLASS) == false) {
      return true
    }

    return usedClasses.has(readClassName(rule))
  })

  const htmlBefore = html.slice(0, firstRulePlace)
  const htmlAfter = html.slice(endPlace)

  return `${htmlBefore}${usedRules.join('\n')}${htmlAfter}`
}

// <a class="r-1abc r-2def"> and <p class="r-1abc"> give r-1abc and r-2def.
function listUsedClasses(html: string) {
  const [, ...piecesAfterClass] = html.split(CLASS_LIST_START)
  const usedClasses = new Set<string>()

  for (const piece of piecesAfterClass) {
    const classList = piece.slice(0, piece.indexOf('"'))

    for (const className of classList.split(' ')) {
      usedClasses.add(className)
    }
  }

  return usedClasses
}

// .r-1abc:focus{outline:none;} gives r-1abc
function readClassName(rule: string) {
  let nameEnd = rule.length

  for (const sign of SIGNS_AFTER_CLASS) {
    const signPlace = rule.indexOf(sign)

    if (signPlace != -1 && signPlace < nameEnd) {
      nameEnd = signPlace
    }
  }

  return rule.slice(1, nameEnd)
}

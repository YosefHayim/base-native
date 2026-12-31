import { readFile, writeFile } from 'node:fs/promises'

import { listBuiltPages } from './built-pages.ts'
import { builtFolder } from './open-built-site.ts'

const SHEET_START = '<style id="react-native-stylesheet">'
const SHEET_END = '</style>'
const CLASS_LIST_START = ' class="'

// React Native for Web writes each rule on a line of its own. The rules with
// this start are for one class. All others are for every page.
const RULE_OF_A_CLASS = '.r-'

// What can follow the name of the class in a rule, such as .r-1abc::placeholder
// or .r-1abc>*
const SIGNS_AFTER_CLASS = [':', '>', '{']

// While it builds, Expo collects the rules of all pages and writes them into
// each of them. Most pages use a sixth of them, and no visitor sees any page
// before its rules are there. What a page draws later brings its own rules: the
// scripts add each one that is missing.
export async function leaveOutUnusedStyles() {
  const builtPages = await listBuiltPages()

  for (const { fileName } of builtPages) {
    const html = await readFile(`${builtFolder}/${fileName}`, 'utf8')

    await writeFile(`${builtFolder}/${fileName}`, keepUsedRules(html))
  }
}

export function keepUsedRules(html: string) {
  const sheetPlace = html.indexOf(SHEET_START)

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

function listUsedClasses(html: string) {
  const [, ...partsWithClasses] = html.split(CLASS_LIST_START)
  const usedClasses = new Set<string>()

  for (const part of partsWithClasses) {
    const [classList = ''] = part.split('"')

    for (const className of classList.split(' ')) {
      usedClasses.add(className)
    }
  }

  return usedClasses
}

// .r-1abc:focus{outline:none;} belongs to r-1abc
function readClassName(rule: string) {
  let className = rule.slice(1)

  for (const sign of SIGNS_AFTER_CLASS) {
    className = className.split(sign)[0] ?? className
  }

  return className
}

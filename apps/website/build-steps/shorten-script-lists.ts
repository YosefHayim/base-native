import { readdir, readFile, rename, writeFile } from 'node:fs/promises'

import { builtFolder } from './open-built-site.ts'

const SCRIPT_ADDRESS = '/_expo/static/js/web/'
const SCRIPT_ENDING = '.js'
const SHARED_SCRIPT = '__shared'
// Two scripts with the same ten letters are as good as impossible, and
// checkEveryNameIsNew would stop the build.
const LETTERS_THAT_CHANGE = 10

const LIST_START = `["${SCRIPT_ADDRESS}`
const LIST_END = '"]'

// Expo writes the long name of each script again for every page that needs it.
// Those names were a sixth of what the first visit loads. The end of a name
// can't be compressed, so it gets shorter, and each name is written once.
export async function shortenScriptLists(folder = builtFolder) {
  const scriptFolder = `${folder}${SCRIPT_ADDRESS}`
  const scriptNames = await readdir(scriptFolder)
  const shortNames = new Map<string, string>()

  for (const scriptName of scriptNames) {
    shortNames.set(scriptName, writeShortName(scriptName))
  }

  checkEveryNameIsNew(shortNames)

  for (const [scriptName, shortName] of shortNames) {
    const script = await readFile(`${scriptFolder}${scriptName}`, 'utf8')
    const scriptWithShortNames = putShortNames(script, shortNames)

    await writeFile(
      `${scriptFolder}${scriptName}`,
      writeEachNameOnce(scriptWithShortNames),
    )
    await rename(`${scriptFolder}${scriptName}`, `${scriptFolder}${shortName}`)
  }

  await shortenNamesInPages(folder, shortNames)
}

async function shortenNamesInPages(
  folder: string,
  shortNames: Map<string, string>,
) {
  const fileNames = await readdir(folder, { recursive: true })
  const pageNames = fileNames.filter(function isPage(fileName) {
    return fileName.endsWith('.html')
  })

  for (const pageName of pageNames) {
    const page = await readFile(`${folder}/${pageName}`, 'utf8')

    await writeFile(`${folder}/${pageName}`, putShortNames(page, shortNames))
  }
}

// button-218b6a6f97c0ab5f78b4a088fd880732.js becomes button-218b6a6f97.js. The
// name of a shared script has a second number, which says nothing to anybody.
export function writeShortName(scriptName: string) {
  const nameParts = scriptName.replace(SCRIPT_ENDING, '').split('-')
  const lastPart = nameParts.at(-1) ?? ''
  const changingPart = lastPart.slice(0, LETTERS_THAT_CHANGE)

  if (nameParts[0] == SHARED_SCRIPT) {
    return `${SHARED_SCRIPT}-${changingPart}${SCRIPT_ENDING}`
  }

  const readablePart = nameParts.slice(0, -1).join('-')

  return `${readablePart}-${changingPart}${SCRIPT_ENDING}`
}

function checkEveryNameIsNew(shortNames: Map<string, string>) {
  const differentNames = new Set(shortNames.values())

  if (differentNames.size != shortNames.size) {
    throw new Error('Two scripts got the same short name.')
  }
}

function putShortNames(text: string, shortNames: Map<string, string>) {
  const [textBefore, ...partsWithName] = text.split(SCRIPT_ADDRESS)

  const shortParts = partsWithName.map(function shortenName(part) {
    const nameLength = part.indexOf(SCRIPT_ENDING) + SCRIPT_ENDING.length
    const scriptName = part.slice(0, nameLength)
    const shortName = shortNames.get(scriptName) ?? scriptName

    return `${shortName}${part.slice(nameLength)}`
  })

  return [textBefore, ...shortParts].join(SCRIPT_ADDRESS)
}

// ["/_expo/static/js/web/a.js","/_expo/static/js/web/b.js"] becomes
// listScripts([0,1]), and one row at the start of the script holds all names.
// The braces keep both words away from the other scripts.
export function writeEachNameOnce(script: string) {
  const [scriptBefore, ...partsWithList] = script.split(LIST_START)

  if (partsWithList.length == 0) {
    return script
  }

  const placesOfNames = new Map<string, number>()

  const shortParts = partsWithList.map(function shortenList(part) {
    const listLength = part.indexOf(LIST_END)
    const names = part.slice(0, listLength).split(`","${SCRIPT_ADDRESS}`)
    const places = names.map(function readPlace(name) {
      if (placesOfNames.has(name) == false) {
        placesOfNames.set(name, placesOfNames.size)
      }

      return placesOfNames.get(name)
    })

    const partAfterList = part.slice(listLength + LIST_END.length)

    return `listScripts([${places.join(',')}])${partAfterList}`
  })

  const allNames = [...placesOfNames.keys()].join(' ')

  return `{
const scriptNames = "${allNames}".split(" ");
const listScripts = function (places) {
  return places.map(function (place) {
    return "${SCRIPT_ADDRESS}" + scriptNames[place];
  });
};
${scriptBefore}${shortParts.join('')}
}
`
}

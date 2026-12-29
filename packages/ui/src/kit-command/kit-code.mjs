import { kitChoices } from './kit-choices.mjs'

// A kit code holds everything somebody picked on touchmade.dev/design, so it is
// read without a server. "1-2563eb-01041g-k7" is the version of the format, the
// color of the brand, two letters for every choice, and two letters that no
// longer fit when somebody mistypes the code. Without a color, it is left out.
const CODE_VERSION = '1'

// Without i, l, o and u, which are easily mistaken for others.
const CODE_LETTERS = '0123456789abcdefghjkmnpqrstvwxyz'
const HEX_LETTERS = '0123456789abcdef'
const BRAND_LENGTH = 6

// The largest prime number that fits into two letters. A prime notices every
// single wrong letter, and every two that changed places.
const CHECK_SIZE = 1021

const DESIGN_PAGE = 'https://touchmade.dev/design'

// What a code leaves out. These never change, or an old code would change too.
export const settingsOfEmptyCode = {
  brand: null,
  corners: 'soft',
  density: 'regular',
  colorMode: 'system',
  font: 'phone',
  shadows: 'soft',
  people: 'soft',
  entrance: 'rise',
  numbers: 'usual',
  selection: 'liquid',
  speed: 'normal',
  language: 'english',
  vibration: 'off',
}

const DAMAGED_CODE = [
  'This kit code has a typing mistake, or a part of it is missing.',
  `Copy it again from ${DESIGN_PAGE}`,
].join('\n')

const NEWER_CODE = [
  'This kit code comes from a newer version of Touchmade than this one.',
  'Run the same command again with touchmade@latest in place of touchmade.',
].join('\n')

const EMPTY_CODE = [
  'Nothing is picked in this kit code yet.',
  `Pick a component or a screen on ${DESIGN_PAGE}`,
].join('\n')

export function writeKitCode({ settings, picks }) {
  const { brand, ...otherSettings } = settings

  const chosenSettings = Object.entries(otherSettings)
    .filter(function isNotLeftOut([name, choice]) {
      return choice != settingsOfEmptyCode[name]
    })
    .map(function writeSetting([name, choice]) {
      return `${name}:${choice}`
    })

  const choiceLetters = [...chosenSettings, ...picks].map(writeChoice).join('')
  const parts = [CODE_VERSION]

  if (brand != null) {
    parts.push(brand.replace('#', ''))
  }

  parts.push(choiceLetters)

  const codeWithoutCheck = parts.join('-')

  return `${codeWithoutCheck}-${writeCheckLetters(codeWithoutCheck)}`
}

function writeChoice(choice) {
  const place = kitChoices.indexOf(choice)

  if (place == -1) {
    throw new Error(`"${choice}" has no place in kit-choices.mjs`)
  }

  return writeTwoLetters(place)
}

function writeTwoLetters(number) {
  const firstPlace = Math.floor(number / CODE_LETTERS.length)
  const secondPlace = number % CODE_LETTERS.length

  return `${CODE_LETTERS[firstPlace]}${CODE_LETTERS[secondPlace]}`
}

function readTwoLetters(letters) {
  const [first, second] = letters

  return (
    CODE_LETTERS.indexOf(first) * CODE_LETTERS.length +
    CODE_LETTERS.indexOf(second)
  )
}

// Every letter counts by its place, so two that changed places are noticed.
function writeCheckLetters(codeWithoutCheck) {
  let sum = 0

  for (const [position, letter] of [...codeWithoutCheck].entries()) {
    sum += (position + 1) * letter.charCodeAt(0)
  }

  return writeTwoLetters(sum % CHECK_SIZE)
}

// Gives { kit, problem }. One of the two is always null.
export function readKitCode(typedCode) {
  const code = typedCode.trim().toLowerCase()
  const parts = code.split('-')
  const [version, ...partsAfterVersion] = parts
  const checkLetters = partsAfterVersion.pop()
  const codeWithoutCheck = parts.slice(0, -1).join('-')

  if (checkLetters != writeCheckLetters(codeWithoutCheck)) {
    return refuse(DAMAGED_CODE)
  }

  if (version != CODE_VERSION) {
    return refuse(NEWER_CODE)
  }

  const choiceLetters = partsAfterVersion.pop() ?? ''
  const [brandLetters, ...unknownParts] = partsAfterVersion
  const isBrandWrong = brandLetters != null && isBrand(brandLetters) == false

  if (isBrandWrong || unknownParts.length > 0) {
    return refuse(DAMAGED_CODE)
  }

  if (isEveryLetterIn(choiceLetters, CODE_LETTERS) == false) {
    return refuse(DAMAGED_CODE)
  }

  if (choiceLetters.length % 2 != 0) {
    return refuse(DAMAGED_CODE)
  }

  const choices = listPairs(choiceLetters).map(function readChoice(pair) {
    return kitChoices[readTwoLetters(pair)]
  })

  if (choices.includes(undefined)) {
    return refuse(NEWER_CODE)
  }

  const chosenSettings = choices.filter(isSetting).map(function split(choice) {
    return choice.split(':')
  })
  const settingNames = chosenSettings.map(function readName([name]) {
    return name
  })

  if (hasTwice(choices) || hasTwice(settingNames)) {
    return refuse(DAMAGED_CODE)
  }

  const picks = choices.filter(function isPick(choice) {
    return isSetting(choice) == false
  })

  if (picks.length == 0) {
    return refuse(EMPTY_CODE)
  }

  const settings = {
    ...settingsOfEmptyCode,
    ...Object.fromEntries(chosenSettings),
  }

  if (brandLetters != null) {
    settings.brand = `#${brandLetters}`
  }

  return { kit: { settings, picks }, problem: null }
}

function refuse(problem) {
  return { kit: null, problem }
}

function isBrand(letters) {
  return letters.length == BRAND_LENGTH && isEveryLetterIn(letters, HEX_LETTERS)
}

function isEveryLetterIn(letters, allowedLetters) {
  return [...letters].every(function isAllowed(letter) {
    return allowedLetters.includes(letter)
  })
}

function listPairs(letters) {
  const everyLetter = [...letters]

  return everyLetter
    .map(function joinWithNextLetter(letter, position) {
      return `${letter}${everyLetter[position + 1]}`
    })
    .filter(function startsPair(_pair, position) {
      return position % 2 == 0
    })
}

// A setting has its name in front, such as corners:round.
function isSetting(choice) {
  return choice.includes(':')
}

function hasTwice(names) {
  return new Set(names).size != names.length
}

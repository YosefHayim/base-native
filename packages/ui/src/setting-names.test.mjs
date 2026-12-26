import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, test } from 'vitest'

import packageDetails from '../package.json'

const sourceFolder = fileURLToPath(new URL('.', import.meta.url))

const wordsWithOneOtherName = [
  'alignment',
  'appearance',
  'design',
  'dismissLabel',
  'flow',
  'look',
  'onDismiss',
  'onSelect',
  'onToggle',
  'onType',
  'shutLabel',
  'startsOpen',
  'subtitle',
  'supporting',
  'tier',
  'tone',
]

const sizeWords = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']

const wrappersAndIcons = [
  'AlertDialog',
  'ContextMenu',
  'ContextMenuSub',
  'Icon',
  'IllustrationIcon',
]

const wrapperAndIconEndings = ['Mark', 'Portal', 'Provider']

const settings = listSettings()

function listControlFiles() {
  return Object.values(packageDetails.exports)
    .filter(function isControl(publishedPath) {
      return publishedPath.endsWith('.tsx')
    })
    .map(function toPath(publishedPath) {
      return `${sourceFolder}${basename(publishedPath)}`
    })
}

function readCompilerOptions() {
  const configPath = `${sourceFolder}../tsconfig.json`
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile)

  return ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    `${sourceFolder}..`,
  ).options
}

function listSettings() {
  const controlFiles = listControlFiles()
  const program = ts.createProgram(controlFiles, readCompilerOptions())
  const checker = program.getTypeChecker()

  return controlFiles.flatMap(function listFileSettings(controlFile) {
    const source = program.getSourceFile(controlFile)
    const control = checker.getSymbolAtLocation(source)

    return checker
      .getExportsOfModule(control)
      .filter(isComponent)
      .flatMap(function listComponentSettings(component) {
        const componentType = checker.getTypeOfSymbolAtLocation(
          component,
          source,
        )
        const [signature] = componentType.getCallSignatures()

        if (signature == null || signature.getParameters().length == 0) {
          return []
        }

        const [props] = signature.getParameters()
        const propsType = checker.getTypeOfSymbolAtLocation(props, source)

        return listOwnProperties(propsType).map(function toSetting(property) {
          return {
            control: basename(controlFile, '.tsx'),
            component: component.name,
            name: property.name,
            words: listAllowedWords(
              checker.getTypeOfSymbolAtLocation(property, source),
            ),
          }
        })
      })
  })
}

function isComponent(exported) {
  const firstLetter = exported.name.slice(0, 1)

  return (
    exported.valueDeclaration != null &&
    firstLetter == firstLetter.toUpperCase()
  )
}

// Text | number is two types, and so is a control with two sets of settings.
function splitUnion(type) {
  if (type.isUnion()) {
    return type.types
  }

  return [type]
}

function listOwnProperties(propsType) {
  return splitUnion(propsType)
    .flatMap(function listLayoutProperties(layout) {
      return layout.getProperties()
    })
    .filter(function isWrittenHere(property) {
      return property.declarations?.some(function isInThisFolder(declaration) {
        return declaration.getSourceFile().fileName.startsWith(sourceFolder)
      })
    })
}

function listAllowedWords(settingType) {
  return splitUnion(settingType)
    .filter(function isWord(choice) {
      return choice.isStringLiteral()
    })
    .map(function readWord(choice) {
      return choice.value
    })
}

function describeSetting(setting) {
  return `${setting.control}: ${setting.component} ${setting.name}`
}

describe('the names of the settings', function describeNames() {
  test('one idea has one name in every control', function usesOneName() {
    const settingsWithAnotherName = settings.filter(
      function hasAnotherName(setting) {
        return wordsWithOneOtherName.includes(setting.name)
      },
    )

    expect(settingsWithAnotherName.map(describeSetting)).toEqual([])
  })

  test('a yes or no setting does not start with is', function skipsIs() {
    const settingsStartingWithIs = settings.filter(function startsWithIs({
      name,
    }) {
      const letterAfterIs = name.slice(2, 3)

      return (
        name.startsWith('is') &&
        letterAfterIs != '' &&
        letterAfterIs == letterAfterIs.toUpperCase()
      )
    })

    expect(settingsStartingWithIs.map(describeSetting)).toEqual([])
  })

  test('every size uses the same words', function usesSizeWords() {
    const settingsWithOtherSizes = settings.filter(function hasOtherSize({
      name,
      words,
    }) {
      return (
        name == 'size' &&
        words.some(function isOtherWord(word) {
          return sizeWords.includes(word) == false && !word.startsWith('icon')
        })
      )
    })

    expect(settingsWithOtherSizes.map(describeSetting)).toEqual([])
  })

  test('every control can be styled from outside', function takesStyle() {
    const styledComponents = settings
      .filter(function isStyle(setting) {
        return setting.name == 'style'
      })
      .map(readComponentName)

    const componentsWithoutStyle = settings
      .map(readComponentName)
      .filter(function hasNoStyle(componentName) {
        return (
          styledComponents.includes(componentName) == false &&
          isWrapperOrIcon(componentName) == false
        )
      })

    expect([...new Set(componentsWithoutStyle)]).toEqual([])
  })
})

function readComponentName(setting) {
  return setting.component
}

function isWrapperOrIcon(componentName) {
  return (
    wrappersAndIcons.includes(componentName) ||
    wrapperAndIconEndings.some(function endsLikeThis(ending) {
      return componentName.endsWith(ending)
    })
  )
}

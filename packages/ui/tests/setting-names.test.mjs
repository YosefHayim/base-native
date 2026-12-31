import { basename, join } from 'node:path'
import ts from 'typescript'
import { describe, expect, test } from 'vitest'

import packageDetails from '../package.json'
import { kitFolder } from './kit-files.mjs'

const wordsWithOneOtherName = [
  'alignment',
  'appearance',
  'design',
  'dismissLabel',
  'flow',
  'look',
  'onDismiss',
  'onSelect',
  'onSelectAction',
  'onSubmitAddress',
  'onToggle',
  'onType',
  'shutLabel',
  'startsOpen',
  'subtitle',
  'supporting',
  'tier',
  'tone',
]

// Here the name says something else: a list of content, or hanging up a call.
const controlsWithTheirOwnMeaning = {
  labels: ['carousel', 'color-picker'],
  loading: [],
  onEnd: ['call-screen'],
}

const sizeWords = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']

const wrappersAndIcons = [
  'AlertDialog',
  'ContextMenu',
  'ContextMenuSub',
  // The tabs draw it and pass it its settings.
  'GlassDrop',
  'Icon',
  'IllustrationIcon',
  'Text',
  'TextInput',
  'ThemeScenePages',
]

const wrapperAndIconEndings = ['Mark', 'Provider']

const settings = listSettings()

function listControlFiles() {
  return Object.entries(packageDetails.exports)
    .filter(function isNoPart([name]) {
      // A part is a piece of a control, not a control people add.
      return name.replace('./', '').includes('/') == false
    })
    .map(function readTarget([, target]) {
      return target
    })
    .flatMap(function listTargets(target) {
      if (typeof target == 'string') {
        return [target]
      }

      // The same file can stand under several platforms.
      return [...new Set(Object.values(target))]
    })
    .filter(function isControl(publishedPath) {
      return publishedPath.endsWith('.tsx')
    })
    .map(function toPath(publishedPath) {
      return join(kitFolder, '..', publishedPath)
    })
}

function readCompilerOptions() {
  const configPath = `${kitFolder}../tsconfig.json`
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile)

  return ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    `${kitFolder}..`,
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
      .flatMap(function listExportedComponents(exported) {
        return listComponents(exported, checker, source)
      })
      .flatMap(function listComponentSettings(component) {
        const [signature] = component.type.getCallSignatures()
        const [props] = signature.getParameters()

        if (props == null) {
          return []
        }

        const propsType = checker.getTypeOfSymbolAtLocation(props, source)
        const paths = listSettingPaths({ checker, source, type: propsType })

        return paths.map(function toSetting(path) {
          return {
            ...path,
            control: basename(controlFile, '.tsx'),
            component: component.name,
          }
        })
      })
  })
}

// An export can be an object of components, such as Card.Title.
function listComponents(exported, checker, source) {
  const exportedType = checker.getTypeOfSymbolAtLocation(exported, source)

  if (exportedType.getCallSignatures().length > 0) {
    return [{ name: exported.name, type: exportedType }]
  }

  return exportedType
    .getProperties()
    .filter(isComponent)
    .map(function toComponent(part) {
      return {
        name: `${exported.name}.${part.name}`,
        type: checker.getTypeOfSymbolAtLocation(part, source),
      }
    })
    .filter(function isCallable(part) {
      return part.type.getCallSignatures().length > 0
    })
}

// A setting can hold a list of objects, and their names are settings too.
function listSettingPaths({ checker, source, type, outerNames = [] }) {
  return listOwnProperties(type).flatMap(function readProperty(property) {
    const propertyType = checker.getTypeOfSymbolAtLocation(property, source)
    const names = [...outerNames, property.name]

    const setting = {
      name: property.name,
      path: names.join('.'),
      words: listAllowedWords(propertyType),
    }

    if (outerNames.includes(property.name)) {
      return [setting]
    }

    const innerSettings = listInnerTypes(propertyType, checker).flatMap(
      function listInnerSettings(innerType) {
        return listSettingPaths({
          checker,
          source,
          type: innerType,
          outerNames: names,
        })
      },
    )

    return [setting, ...innerSettings]
  })
}

function listInnerTypes(settingType, checker) {
  return splitUnion(settingType)
    .flatMap(function openList(choice) {
      if (checker.isArrayType(choice) || checker.isTupleType(choice)) {
        return checker.getTypeArguments(choice).flatMap(splitUnion)
      }

      return [choice]
    })
    .filter(function isPlainObject(choice) {
      return choice.getCallSignatures().length == 0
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
        return declaration.getSourceFile().fileName.startsWith(kitFolder)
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
  return `${setting.control}: ${setting.component} ${setting.path}`
}

describe('the names of the settings', function describeNames() {
  test('one idea has one name in every control', function usesOneName() {
    const settingsWithAnotherName = settings.filter(
      function hasAnotherName(setting) {
        return (
          setting.component != 'DesignProvider' &&
          wordsWithOneOtherName.includes(setting.name)
        )
      },
    )

    expect(settingsWithAnotherName.map(describeSetting)).toEqual([])
  })

  test('words, waiting and the end of something have one name', function usesOneNameForEvents() {
    const settingsWithOldName = settings.filter(function hasOldName(setting) {
      const allowedControls = controlsWithTheirOwnMeaning[setting.name]

      return (
        allowedControls != null &&
        setting.path == setting.name &&
        allowedControls.includes(setting.control) == false
      )
    })

    expect(settingsWithOldName.map(describeSetting)).toEqual([])
  })

  test('a yes or no setting does not start with is or shows', function skipsIsAndShows() {
    const settingsWithExtraWord = settings.filter(
      function hasExtraWord(setting) {
        return (
          startsWithWord(setting.name, 'is') ||
          startsWithWord(setting.name, 'shows')
        )
      },
    )

    expect(settingsWithExtraWord.map(describeSetting)).toEqual([])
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
        return setting.path == 'style'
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

function startsWithWord(name, word) {
  const nextLetter = name.slice(word.length, word.length + 1)

  return (
    name.startsWith(word) &&
    nextLetter != '' &&
    nextLetter == nextLetter.toUpperCase()
  )
}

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

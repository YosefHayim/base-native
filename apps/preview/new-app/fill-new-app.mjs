// Fills a new Expo app that has every component of the kit with the showcases of
// the website: node apps/preview/new-app/fill-new-app.mjs <folder of the app>
import {
  copyFileSync,
  cpSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { listShowcases, websiteFolder } from './showcase-files.mjs'

const [appFolder] = process.argv.slice(2)

// The file of a showcase exports nothing else.
function readComponentName(path) {
  const code = readFileSync(`${websiteFolder}/${path}.tsx`, 'utf8')
  const [, afterExport] = code.split('export function ')
  const [componentName] = afterExport.split('(')

  return componentName
}

function writeShowcaseList() {
  const showcases = listShowcases().map(function addComponentName(showcase) {
    const path = `examples/${showcase.folder}/${showcase.name}-showcase`

    return { ...showcase, path, componentName: readComponentName(path) }
  })

  const imports = showcases.map(function writeImport(showcase) {
    return `import { ${showcase.componentName} } from '@/${showcase.path}'`
  })
  const entries = showcases.map(function writeEntry(showcase) {
    const { folder, name, componentName } = showcase

    return `  { folder: '${folder}', name: '${name}', Showcase: ${componentName} },`
  })

  return [...imports, 'export const showcases = [', ...entries, ']', ''].join(
    '\n',
  )
}

// The website writes touchmade/button. Here that is the copy in the app.
function writeAppSettings() {
  const kitFolders = readdirSync(join(appFolder, 'components/ui'))
  const settings = {
    extends: 'expo/tsconfig.base',
    compilerOptions: {
      strict: true,
      paths: {
        '@/*': ['./website/*'],
        'touchmade/*': kitFolders.map(function writePlace(folder) {
          return `./components/ui/${folder}/*`
        }),
      },
    },
  }

  return JSON.stringify(settings, null, 2)
}

const pageFile = fileURLToPath(new URL('app.tsx', import.meta.url))
const assetsFolder = fileURLToPath(new URL('../assets', import.meta.url))

cpSync(websiteFolder, join(appFolder, 'website'), { recursive: true })
cpSync(assetsFolder, join(appFolder, 'assets'), { recursive: true })
copyFileSync(pageFile, join(appFolder, 'App.tsx'))
writeFileSync(join(appFolder, 'showcases.ts'), writeShowcaseList())
writeFileSync(join(appFolder, 'tsconfig.json'), writeAppSettings())

// The top of the website's code stays readable only when nothing new appears
// there by accident. "apps/website/AGENTS.md" says where things go.
import { readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { expect, test } from 'vitest'

// A new folder or file in src is a decision, so it is added here by hand. Take a
// line out when its folder is gone.
const MAIN_FOLDERS = [
  'app',
  'app-kit',
  'assistant',
  'compare',
  'components',
  'consent',
  'copy',
  'design-editor',
  'devices',
  'docs',
  'front-page',
  'home',
  'legal',
  'offer',
  'pages',
  'place',
  'pottery-studio',
  'pricing',
  'sale',
  'site-font',
  'sound',
  'statistics',
  'stories',
  'support',
  'theme-effects',
  'walks',
  'workflows',
]

const MAIN_FILES = ['backend-address.ts', 'en.json', 'entry.ts']

const sourceFolder = fileURLToPath(new URL('../../', import.meta.url))
const sourceEntries = readdirSync(sourceFolder, { withFileTypes: true })

test('the website has no main folder but the known ones', function refusesNewFolders() {
  const folderNames = sourceEntries
    .filter(function isFolder(entry) {
      return entry.isDirectory()
    })
    .map(function readName(folder) {
      return folder.name
    })

  expect(folderNames.toSorted()).toEqual(MAIN_FOLDERS)
})

test('a new file of the website goes into a folder', function refusesLooseFiles() {
  const looseFileNames = sourceEntries
    .filter(function isFile(entry) {
      // macOS adds ".DS_Store" by itself.
      return entry.isFile() && entry.name.startsWith('.') == false
    })
    .map(function readName(file) {
      return file.name
    })

  expect(looseFileNames.toSorted()).toEqual(MAIN_FILES)
})

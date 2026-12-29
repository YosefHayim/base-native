// Where an app begins and ends on the disk, and the files that can import others.
import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, extname, join, sep } from 'node:path'

const ENDINGS_OF_CODE = [
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.mdx',
]

const LOCK_FILES = ['package-lock.json', 'npm-shrinkwrap.json']

const FOLDERS_OF_TOOLS = [
  'node_modules',
  '.git',
  '.expo',
  '.next',
  '.turbo',
  '.cache',
  '.yarn',
]

// They only mean this beside a package.json. Deeper, "android" is a name like any.
const BUILT_FOLDERS_OF_AN_APP = ['ios', 'android', 'dist']

export function listFoldersUpwards(folder) {
  const folderAbove = dirname(folder)

  if (folderAbove == folder) {
    return [folder]
  }

  return [folder, ...listFoldersUpwards(folderAbove)]
}

// The nearest folder with a package.json. A stray one in the home folder of a
// person doesn't make everything they own one app.
export function findAppRoot(folder) {
  const appRoot = listFoldersUpwards(folder).find(function hasPackage(above) {
    return above != homedir() && existsSync(join(above, 'package.json'))
  })

  return appRoot ?? folder
}

export function isCodeFile(file) {
  return ENDINGS_OF_CODE.includes(extname(file))
}

// Settings can name a file too, such as the ones of Jest.
function isReadable(file) {
  const isSettings =
    extname(file) == '.json' && LOCK_FILES.includes(basename(file)) == false

  return isCodeFile(file) || isSettings
}

// An app can be one of several packages in a repository. Without git, the folder
// above that lists its packages is the repository.
function findRepository(appRoot) {
  const folders = listFoldersUpwards(appRoot).filter(function isNoHome(folder) {
    return folder != homedir()
  })
  const gitFolder = folders.find(function hasGit(folder) {
    return existsSync(join(folder, '.git'))
  })

  if (gitFolder != null) {
    return gitFolder
  }

  return folders.find(function listsItsPackages(folder) {
    return (
      folder != appRoot &&
      (existsSync(join(folder, 'pnpm-workspace.yaml')) ||
        readJson(join(folder, 'package.json'))?.workspaces != null)
    )
  })
}

export function isInside(folder, path) {
  return path == folder || path.startsWith(`${folder}${sep}`)
}

// Every file of the app that can name another one, as { file, isOfThisApp }.
// Other packages of the repository, and folders behind a link, are only read.
export function listCodeFiles(appRoot) {
  const ownFiles = listCodeFilesIn(appRoot, { appRoot, isOfThisApp: true })
  const repository = findRepository(appRoot)

  if (repository == null || repository == appRoot) {
    return ownFiles
  }

  return [
    ...ownFiles,
    ...listCodeFilesIn(repository, { appRoot, isOfThisApp: false }),
  ]
}

export function listCodeFilesIn(folder, { appRoot, isOfThisApp }) {
  const entries = readdirSync(folder, { withFileTypes: true })
  const isPackage = entries.some(function isPackageFile({ name }) {
    return name == 'package.json'
  })
  const isPartOfThisApp =
    isOfThisApp && (isPackage == false || folder == appRoot)

  return entries.flatMap(function listEntry(entry) {
    const path = join(folder, entry.name)

    if (entry.isSymbolicLink()) {
      return listFilesBehindLink(path, appRoot)
    }

    if (entry.isDirectory()) {
      const isBuilt = isPackage && BUILT_FOLDERS_OF_AN_APP.includes(entry.name)
      const isAppItself = path == appRoot

      if (FOLDERS_OF_TOOLS.includes(entry.name) || isBuilt || isAppItself) {
        return []
      }

      return listCodeFilesIn(path, { appRoot, isOfThisApp: isPartOfThisApp })
    }

    if (isReadable(entry.name)) {
      return [{ file: path, isOfThisApp: isPartOfThisApp }]
    }

    return []
  })
}

function listFilesBehindLink(link, appRoot) {
  if (existsSync(link) == false) {
    return []
  }

  const path = realpathSync(link)

  // A link can lead to a folder that it lies in, and never end.
  if (isInside(path, link) || isInside(appRoot, path)) {
    return []
  }

  if (statSync(path).isDirectory()) {
    return listCodeFilesIn(path, { appRoot, isOfThisApp: false })
  }

  if (isReadable(path)) {
    return [{ file: path, isOfThisApp: false }]
  }

  return []
}

// A Mac and Windows also find "Button.tsx" as "button.tsx". This does not.
export function isFileWithThisName(path) {
  return (
    existsSync(path) &&
    statSync(path).isFile() &&
    readdirSync(dirname(path)).includes(basename(path))
  )
}

// A Mac and Windows open "Components" as "components". The imports of the app are
// written like the real name. A link stays as it is.
export function writeWithRealCapitals(folder) {
  if (existsSync(folder) == false || realpathSync(folder) != folder) {
    return folder
  }

  return realpathSync.native(folder)
}

export function readPackageName(folder) {
  const packageFile = join(folder, 'package.json')

  if (existsSync(packageFile) == false) {
    return null
  }

  return readJson(packageFile)?.name ?? null
}

// Null when it is no plain JSON, such as a tsconfig.json with comments.
export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

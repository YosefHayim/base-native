import { readdirSync } from 'node:fs'

import { componentFolders, websiteFolder } from './component-folders.ts'

const copyFolder = `${websiteFolder}/copy`

// The words of a component lie in its own folder, those of every other page in
// "copy".
export function listWordFiles() {
  const fileNames = readdirSync(copyFolder).filter(
    function holdsWords(fileName) {
      return fileName.endsWith('.json')
    },
  )

  const filesOfOtherPages = fileNames.map(function nameItsPage(fileName) {
    const pageName = fileName.replace('.json', '')

    return { pageName, file: `${copyFolder}/${fileName}` }
  })

  const filesOfComponents = componentFolders.map(function nameItsPage({
    name,
    folder,
  }) {
    return { pageName: name, file: `${websiteFolder}/${folder}/words.json` }
  })

  return [...filesOfOtherPages, ...filesOfComponents]
}

export function findWordFile(pageName: string) {
  const wordFile = listWordFiles().find(function isOfPage(candidate) {
    return candidate.pageName == pageName
  })

  if (wordFile == null) {
    throw new Error(`The page ${pageName} has no file with its words.`)
  }

  return wordFile.file
}

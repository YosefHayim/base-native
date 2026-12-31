import { fileURLToPath } from 'node:url'

import { planComponentCopies } from '../../../packages/ui/command/component-copies.ts'

const FOLDER_IN_APP = 'components/ui'

export const copiedButtonFile = fileURLToPath(
  new URL('../src/compare/copied-button.json', import.meta.url),
)

const kitFolder = fileURLToPath(
  new URL('../../../packages/ui/src', import.meta.url),
)

// The button as "npx touchmade add button" writes it into an app, for the page
// that shows it.
export function writeCopiedButton() {
  const [button] = planComponentCopies({
    names: ['button'],
    sourceDirectory: kitFolder,
    destinationDirectory: FOLDER_IN_APP,
  })

  if (button == undefined) {
    throw new Error('The command copies no file for the button.')
  }

  const shownFile = {
    file: `${FOLDER_IN_APP}/${button.path}`,
    code: button.content.trimEnd(),
  }

  return `${JSON.stringify(shownFile, null, 2)}\n`
}

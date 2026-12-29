import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { componentGroups } from '../src/docs/catalogue/component-groups.ts'
import { ADD_COMMAND } from './component-facts.mjs'

const WEBSITE = 'https://touchmade.dev'

// What "touchmade search" and "touchmade docs" know, without the internet.
export const componentListFile = fileURLToPath(
  new URL(
    '../../../packages/ui/src/kit-command/component-list.json',
    import.meta.url,
  ),
)

function readWordsOfPage(href) {
  const page = href.replace('/components/', '')
  const file = new URL(`../src/copy/${page}.json`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

// The page of the ratings, for example, shows two components. The page of the
// button also names the parts that stand around it.
function listComponentsOfPage(group, { href }) {
  const words = readWordsOfPage(href)
  const { title, description, installCommand, commandsOfParts = '' } = words
  const commands = [installCommand, commandsOfParts]
    .join('\n')
    .split('\n')
    .filter(Boolean)

  return commands.map(function describe(command) {
    return {
      name: command.replace(ADD_COMMAND, ''),
      title,
      group: group.title,
      description,
      page: `${WEBSITE}${href}`,
    }
  })
}

export function writeComponentList() {
  const components = componentGroups.flatMap(function listGroup(group) {
    return group.components.flatMap(function listPage(component) {
      return listComponentsOfPage(group, component)
    })
  })

  return `${JSON.stringify(components, null, 2)}\n`
}

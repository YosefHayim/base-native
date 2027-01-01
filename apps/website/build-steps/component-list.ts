import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  type ComponentGroup,
  componentGroups,
} from '../src/docs/catalogue/component-groups.ts'
import { ADD_COMMAND } from './component-facts.ts'

// A part that stands around the component of a page.
interface ComponentWords {
  name: string
  title: string
  description: string
}

// What the words of a component's page say about it.
export interface ComponentPageWords {
  title: string
  description: string
  installCommand: string
  parts?: ComponentWords[]
}

const WEBSITE = 'https://touchmade.dev'

// What "touchmade search" and "touchmade docs" know, without the internet.
export const componentListFile = fileURLToPath(
  new URL('../../../packages/ui/command/component-list.json', import.meta.url),
)

function readWordsOfPage(href: string): ComponentPageWords {
  const page = href.replace('/components/', '')
  const file = new URL(`../src/copy/${page}.json`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

// The page of the ratings, for example, shows two components. The page of the
// button also names the parts that stand around it, each with its own words.
function listComponentsOfPage(
  group: ComponentGroup,
  { href }: { href: string },
) {
  const words = readWordsOfPage(href)
  const { title, description, installCommand, parts = [] } = words

  const shownComponents = installCommand
    .split('\n')
    .map(function describe(command) {
      return { name: command.replace(ADD_COMMAND, ''), title, description }
    })

  return [...shownComponents, ...parts].map(function addPlace(component) {
    return {
      name: component.name,
      title: component.title,
      group: group.title,
      description: component.description,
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

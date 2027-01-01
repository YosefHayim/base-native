import type { DocsGroup, DocsLink } from '@/docs/shell/docs-groups'
import { isNamed } from './search-words'

export interface FoundComponent {
  link: DocsLink
  groupTitle: string
}

export function findComponents(
  groups: readonly DocsGroup[],
  typedText: string,
): FoundComponent[] {
  const searchedWords = typedText.trim().toLowerCase()

  const allComponents = groups.flatMap(function listGroupComponents(group) {
    return group.links.map(function addGroupTitle(link) {
      return { link, groupTitle: group.title }
    })
  })

  const nameStartsWithWords = allComponents.filter(
    function startsWithWords(component) {
      return component.link.label.toLowerCase().startsWith(searchedWords)
    },
  )

  const mentionsWords = allComponents.filter(function mentions(component) {
    const isAlreadyFound = nameStartsWithWords.includes(component)

    if (isAlreadyFound) {
      return false
    }

    const groupTitle = component.groupTitle.toLowerCase()

    return (
      isNamed(component.link, searchedWords) ||
      groupTitle.includes(searchedWords)
    )
  })

  return [...nameStartsWithWords, ...mentionsWords]
}

import type { DocsGroup, DocsLink } from './docs-groups'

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

    const nameAndGroup = `${component.link.label} ${component.groupTitle}`

    return nameAndGroup.toLowerCase().includes(searchedWords)
  })

  return [...nameStartsWithWords, ...mentionsWords]
}

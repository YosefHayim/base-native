import type { IconGroup, IconName } from 'touchmade/icon'

// What somebody may type instead of the name of an icon.
const otherWords: Partial<Record<IconName, readonly string[]>> = {
  cookie: ['consent', 'privacy', 'tracking'],
}

export function findIcons(
  groups: readonly IconGroup[],
  typedText: string,
): readonly IconGroup[] {
  const typedWords = typedText.trim().toLowerCase()
  const searchedName = typedWords.replaceAll(' ', '-')

  const groupsWithMatches = groups.map(function keepMatches(group) {
    const iconNames = group.iconNames.filter(function matches(iconName) {
      const searchedWords = [iconName, ...(otherWords[iconName] ?? [])]

      return searchedWords.some(function hasTypedText(word) {
        return word.includes(searchedName)
      })
    })

    return { ...group, iconNames }
  })

  return groupsWithMatches.filter(function hasMatches(group) {
    return group.iconNames.length > 0
  })
}

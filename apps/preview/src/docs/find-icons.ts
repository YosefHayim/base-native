import type { IconGroup } from 'base-native/icon'

export function findIcons(
  groups: readonly IconGroup[],
  typedText: string,
): readonly IconGroup[] {
  const typedWords = typedText.trim().toLowerCase()
  const searchedName = typedWords.replaceAll(' ', '-')

  const groupsWithMatches = groups.map(function keepMatches(group) {
    const iconNames = group.iconNames.filter(function matches(iconName) {
      return iconName.includes(searchedName)
    })

    return { ...group, iconNames }
  })

  return groupsWithMatches.filter(function hasMatches(group) {
    return group.iconNames.length > 0
  })
}

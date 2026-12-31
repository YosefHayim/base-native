import type { ScreenAnswer } from '../hooks/use-screen-send'
import type { IconName } from '../icons/icon/icon'

interface SettingsRowBase {
  id: string
  title: string
  line?: string
  icon?: IconName
  // Other words people may search for, such as "dark mode" for Appearance.
  alsoCalled?: readonly string[]
}

export interface SettingsLinkRow extends SettingsRowBase {
  kind: 'link'
  value?: string
  onPress: () => void
}

// Does something right here, such as Sign out, instead of opening a screen.
export interface SettingsActionRow extends SettingsRowBase {
  kind: 'action'
  onPress: () => void
}

export interface SettingsSwitchRow extends SettingsRowBase {
  kind: 'switch'
  checked: boolean
  onChange: (checked: boolean) => ScreenAnswer | Promise<ScreenAnswer>
}

export interface SettingsChoice {
  id: string
  label: string
  line?: string
}

export interface SettingsChoiceRow extends SettingsRowBase {
  kind: 'choice'
  choices: readonly SettingsChoice[]
  chosenId: string
  onChoose: (choiceId: string) => ScreenAnswer | Promise<ScreenAnswer>
}

export interface SettingsValueRow extends SettingsRowBase {
  kind: 'value'
  value: string
}

export interface SettingsDangerRow extends SettingsRowBase {
  kind: 'danger'
  onPress: () => void
}

export type SettingsRow =
  | SettingsLinkRow
  | SettingsActionRow
  | SettingsSwitchRow
  | SettingsChoiceRow
  | SettingsValueRow
  | SettingsDangerRow

export interface SettingsGroup {
  id: string
  title?: string
  note?: string
  rows: readonly SettingsRow[]
}

export function countSettings(groups: readonly SettingsGroup[]) {
  return groups.reduce(function addRows(countBefore, group) {
    return countBefore + group.rows.length
  }, 0)
}

// Keeps the rows that fit the search, under the titles of their groups.
export function findSettings(
  groups: readonly SettingsGroup[],
  searched: string,
): SettingsGroup[] {
  const searchedWords = searched
    .toLowerCase()
    .split(' ')
    .filter(function isTyped(word) {
      return word != ''
    })

  if (searchedWords.length == 0) {
    return [...groups]
  }

  const groupsWithFoundRows = groups.map(function keepFoundRows(group) {
    const foundRows = group.rows.filter(function isFound(row) {
      const rowText = writeSearchText(row)

      return searchedWords.every(function isInRow(word) {
        return rowText.includes(word)
      })
    })

    return { ...group, rows: foundRows }
  })

  return groupsWithFoundRows.filter(function hasRows(group) {
    return group.rows.length > 0
  })
}

// A person who looks for "dark" finds Appearance, because dark is one of its choices.
function writeSearchText(row: SettingsRow) {
  const texts = [row.title, row.line ?? '', ...(row.alsoCalled ?? [])]

  if (row.kind == 'choice') {
    for (const choice of row.choices) {
      texts.push(choice.label)
    }
  }

  return texts.join(' ').toLowerCase()
}

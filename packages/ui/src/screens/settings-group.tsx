import type { StyleProp, ViewStyle } from 'react-native'

import { ScreenRowGroup } from './screen-row'
import type { SettingsGroup as SettingsOfGroup } from './settings-rows'
import { SettingsScreenRow } from './settings-screen-row'
import { type SettingsWords, useSettingsWords } from './settings-screen-words'

interface SettingsGroupProps {
  group: SettingsOfGroup
  // True while the rows are what a search found.
  isSearched?: boolean
  words?: Partial<SettingsWords> | undefined
  style?: StyleProp<ViewStyle>
}

// A title, its rows of settings and the note under them.
export function SettingsGroup({
  group,
  isSearched = false,
  words: passedWords,
  style,
}: SettingsGroupProps) {
  const words = useSettingsWords(passedWords)

  return (
    <ScreenRowGroup note={group.note} style={style} title={group.title}>
      {group.rows.map(function drawRow(row) {
        return (
          <SettingsScreenRow
            failedMessage={words.failed}
            isSearched={isSearched}
            key={row.id}
            row={row}
          />
        )
      })}
    </ScreenRowGroup>
  )
}

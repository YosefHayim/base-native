import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { PersonRow, type SettingsPerson } from '../person-row'
import type { ScreenInsets } from '../screen-insets'
import { ScreenMoment } from '../screen-moment'
import { ScreenPage } from '../screen-page'
import { SettingsGroup } from '../settings-group'
import {
  countSettings,
  findSettings,
  type SettingsGroup as SettingsOfGroup,
} from '../settings-rows'
import { SettingsSearch } from '../settings-search/settings-search'
import { type SettingsWords, useSettingsWords } from './words'

export type { SettingsPerson } from '../person-row'
export type { SettingsGroup, SettingsRow } from '../settings-rows'
export type { SettingsWords } from './words'

interface SettingsScreenProps {
  groups: readonly SettingsOfGroup[]
  person?: SettingsPerson
  // Stands at the very end, such as Version 4.2.
  version?: string
  words?: Partial<SettingsWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onBack?: (() => void) | undefined
}

// With fewer rows, looking is faster than typing.
const ROWS_THAT_NEED_SEARCH = 9

export function SettingsScreen({
  groups,
  person,
  version,
  words: passedWords,
  picture,
  insets,
  style,
  onBack,
}: SettingsScreenProps) {
  const words = useSettingsWords(passedWords)
  const styles = useStyles(createStyles)
  const [searched, setSearched] = useState('')

  const needsSearch = countSettings(groups) >= ROWS_THAT_NEED_SEARCH
  const isSearching = searched.trim() != ''
  const shownGroups = findSettings(groups, searched)
  const isNothingFound = isSearching && shownGroups.length == 0

  // Each area below can be taken out: delete its lines.
  return (
    <ScreenPage
      words={{ back: words.back }}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      {needsSearch && (
        <SettingsSearch
          searched={searched}
          words={passedWords}
          onChange={setSearched}
        />
      )}

      {isSearching == false && <PersonRow person={person} />}

      {shownGroups.map(function drawGroup(group) {
        return (
          <SettingsGroup
            group={group}
            searched={isSearching}
            key={group.id}
            words={passedWords}
          />
        )
      })}

      <View
        accessibilityLiveRegion="polite"
        style={isNothingFound && styles.wholeRoom}
      >
        {isNothingFound && (
          <ScreenMoment
            size="small"
            title={words.nothingFound.split('{searched}').join(searched.trim())}
          />
        )}
      </View>

      {version != null && isSearching == false && (
        <Text
          selectable={true}
          style={[styles.version, { paddingBottom: insets?.bottom }]}
        >
          {version}
        </Text>
      )}
    </ScreenPage>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    wholeRoom: {
      flexGrow: 1,
    },
    version: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
